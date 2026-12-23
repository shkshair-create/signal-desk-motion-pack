// Signal Desk motion runtime: easing, timing and DOM helpers. Original code, MIT.
export const EASE = {
  linear: x => x,
  inSine: x => 1 - Math.cos(x * Math.PI / 2),
  outSine: x => Math.sin(x * Math.PI / 2),
  inOutSine: x => -(Math.cos(Math.PI * x) - 1) / 2,
  inQuad: x => x * x,
  outQuad: x => 1 - (1 - x) * (1 - x),
  inOutQuad: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2,
  inCubic: x => x * x * x,
  outCubic: x => 1 - Math.pow(1 - x, 3),
  inOutCubic: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  outQuart: x => 1 - Math.pow(1 - x, 4),
  outQuint: x => 1 - Math.pow(1 - x, 5),
  inOutQuint: x => x < .5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2,
  outExpo: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x),
  inOutExpo: x => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
  outBack: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  overshoot: x => { const c = 2.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  outElastic: x => { if (x <= 0) return 0; if (x >= 1) return 1; const c4 = 2 * Math.PI / 3; return Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * c4) + 1; },
  outBounce: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; },
  steps: x => Math.floor(x * 8) / 8,
};

// Eased progress of time t through the window [s, s+d], clamped to 0..1.
export function P(t, s, d, e = 'outExpo') {
  if (d <= 0) return t >= s ? 1 : 0;
  let x = (t - s) / d;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return (EASE[e] || EASE.outExpo)(x);
}
// Value that moves from a to b over the window.
export function V(t, s, d, a, b, e) { return a + (b - a) * P(t, s, d, e); }
// Blink or pulse: 0..1..0 over a repeating period.
export function pulse(t, period, phase = 0) { const x = ((t + phase) % period) / period; return .5 - .5 * Math.cos(2 * Math.PI * x); }

// Deterministic random numbers (mulberry32).
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export function el(tag, style, parent, html) {
  const e = document.createElement(tag);
  if (style) Object.assign(e.style, style);
  if (parent) parent.appendChild(e);
  if (html != null) e.innerHTML = html;
  return e;
}
// Position, scale, rotation and opacity in one call.
export function setT(e, o = {}) {
  const x = o.x || 0, y = o.y || 0, r = o.r || 0;
  const sx = o.sx ?? o.s ?? 1, sy = o.sy ?? o.s ?? 1;
  e.style.transform = `translate3d(${x}px,${y}px,0) rotate(${r}deg) scale(${sx},${sy})`;
  if (o.o !== undefined) e.style.opacity = o.o;
}
// Split text into spans: mode 'word' | 'char'. Spans are inline-block so each can move on its own.
export function split(parent, text, mode = 'word', style = {}) {
  const out = [];
  const parts = mode === 'char' ? Array.from(text) : text.split(/(\s+)/);
  for (const p of parts) {
    if (p === '') continue;
    if (/^\s+$/.test(p)) { const sp = el('span', { display: 'inline-block', whiteSpace: 'pre', width: mode === 'char' ? '0.28em' : 'auto' }, parent, mode === 'char' ? '' : p); if (mode === 'char') sp.style.width = '0.28em'; continue; }
    const s = el('span', Object.assign({ display: 'inline-block', whiteSpace: 'pre', willChange: 'transform,opacity' }, style), parent, p);
    out.push(s);
  }
  return out;
}
// A line that is revealed from behind a mask (wrapper hides overflow).
export function maskLine(parent, text, style = {}) {
  const wrap = el('div', { overflow: 'hidden', whiteSpace: 'pre', position: 'relative' }, parent);
  const inner = el('div', Object.assign({ display: 'block', whiteSpace: 'pre' }, style), wrap, text);
  return { wrap, inner };
}
export function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
