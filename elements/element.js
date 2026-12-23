// Alpha elements: stamps, arrows, underlines, highlight, corner brackets, check and cross marks, live dot, play, pointer, pill.
// One scene file; the prop `kind` picks the look. Each kind is its own clip in the library.
import { P, el, pulse } from '../engine/runtime.js';
const NS = 'http://www.w3.org/2000/svg';
function svg(parent, w, h, style = {}) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', w); s.setAttribute('height', h);
  s.setAttribute('overflow', 'visible');
  Object.assign(s.style, style); parent.appendChild(s); return s;
}
function shape(s, tag, attrs) {
  const p = document.createElementNS(NS, tag);
  for (const k in attrs) p.setAttribute(k, attrs[k]);
  s.appendChild(p); return p;
}
function drawLen(node, t) { node.setAttribute('pathLength', '1'); node.setAttribute('stroke-dasharray', '1 1'); node.setAttribute('stroke-dashoffset', String(1 - t)); }

const KINDS = {
  'stamp-verified': { w: 760, h: 240, dur: 2.6 },
  'stamp-factcheck': { w: 760, h: 240, dur: 2.6 },
  'stamp-update': { w: 760, h: 240, dur: 2.6 },
  'arrow-right': { w: 800, h: 200, dur: 1.6 },
  'arrow-up-right': { w: 800, h: 200, dur: 1.6 },
  'arrow-down': { w: 800, h: 200, dur: 1.6 },
  'underline-wave': { w: 900, h: 80, dur: 1.6 },
  'underline-straight': { w: 900, h: 60, dur: 1.4 },
  'highlight-bar': { w: 900, h: 140, dur: 1.4 },
  'corner-brackets': { w: 700, h: 700, dur: 2.2 },
  'check-circle': { w: 260, h: 260, dur: 1.6 },
  'cross-circle': { w: 260, h: 260, dur: 1.6 },
  'live-dot': { w: 200, h: 200, dur: 2.0 },
  'play-triangle': { w: 240, h: 240, dur: 1.4 },
  'pointer-curve': { w: 640, h: 360, dur: 1.8 },
  'pill-label': { w: 620, h: 110, dur: 1.6 },
};

export default {
  id: 'element', duration: 2, alpha: true, size: [1080, 1920],
  defaults: { kind: 'stamp-verified', colorKey: 'accent', text: '', rot: 0, seed: 5 },
  build(ctx) {
    const { C, W, H, root, P: p, F } = ctx;
    const kind = p.kind;
    const spec = KINDS[kind];
    if (!spec) throw new Error('unknown element kind ' + kind);
    const col = C[p.colorKey] || C.accent;
    ctx.duration = spec.dur;
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px' }, root);
    const box = el('div', { position: 'absolute', left: (W / 2 - spec.w / 2) + 'px', top: (H / 2 - spec.h / 2) + 'px', width: spec.w + 'px', height: spec.h + 'px', transformOrigin: '50% 50%' }, wrap);
    let upd;
    if (kind.startsWith('stamp-')) {
      const word = p.text || { 'stamp-verified': 'VERIFIED', 'stamp-factcheck': 'FACT CHECK', 'stamp-update': 'UPDATE' }[kind];
      const c = kind === 'stamp-verified' ? (C.ok || col) : col;
      const inner = el('div', { position: 'absolute', inset: '0', border: `12px solid ${c}`, borderRadius: '18px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '26px' }, box);
      if (kind === 'stamp-verified') {
        const s = svg(inner, 96, 96, { flex: '0 0 auto' });
        shape(s, 'circle', { cx: 48, cy: 48, r: 40, fill: 'none', stroke: c, 'stroke-width': 9 });
        const ck = shape(s, 'path', { d: 'M28 50 L43 65 L70 35', fill: 'none', stroke: c, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        upd = (t) => drawLen(ck, P(t, 0.45, 0.4, 'outCubic'));
      }
      const txt = el('div', { font: `400 150px/1 ${F.condensed}`, color: c, letterSpacing: '.04em', whiteSpace: 'nowrap', fontWeight: 800 }, inner, word);
      const prev = upd;
      upd = (t) => {
        const a = P(t, 0, 0.5, 'overshoot');
        box.style.transform = `scale(${2.2 - 1.2 * a})`;
        box.style.opacity = P(t, 0, 0.1) * (1 - P(t, 2.0, 0.4, 'inCubic'));
        if (prev) prev(t);
      };
    } else if (kind.startsWith('arrow-')) {
      const s = svg(box, spec.w, spec.h);
      const rot = kind === 'arrow-up-right' ? -35 : kind === 'arrow-down' ? 90 : 0;
      s.style.transform = `rotate(${rot}deg)`; s.style.transformOrigin = '50% 50%';
      const shaft = shape(s, 'path', { d: 'M40 100 H740', fill: 'none', stroke: col, 'stroke-width': 22, 'stroke-linecap': 'round' });
      const head = shape(s, 'path', { d: 'M700 46 L760 100 L700 154', fill: 'none', stroke: col, 'stroke-width': 22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      drawLen(shaft, 0);
      upd = (t) => {
        drawLen(shaft, P(t, 0, 0.6, 'inOutCubic'));
        const h = P(t, 0.5, 0.3, 'outBack');
        head.style.transformOrigin = '730px 100px'; head.style.transform = `scale(${h})`; head.style.opacity = P(t, 0.5, 0.1);
        box.style.opacity = 1 - P(t, spec.dur - 0.3, 0.3);
      };
    } else if (kind === 'underline-wave') {
      const s = svg(box, spec.w, spec.h);
      const ln = shape(s, 'path', { d: 'M10 40 Q 110 6 210 40 T 410 40 T 610 40 T 890 40', fill: 'none', stroke: col, 'stroke-width': 13, 'stroke-linecap': 'round' });
      upd = (t) => drawLen(ln, P(t, 0, 1.0, 'outCubic'));
    } else if (kind === 'underline-straight') {
      const s = svg(box, spec.w, spec.h);
      const ln = shape(s, 'path', { d: 'M10 30 L890 30', fill: 'none', stroke: col, 'stroke-width': 14, 'stroke-linecap': 'round' });
      const dot = shape(s, 'circle', { cx: 890, cy: 30, r: 0, fill: col });
      upd = (t) => { drawLen(ln, P(t, 0, 0.8, 'outExpo')); dot.setAttribute('r', String(12 * P(t, 0.7, 0.3, 'outBack'))); };
    } else if (kind === 'highlight-bar') {
      const bar = el('div', { position: 'absolute', inset: '0', borderRadius: '14px', background: col, opacity: 0.42, transformOrigin: '0% 50%' }, box);
      upd = (t) => { bar.style.transform = `scaleX(${P(t, 0, 0.7, 'outExpo')})`; box.style.opacity = 1 - P(t, spec.dur - 0.4, 0.4); };
    } else if (kind === 'corner-brackets') {
      const s = svg(box, spec.w, spec.h);
      const L = 150, m = 20, w = spec.w, h = spec.h;
      const d = `M${m} ${m + L} V${m} H${m + L} M${w - m - L} ${m} H${w - m} V${m + L} M${w - m} ${h - m - L} V${h - m} H${w - m - L} M${m + L} ${h - m} H${m} V${h - m - L}`;
      const br = shape(s, 'path', { d, fill: 'none', stroke: col, 'stroke-width': 12, 'stroke-linecap': 'square' });
      upd = (t) => {
        const a = P(t, 0, 0.6, 'outExpo');
        br.style.transformOrigin = '50% 50%';
        br.style.transform = `scale(${1.25 - 0.25 * a})`;
        br.style.opacity = a * (1 - P(t, spec.dur - 0.4, 0.4));
      };
    } else if (kind === 'check-circle' || kind === 'cross-circle') {
      const s = svg(box, spec.w, spec.h);
      const c = kind === 'check-circle' ? (C.ok || col) : (C.danger || col);
      const ring = shape(s, 'circle', { cx: 130, cy: 130, r: 110, fill: 'none', stroke: c, 'stroke-width': 14 });
      const mk = kind === 'check-circle' ? 'M80 136 L116 172 L184 98' : 'M88 88 L172 172 M172 88 L88 172';
      const tick = shape(s, 'path', { d: mk, fill: 'none', stroke: c, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      upd = (t) => { drawLen(ring, P(t, 0, 0.5, 'inOutCubic')); drawLen(tick, P(t, 0.4, 0.5, 'outCubic')); };
    } else if (kind === 'live-dot') {
      const core = el('div', { position: 'absolute', left: '70px', top: '70px', width: '60px', height: '60px', borderRadius: '50%', background: C.danger }, box);
      const halo = el('div', { position: 'absolute', left: '70px', top: '70px', width: '60px', height: '60px', borderRadius: '50%', border: `6px solid ${C.danger}`, boxSizing: 'border-box' }, box);
      upd = (t) => {
        const k = pulse(t, 1.0);
        const s2 = 1 + 1.6 * k;
        halo.style.transform = `scale(${s2})`; halo.style.opacity = (1 - k) * 0.9;
        core.style.transform = `scale(${0.9 + 0.1 * k})`;
        core.style.opacity = P(t, 0, 0.2);
      };
    } else if (kind === 'play-triangle') {
      const s = svg(box, spec.w, spec.h);
      const ring = shape(s, 'circle', { cx: 120, cy: 120, r: 108, fill: 'none', stroke: col, 'stroke-width': 12 });
      const tri = shape(s, 'path', { d: 'M96 70 L170 120 L96 170 Z', fill: col });
      upd = (t) => {
        drawLen(ring, P(t, 0, 0.5, 'inOutCubic'));
        const a = P(t, 0.3, 0.5, 'outBack');
        tri.style.transformOrigin = '120px 120px'; tri.style.transform = `scale(${a})`;
      };
    } else if (kind === 'pointer-curve') {
      const s = svg(box, spec.w, spec.h);
      const c = shape(s, 'path', { d: 'M40 320 Q 320 -20 560 150', fill: 'none', stroke: col, 'stroke-width': 16, 'stroke-linecap': 'round' });
      const hd = shape(s, 'path', { d: 'M500 150 L566 150 L548 208', fill: 'none', stroke: col, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      upd = (t) => { drawLen(c, P(t, 0, 0.8, 'inOutCubic')); hd.style.opacity = P(t, 0.7, 0.2); };
    } else if (kind === 'pill-label') {
      const pill = el('div', { position: 'absolute', inset: '0', borderRadius: '999px', background: col, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }, box);
      el('div', { font: `800 56px/1 ${F.display}`, color: C.bg0 || '#03101A', letterSpacing: '.14em', whiteSpace: 'nowrap' }, pill, (p.text || 'OFFICIAL SOURCE').toUpperCase());
      upd = (t) => {
        const a = P(t, 0, 0.7, 'outExpo');
        box.style.transform = `scaleX(${0.2 + 0.8 * a})`; box.style.opacity = P(t, 0, 0.15);
        box.style.transformOrigin = '50% 50%';
      };
    }
    return (t) => { if (upd) upd(t); };
  },
};
export { KINDS };
