// Batch 6 explainer elements: eight transparent marks for step, chart and call-out work.
// connector-dash (dashed arrow connector), pin-drop (map pin lands with a ripple), donut-arc (ring
// filling to 75 percent), bar-up-3 (three bars rising in turn), check-circle (tick drawn in a ring),
// cross-circle (cross drawn in a ring), quote-mark (double quote mark that scales in), number-badge
// (round badge that pops and holds). Prop `kind` picks the look; `colorKey` picks the brand colour.
// Clip 2.4 s, transparent background.
import { P, el } from '../engine/runtime.js';
const NS = 'http://www.w3.org/2000/svg';
function svg(parent, w, h, style = {}) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', w); s.setAttribute('height', h);
  s.setAttribute('overflow', 'visible');
  Object.assign(s.style, style); parent.appendChild(s); return s;
}
function shape(s, tag, attrs) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  s.appendChild(n); return n;
}

const KINDS = {
  'connector-dash': (x) => {
    const s = x.svg(x.box, 700, 700);
    const line = shape(s, 'path', { d: 'M80 350 L560 350', fill: 'none', stroke: x.col, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-dasharray': '2 30' });
    const hd = shape(s, 'path', { d: 'M520 280 L620 350 L520 420 Z', fill: x.col, 'stroke-linejoin': 'round' });
    return (t) => {
      line.style.strokeDashoffset = (-P(t, 0, 1.2, 'inOutCubic') * 120).toFixed(2) + 'px';
      line.style.opacity = P(t, 0, 0.2).toFixed(3);
      hd.style.opacity = P(t, 0.9, 0.3).toFixed(3);
      hd.style.transform = `scale(${P(t, 0.9, 0.5, 'outBack').toFixed(4)})`; hd.style.transformOrigin = '570px 350px';
    };
  },
  'pin-drop': (x) => {
    const s = x.svg(x.box, 700, 700);
    const pin = shape(s, 'path', { d: 'M350 560 C250 430 200 360 200 270 A150 150 0 0 1 500 270 C500 360 450 430 350 560 Z', fill: x.col });
    const dot = shape(s, 'circle', { cx: 350, cy: 270, r: 58, fill: x.C.bg0 || '#03101A' });
    const rip = shape(s, 'ellipse', { cx: 350, cy: 575, rx: 60, ry: 16, fill: 'none', stroke: x.col, 'stroke-width': 8 });
    return (t) => {
      const drop = P(t, 0, 0.7, 'outBounce');
      pin.style.transform = `translateY(${((1 - drop) * -420).toFixed(1)}px)`;
      dot.style.transform = `translateY(${((1 - drop) * -420).toFixed(1)}px)`;
      const r = P(t, 0.6, 1.1, 'outCubic');
      rip.setAttribute('rx', String(60 + 140 * r)); rip.setAttribute('ry', String(16 + 40 * r));
      rip.setAttribute('stroke-opacity', String(1 - r));
    };
  },
  'donut-arc': (x) => {
    const s = x.svg(x.box, 700, 700);
    shape(s, 'circle', { cx: 350, cy: 350, r: 240, fill: 'none', stroke: x.col, 'stroke-width': 56, opacity: 0.22 });
    const arc = shape(s, 'circle', { cx: 350, cy: 350, r: 240, fill: 'none', stroke: x.col, 'stroke-width': 56, 'stroke-linecap': 'round', transform: 'rotate(-90 350 350)', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' });
    return (t) => { arc.setAttribute('stroke-dashoffset', String(1 - 0.75 * P(t, 0.1, 1.4, 'inOutCubic'))); };
  },
  'bar-up-3': (x) => {
    const s = x.svg(x.box, 700, 700);
    const hs = [260, 380, 500];
    const bs = hs.map((h, i) => shape(s, 'rect', { x: 150 + i * 150, y: 600 - h, width: 110, height: h, rx: 20, fill: x.col }));
    shape(s, 'rect', { x: 110, y: 600, width: 480, height: 14, rx: 7, fill: x.col, opacity: 0.4 });
    return (t) => bs.forEach((b, i) => {
      const k = P(t, 0.15 + i * 0.25, 0.7, 'outBack');
      b.style.transform = `scaleY(${Math.max(0.02, k).toFixed(4)})`;
      b.style.transformOrigin = `${205 + i * 150}px 600px`;
    });
  },
  'check-circle': (x) => {
    const s = x.svg(x.box, 700, 700);
    const ring = shape(s, 'circle', { cx: 350, cy: 350, r: 230, fill: 'none', stroke: x.col, 'stroke-width': 26, pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', transform: 'rotate(-90 350 350)', 'stroke-linecap': 'round' });
    const tick = shape(s, 'path', { d: 'M230 360 L320 450 L480 270', fill: 'none', stroke: x.col, 'stroke-width': 40, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' });
    return (t) => { ring.setAttribute('stroke-dashoffset', String(1 - P(t, 0, 0.7, 'inOutCubic'))); tick.setAttribute('stroke-dashoffset', String(1 - P(t, 0.6, 0.5, 'outCubic'))); };
  },
  'cross-circle': (x) => {
    const s = x.svg(x.box, 700, 700);
    const ring = shape(s, 'circle', { cx: 350, cy: 350, r: 230, fill: 'none', stroke: x.col, 'stroke-width': 26, pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1', transform: 'rotate(-90 350 350)', 'stroke-linecap': 'round' });
    const a = shape(s, 'path', { d: 'M265 265 L435 435', fill: 'none', stroke: x.col, 'stroke-width': 40, 'stroke-linecap': 'round', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' });
    const b = shape(s, 'path', { d: 'M435 265 L265 435', fill: 'none', stroke: x.col, 'stroke-width': 40, 'stroke-linecap': 'round', pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1' });
    return (t) => { ring.setAttribute('stroke-dashoffset', String(1 - P(t, 0, 0.7, 'inOutCubic'))); a.setAttribute('stroke-dashoffset', String(1 - P(t, 0.6, 0.35, 'outCubic'))); b.setAttribute('stroke-dashoffset', String(1 - P(t, 0.9, 0.35, 'outCubic'))); };
  },
  'quote-mark': (x) => {
    const s = x.svg(x.box, 700, 700);
    const g = shape(s, 'path', { d: 'M150 380 C150 260 200 200 300 170 L320 220 C260 245 240 280 240 330 L320 330 L320 470 L150 470 Z M400 380 C400 260 450 200 550 170 L570 220 C510 245 490 280 490 330 L570 330 L570 470 L400 470 Z', fill: x.col });
    return (t) => {
      const a = P(t, 0, 0.9, 'outBack');
      g.style.transform = `scale(${a.toFixed(4)})`; g.style.transformOrigin = '350px 350px'; g.style.opacity = P(t, 0, 0.2).toFixed(3);
    };
  },
  'number-badge': (x) => {
    const s = x.svg(x.box, 700, 700);
    const c = shape(s, 'circle', { cx: 350, cy: 350, r: 230, fill: x.col });
    const c2 = shape(s, 'circle', { cx: 350, cy: 350, r: 200, fill: 'none', stroke: x.C.bg0 || '#03101A', 'stroke-width': 10, opacity: 0.5 });
    return (t) => {
      const a = P(t, 0, 0.7, 'outBack');
      c.style.transform = `scale(${a.toFixed(4)})`; c.style.transformOrigin = '350px 350px';
      c2.style.transform = `scale(${a.toFixed(4)})`; c2.style.transformOrigin = '350px 350px';
    };
  },
};

export default {
  id: 'element6', duration: 2.4, alpha: true, size: [1080, 1920],
  defaults: { kind: 'connector-dash', colorKey: 'accent' },
  build(ctx) {
    const { C, W, H, root, P: p, F } = ctx;
    const build = KINDS[p.kind];
    if (!build) throw new Error('unknown element6 kind ' + p.kind);
    const col = C[p.colorKey] || C.accent;
    ctx.duration = 2.4;
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px' }, root);
    const box = el('div', { position: 'absolute', left: (W / 2 - 350) + 'px', top: (H / 2 - 350) + 'px', width: '700px', height: '700px' }, wrap);
    const upd = build({ box, col, C, F, p, svg, shape, el, P, x: null });
    return (t) => { if (upd) upd(t); };
  },
};
