// Loads one scene module, merges brand, theme and props, then draws frames on request.
import { EASE, P, V, rng, el } from './runtime.js';
import * as kit from './kit.js';

const BRAND = await (await fetch('../brand/brand.json')).json();
const FONT_MAP = { display: 'SD Inter', condensed: 'SD Barlow', mono: 'SD Mono', poster: 'SD Anton', bebas: 'SD Bebas', oswald: 'SD Oswald', grotesk: 'SD Grotesk', archivo: 'SD Archivo' };
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
function merge(a, b) { const out = Object.assign({}, a); for (const k of Object.keys(b || {})) out[k] = isObj(b[k]) && isObj(a[k]) ? merge(a[k], b[k]) : b[k]; return out; }

let update = () => {};
window.__ready = false;
window.__init = async (cfg) => {
  const mod = await import('/' + cfg.scene);
  const scene = mod.default;
  const themeName = cfg.theme || BRAND.defaultTheme;
  const theme = BRAND.themes[themeName];
  if (!theme) throw new Error('unknown theme ' + themeName);
  const P0 = merge(scene.defaults || {}, cfg.props || {});
  const C = merge(theme, P0.colors || {});
  const size = cfg.size || scene.size || BRAND.canvas.portrait;
  const [W, H] = size;
  const stage = document.getElementById('stage');
  stage.style.width = W + 'px'; stage.style.height = H + 'px'; stage.innerHTML = '';
  document.body.style.width = W + 'px'; document.body.style.height = H + 'px';
  const fontsToLoad = ['800 40px "SD Inter"', '600 40px "SD Inter"', '40px "SD Barlow"', '700 40px "SD Barlow"', '800 40px "SD Barlow"', '40px "SD Mono"', '700 40px "SD Mono"', '40px "SD Anton"', '40px "SD Bebas"', '700 40px "SD Oswald"', '700 40px "SD Grotesk"', '800 40px "SD Archivo"'];
  await Promise.all(fontsToLoad.map(f => document.fonts.load(f).catch(() => null)));
  await document.fonts.ready;
  const duration = cfg.duration || scene.duration || 4;
  const ctx = { W, H, root: stage, C, B: BRAND, P: P0, theme: themeName, duration, F: FONT_MAP, S: BRAND.sizes, E: EASE, rng: rng(P0.seed ?? 1), kit, alpha: scene.alpha !== false };
  ctx.F = { condensed: "'SD Barlow', sans-serif", display: "'SD Inter', sans-serif", mono: "'SD Mono', monospace", poster: "'SD Anton', sans-serif", bebas: "'SD Bebas', sans-serif", oswald: "'SD Oswald', sans-serif", grotesk: "'SD Grotesk', sans-serif", archivo: "'SD Archivo', sans-serif" };
  const built = scene.build(ctx);
  update = typeof built === 'function' ? built : (built && built.update) || (() => {});
  window.__ready = true;
  return { duration, W, H, id: scene.id || cfg.scene };
};
window.__frame = (t) => { update(t); return true; };
