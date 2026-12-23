// Shared broadcast pieces for every scene: background, grain, rings, sweep, header, source box, progress.
import { P, V, el, setT, pulse, rng, esc } from './runtime.js';

const GRAIN_SVG = "data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");

// Deep background: radial gradient, soft teal glow, slow camera drift. Returns update(t).
export function background(ctx, o = {}) {
  const { C, W, H } = ctx;
  const layer = el('div', { position: 'absolute', left: '-40px', top: '-40px', width: (W + 80) + 'px', height: (H + 80) + 'px', overflow: 'hidden', background: `radial-gradient(ellipse 95% 70% at 78% 8%, ${C.bg1} 0%, ${C.bg2} 45%, ${C.bg0} 100%)` }, ctx.root);
  const glow = el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle at 50% 105%, ${C.accent} 0%, rgba(0,0,0,0) 46%)`, opacity: o.glow ?? 0.16 }, layer);
  const rings = o.rings === false ? null : ringsLayer(ctx, layer, o.ringOpts || {});
  const g = grain(ctx, o.grain ?? 0.07);
  layer.appendChild(g.node);
  const drift = o.drift === false ? null : true;
  const D = ctx.duration || 4;
  return (t) => {
    if (drift) { const k = 1 + 0.035 * (t / D); layer.style.transform = `scale(${k}) translate3d(${-6 * t / D}px,${-10 * t / D}px,0)`; }
    if (rings) rings(t);
    g.update(t);
  };
}

// Concentric radar rings with pulses travelling outward.
export function ringsLayer(ctx, parent, o = {}) {
  const { C, W, H } = ctx;
  const cx = o.cx ?? W * 0.86, cy = o.cy ?? H * 0.1, n = o.count ?? 9, step = o.step ?? 96;
  const svg = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px' }, parent);
  const pulses = [];
  for (let i = 1; i <= n; i++) {
    const r = i * step; const c = el('div', { position: 'absolute', left: (cx - r) + 'px', top: (cy - r) + 'px', width: (2 * r) + 'px', height: (2 * r) + 'px', borderRadius: '50%', border: `2px solid ${C.accent}`, opacity: (0.05 + 0.035 * (n - i) / n).toFixed(3), boxSizing: 'border-box' }, svg);
  }
  const pulseEls = [];
  for (let k = 0; k < (o.pulses ?? 2); k++) { pulseEls.push(el('div', { position: 'absolute', borderRadius: '50%', border: `3px solid ${C.accent}`, boxSizing: 'border-box', left: cx + 'px', top: cy + 'px' }, svg)); }
  const period = o.period ?? 4.8;
  return (t) => {
    pulseEls.forEach((e, k) => {
      const x = ((t + k * period / pulseEls.length) % period) / period;
      const r = 40 + x * (Math.hypot(W, H) * 0.9);
      e.style.width = (2 * r) + 'px'; e.style.height = (2 * r) + 'px';
      e.style.left = (cx - r) + 'px'; e.style.top = (cy - r) + 'px';
      e.style.opacity = (0.22 * Math.pow(1 - x, 1.6)).toFixed(3);
    });
  };
}

// Film grain that re-seeds every frame; cheap and deterministic.
export function grain(ctx, amount = 0.07) {
  const node = el('div', { position: 'absolute', inset: '0', backgroundImage: `url("${GRAIN_SVG}")`, backgroundSize: '256px 256px', opacity: amount, mixBlendMode: 'overlay', pointerEvents: 'none' });
  const r = rng(7);
  return { node, update: (t) => { const f = Math.floor(t * 30); const rr = rng(f * 9973 + 11); node.style.backgroundPosition = `${Math.floor(rr() * 256)}px ${Math.floor(rr() * 256)}px`; } };
}

// A diagonal light sweep crossing the frame between s and s+d.
export function sweep(ctx, parent, s, d, o = {}) {
  const { W, H, C } = ctx;
  const band = el('div', { position: 'absolute', top: '-30%', left: '0', width: (o.w || 380) + 'px', height: '160%', background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, ${o.color || 'rgba(255,255,255,0.22)'} 50%, rgba(255,255,255,0) 100%)`, transform: 'rotate(14deg)', mixBlendMode: 'screen', pointerEvents: 'none' }, parent);
  return (t) => { const x = V(t, s, d, -W * 0.6, W * 1.3, 'inOutCubic'); band.style.left = x + 'px'; band.style.opacity = (t < s || t > s + d) ? 0 : 1; };
}

// Top bar: brand mark, verified tag and channel line.
export function header(ctx, parent, o = {}) {
  const { C, F, W, S } = ctx; const x = o.x ?? 80, y = o.y ?? 150;
  const box = el('div', { position: 'absolute', left: x + 'px', top: y + 'px', width: (W - 2 * x) + 'px', height: '64px', fontFamily: F.condensed, color: C.text, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, parent);
  const left = el('div', { display: 'flex', alignItems: 'center', gap: '16px' }, box);
  const mark = el('div', { width: '44px', height: '44px', borderRadius: '10px', background: C.accent, position: 'relative', overflow: 'hidden' }, left);
  el('div', { position: 'absolute', inset: '9px', border: `3px solid ${C.ink}`, borderRadius: '50%', boxSizing: 'border-box' }, mark);
  el('div', { position: 'absolute', left: '19px', top: '19px', width: '12px', height: '12px', borderRadius: '50%', background: C.ink }, mark);
  const names = el('div', { lineHeight: '1' }, left);
  el('div', { fontWeight: 800, fontSize: '34px', letterSpacing: '0.06em', textTransform: 'uppercase' }, names, esc(o.brand || ctx.B.brand));
  el('div', { fontWeight: 600, fontSize: '20px', letterSpacing: '0.2em', textTransform: 'uppercase', color: C.accent, marginTop: '4px' }, names, esc(o.tagline || ctx.B.tagline));
  const right = el('div', { fontFamily: F.mono, fontSize: '22px', letterSpacing: '0.08em', color: C.muted }, box, esc(o.right || ''));
  const bar = el('div', { position: 'absolute', left: '0', top: '78px', width: '100%', height: '2px', background: C.lineSoft, transformOrigin: '0 50%' }, box);
  return (t) => {
    const a = P(t, o.s ?? 0, 0.7, 'outExpo');
    left.style.opacity = a; left.style.transform = `translate3d(${(1 - a) * -30}px,0,0)`;
    right.style.opacity = a;
    bar.style.transform = `scaleX(${V(t, o.s ?? 0, 0.9, 0, 1, 'outExpo')})`;
  };
}

// Source box with a checkbox that ticks on, used for "OFFICIAL SOURCE" lines.
export function sourceBox(ctx, parent, o = {}) {
  const { C, F, W } = ctx; const s = o.s ?? 0; const x = o.x ?? 80, y = o.y ?? 1440, w = o.w ?? (W - 160);
  const box = el('div', { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', boxSizing: 'border-box', padding: '26px 30px', background: C.card, border: `2px solid ${C.lineSoft}`, borderRadius: '18px', display: 'flex', alignItems: 'center', gap: '26px', fontFamily: F.condensed, color: C.text, boxShadow: '0 20px 50px rgba(0,0,0,.35)' }, parent);
  const cb = el('div', { width: '50px', height: '50px', borderRadius: '10px', border: `3px solid ${C.accent}`, boxSizing: 'border-box', position: 'relative', flex: '0 0 auto' }, box);
  const tick = el('div', { position: 'absolute', left: '12px', top: '2px', width: '16px', height: '30px', borderRight: `6px solid ${C.accent}`, borderBottom: `6px solid ${C.accent}`, transform: 'rotate(45deg) scale(0)', transformOrigin: '50% 50%', boxSizing: 'border-box' }, cb);
  const txt = el('div', { lineHeight: '1.1' }, box);
  el('div', { fontWeight: 700, fontSize: '26px', letterSpacing: '0.16em', color: C.accent, textTransform: 'uppercase' }, txt, esc(o.label || 'OFFICIAL SOURCE'));
  el('div', { fontFamily: F.mono, fontSize: '30px', fontWeight: 700, marginTop: '8px', color: C.text }, txt, esc(o.domain || 'example.gov'));
  return (t) => {
    const a = P(t, s, 0.6, 'outCubic');
    box.style.opacity = a; setT(box, { y: (1 - a) * 40 });
    const k = P(t, s + 0.35, 0.35, 'overshoot');
    tick.style.transform = `rotate(45deg) scale(${k})`;
  };
}

// Segmented progress bar: n segments, the first i of them lit.
export function progress(ctx, parent, o = {}) {
  const { C, W } = ctx; const n = o.n ?? 6; const x = o.x ?? 80, y = o.y ?? 1700, w = o.w ?? (W - 160), gap = 10;
  const row = el('div', { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: '10px', display: 'flex', gap: gap + 'px' }, parent);
  const segs = [];
  for (let i = 0; i < n; i++) segs.push(el('div', { flex: '1 1 0', height: '10px', borderRadius: '5px', background: C.lineSoft, overflow: 'hidden', position: 'relative' }, row));
  const fills = segs.map(s => el('div', { position: 'absolute', inset: '0', background: C.accent, transformOrigin: '0 50%', transform: 'scaleX(0)', borderRadius: '5px' }, s));
  const s0 = o.s ?? 0, step = o.step ?? 0.5;
  return (t) => { fills.forEach((f, i) => { f.style.transform = `scaleX(${P(t, s0 + i * step, 0.45, 'outCubic')})`; }); };
}

// Simple text block that fades and rises. Returns the element.
export function caption(ctx, parent, text, o = {}) {
  const e = el('div', Object.assign({ position: 'absolute', whiteSpace: 'pre-line', color: ctx.C.text, fontFamily: ctx.F.display, fontWeight: 600, fontSize: '40px', lineHeight: '1.25' }, o.style || {}), parent, esc(text));
  return e;
}
