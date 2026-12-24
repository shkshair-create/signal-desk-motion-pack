#!/usr/bin/env node
// Signal Desk renderer. Draws each scene frame in headless Chromium (transparent background),
// streams PNG frames into one ffmpeg process that writes ProRes 4444 .mov, VP9 alpha .webm,
// and/or a flat .mp4 over a colour. Original code, MIT licensed.
//
// Usage:
//   node tools/render.mjs --scene templates/lower-third/scene.js --props templates/lower-third/props.json \
//        --theme signal-teal --size 1080x1920 --fps 30 --duration 4 --formats mov,webm --out out/lower-third
//   node tools/render.mjs --manifest jobs.json        (array of jobs, same keys as flags, camelCase)
//   add --stills 0.5,1.5 to write PNG stills instead of video.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

// Rendering needs no network, and local debug traffic must not go through the outbound proxy,
// so the renderer re-launches itself once with proxy variables removed.
if (!process.env.SD_RENDER_CHILD) {
  const env = { ...process.env, SD_RENDER_CHILD: '1' };
  for (const k of Object.keys(env)) if (/proxy/i.test(k) || k === 'NODE_USE_ENV_PROXY') delete env[k];
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env });
  process.exit(r.status ?? 1);
}

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_BIN || '/usr/bin/chromium';
const FFMPEG = process.env.FFMPEG_BIN || '/usr/bin/ffmpeg';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };

function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const key = k.slice(2);
    const nxt = argv[i + 1];
    if (nxt === undefined || nxt.startsWith('--')) a[key] = true; else { a[key] = nxt; i++; }
  }
  return a;
}

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const fp = path.join(REPO, u);
      if (!fp.startsWith(REPO)) { res.writeHead(403); return res.end(); }
      fs.readFile(fp, (err, data) => {
        if (err) { res.writeHead(404); return res.end('nf'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

function getJSON(url, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method }, (res) => { let d = ''; res.on('data', c => { d += c; }); res.on('end', () => { try { resolve(JSON.parse(d)); } catch (e) { reject(e); } }); });
    req.on('error', reject); req.end();
  });
}

async function launchBrowser(port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-chr-'));
  const proc = spawn(CHROME, ['--headless=new', '--no-sandbox', '--no-zygote', '--disable-dev-shm-usage', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-address=127.0.0.1', '--mute-audio',
    '--force-color-profile=srgb', '--font-render-hinting=none', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, 'about:blank'], { stdio: ['ignore', 'ignore', process.env.SD_DEBUG ? 'inherit' : 'ignore'] });
  let info = null; let lastErr = null;
  for (let i = 0; i < 100 && !info; i++) {
    try { info = await getJSON(`http://127.0.0.1:${port}/json/version`); } catch (e) { lastErr = e; await new Promise(r => setTimeout(r, 150)); }
  }
  if (!info) throw new Error('browser did not start: ' + (lastErr && lastErr.message));
  const list = await getJSON(`http://127.0.0.1:${port}/json/list`);
  let page = list.find(t => t.type === 'page');
  if (!page) page = await getJSON(`http://127.0.0.1:${port}/json/new?about:blank`, 'PUT');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const { res, rej } = pend.get(m.id); pend.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const close = async () => { try { ws.close(); } catch {} proc.kill('SIGKILL'); await new Promise(r => setTimeout(r, 300)); for (let k = 0; k < 5; k++) { try { fs.rmSync(dir, { recursive: true, force: true }); break; } catch { await new Promise(r => setTimeout(r, 300)); } } };
  return { send, close };
}

function ffArgs(job, outs) {
  const { fps, duration, W, H } = job;
  const K = outs.length;
  const fc = [`[0:v]split=${K}${outs.map((_, i) => `[s${i}]`).join('')}`];
  const args = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-'];
  const extra = [];
  outs.forEach((o, i) => {
    if (o.kind === 'mp4') {
      fc.push(`color=c=${job.bg || '#000000'}:s=${W}x${H}:r=${fps}[bg${i}]`);
      fc.push(`[bg${i}][s${i}]overlay=format=auto,format=yuv420p[o${i}]`);
    } else {
      fc.push(`[s${i}]format=${o.pix}[o${i}]`);
    }
    extra.push('-map', `[o${i}]`, '-t', String(duration), ...o.codec, o.file);
  });
  args.push('-filter_complex', fc.join(';'), ...extra);
  return args;
}

const OUTS = {
  mov: { kind: 'alpha', pix: 'yuva444p10le', codec: ['-c:v', 'prores_ks', '-profile:v', '4444', '-vendor', 'apl0', '-bits_per_mb', '8000'], ext: 'mov' },
  webm: { kind: 'alpha', pix: 'yuva420p', codec: ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '32', '-auto-alt-ref', '0', '-row-mt', '1', '-deadline', 'realtime', '-cpu-used', '6'], ext: 'webm' },
  mp4: { kind: 'mp4', codec: ['-c:v', 'libx264', '-preset', 'medium', '-crf', String(process.env.SD_MP4_CRF || '18'), '-pix_fmt', 'yuv420p', '-movflags', '+faststart'], ext: 'mp4' },
};

async function renderJob(browser, srv, job) {
  const port = srv.address().port;
  const url = `http://127.0.0.1:${port}/engine/page.html`;
  const { send } = browser;
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: job.W, height: job.H, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await send('Page.navigate', { url });
  await waitFor(send, "typeof window.__init === 'function'", 15000, 'page');
  const cfg = { scene: job.scene, props: job.props || {}, theme: job.theme, size: [job.W, job.H], duration: job.duration };
  const r = await evalJS(send, `window.__init(${JSON.stringify(cfg)}).then(x => x)`);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'init failed');
  const info = r.result.value;
  const dur = job.duration ?? info.duration;
  job.duration = dur;
  fs.mkdirSync(job.out, { recursive: true });
  if (job.stills) {
    for (const t of job.stills) {
      await evalJS(send, `window.__frame(${t})`);
      const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true });
      const f = path.join(job.out, `${job.name}-${String(t).replace('.', 'p')}s.png`);
      fs.writeFileSync(f, Buffer.from(shot.data, 'base64'));
    }
    return { files: [], frames: 0 };
  }
  const outs = job.formats.map(fm => ({ ...OUTS[fm], file: path.join(job.out, `${job.name}.${OUTS[fm].ext}`) }));
  const ff = spawn(FFMPEG, ffArgs(job, outs), { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = ''; ff.stderr.on('data', d => { ffErr += d; });
  const ffDone = new Promise((res) => ff.on('close', (code) => res(code)));
  const N = Math.round(dur * job.fps);
  const t0 = Date.now();
  let tDraw = 0, tShot = 0, tWrite = 0;
  for (let i = 0; i < N; i++) {
    const t = i / job.fps;
    let a = Date.now();
    await evalJS(send, `window.__frame(${t})`);
    let b = Date.now(); tDraw += b - a;
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true, optimizeForSpeed: true });
    let c = Date.now(); tShot += c - b;
    const buf = Buffer.from(shot.data, 'base64');
    if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
    tWrite += Date.now() - c;
  }
  if (process.env.SD_PROF) console.error(`prof per frame ms: draw ${(tDraw / N).toFixed(1)} shot ${(tShot / N).toFixed(1)} write ${(tWrite / N).toFixed(1)}`);
  ff.stdin.end();
  const code = await ffDone;
  if (code !== 0) throw new Error('encoder failed: ' + ffErr.split('\n').slice(-6).join('\n'));
  const secs = (Date.now() - t0) / 1000;
  const files = outs.map(o => ({ file: o.file, bytes: fs.statSync(o.file).size }));
  return { files, frames: N, secs: +secs.toFixed(1), fps: +(N / secs).toFixed(2) };
}

async function evalJS(send, expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval failed');
  return { result: r.result, exceptionDetails: r.exceptionDetails };
}
async function waitFor(send, expr, ms, what) {
  const end = Date.now() + ms;
  while (Date.now() < end) { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true }); if (r.result.value === true) return; await new Promise(r => setTimeout(r, 100)); }
  throw new Error('timeout waiting for ' + what);
}

function normalise(a) {
  const [W, H] = (a.size || '1080x1920').split('x').map(Number);
  const formats = String(a.formats || 'mov').split(',').map(s => s.trim()).filter(Boolean);
  // props may be a JSON file path (string) or an inline object (manifest only)
  const props = typeof a.props === 'string' ? JSON.parse(fs.readFileSync(path.resolve(a.props), 'utf8')) : (a.props || {});
  const scene = String(a.scene).replace(/^\//, '');
  const name = a.name || path.basename(path.dirname(scene)) || path.basename(scene, '.js');
  return {
    scene, props, name, W, H, theme: a.theme || 'signal-teal', fps: +(a.fps || 30),
    duration: a.duration ? +a.duration : undefined, formats, out: path.resolve(a.out || path.join(REPO, 'out', name)), bg: a.bg,
    stills: a.stills ? String(a.stills).split(',').map(Number) : null,
  };
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  let jobs;
  if (a.manifest) {
    jobs = JSON.parse(fs.readFileSync(path.resolve(a.manifest), 'utf8')).map(j => normalise(j));
  } else {
    if (!a.scene) { console.error('need --scene or --manifest'); process.exit(2); }
    jobs = [normalise(a)];
  }
  const srv = await serve();
  const port = 9300 + Math.floor(Math.random() * 500);
  const browser = await launchBrowser(port);
  const results = [];
  try {
    for (const job of jobs) {
      try {
        const r = await renderJob(browser, srv, job);
        results.push({ scene: job.scene, ok: true, ...r });
        console.log(JSON.stringify({ scene: job.scene, ok: true, ...r }));
      } catch (e) {
        results.push({ scene: job.scene, ok: false, error: String(e.message || e).slice(0, 500) });
        console.log(JSON.stringify({ scene: job.scene, ok: false, error: String(e.message || e).slice(0, 500) }));
      }
    }
  } finally {
    await browser.close(); srv.close();
  }
  process.exitCode = results.every(r => r.ok) ? 0 : 1;
}
main();
