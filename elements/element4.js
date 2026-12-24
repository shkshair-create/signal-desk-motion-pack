// Batch 4 alpha elements: sixteen new kinds (burst-star, ring-pulse, arrow-curve, wave-divider, tag-slant,
// badge-round, scribble-circle, bracket-round, sparkle-four, speech-bubble, shield-check, lock-open,
// star-rating, chevron-stack, progress-ring, signal-bars). One scene; prop `kind` picks the look and
// `colorKey` picks the brand colour. Clip length 2.4 s, transparent background.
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
function drawLen(node, t) { node.setAttribute('pathLength', '1'); node.setAttribute('stroke-dasharray', '1 1'); node.setAttribute('stroke-dashoffset', String(1 - t)); }
const star = (cx, cy, R, r, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n; const rr = i % 2 ? r : R; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `; } return d + 'Z'; };

const KINDS = {
  'burst-star': (x) => {
    const s = x.svg(x.box, 700, 700); const g = shape(s, 'path', { d: star(350, 350, 330, 210, 12), fill: x.col });
    const c = shape(s, 'circle', { cx: 350, cy: 350, r: 120, fill: x.C.bg0 || '#03101A' });
    return (t) => { const a = P(t, 0, 0.8, 'outBack'); g.style.transform = `rotate(${(1 - P(t, 0, 0.9, 'outCubic')) * -120}deg) scale(${a})`; g.style.transformOrigin = '350px 350px'; c.style.transform = `scale(${P(t, 0.2, 0.6, 'outBack')})`; c.style.transformOrigin = '350px 350px'; };
  },
  'ring-pulse': (x) => {
    const s = x.svg(x.box, 700, 700); const rs = [0, 1, 2].map(() => shape(s, 'circle', { cx: 350, cy: 350, r: 40, fill: 'none', stroke: x.col, 'stroke-width': 14 }));
    shape(s, 'circle', { cx: 350, cy: 350, r: 52, fill: x.col });
    return (t) => rs.forEach((r, i) => { const k = P(t, i * 0.4, 1.2, 'outCubic'); r.setAttribute('r', String(52 + 270 * k)); r.setAttribute('stroke-opacity', String(1 - k)); });
  },
  'arrow-curve': (x) => {
    const s = x.svg(x.box, 700, 700);
    const p1 = shape(s, 'path', { d: 'M90 600 C120 220 380 120 600 170', fill: 'none', stroke: x.col, 'stroke-width': 30, 'stroke-linecap': 'round' });
    const hd = shape(s, 'path', { d: 'M520 110 L612 172 L528 232', fill: 'none', stroke: x.col, 'stroke-width': 30, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => { drawLen(p1, P(t, 0, 1.0, 'inOutCubic')); drawLen(hd, P(t, 0.9, 0.4, 'outCubic')); };
  },
  'wave-divider': (x) => {
    const s = x.svg(x.box, 700, 700); const p1 = shape(s, 'path', { d: 'M20 350 C120 220 220 480 320 350 S520 220 680 350', fill: 'none', stroke: x.col, 'stroke-width': 22, 'stroke-linecap': 'round' });
    const p2 = shape(s, 'path', { d: 'M20 470 C120 340 220 600 320 470 S520 340 680 470', fill: 'none', stroke: x.col, 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.55 });
    return (t) => { drawLen(p1, P(t, 0, 1.0, 'inOutCubic')); drawLen(p2, P(t, 0.3, 1.0, 'inOutCubic')); };
  },
  'tag-slant': (x) => {
    const s = x.svg(x.box, 700, 700); const g = shape(s, 'path', { d: 'M120 210 L560 210 L600 350 L560 490 L120 490 Z', fill: x.col, 'stroke-linejoin': 'round' });
    const t2 = x.el('div', { position: 'absolute', left: '150px', top: '300px', width: '400px', font: `800 110px/1 ${x.F.display}`, color: x.C.bg0 || '#03101A', letterSpacing: '.02em', textAlign: 'center' }, x.box, 'NEW');
    const hole = shape(s, 'circle', { cx: 170, cy: 350, r: 22, fill: x.C.bg0 || '#03101A' });
    return (t) => { const k = P(t, 0, 0.7, 'outExpo'); g.style.transform = `translateX(${(1 - k) * -200}px) scaleX(${0.6 + 0.4 * k})`; g.style.transformOrigin = '350px 350px'; t2.style.opacity = P(t, 0.4, 0.4); t2.style.transform = `translateX(${(1 - k) * -200}px)`; hole.style.opacity = k; };
  },
  'badge-round': (x) => {
    const s = x.svg(x.box, 700, 700); const c = shape(s, 'circle', { cx: 350, cy: 350, r: 300, fill: x.col });
    const c2 = shape(s, 'circle', { cx: 350, cy: 350, r: 262, fill: 'none', stroke: x.C.bg0 || '#03101A', 'stroke-width': 6, 'stroke-dasharray': '10 16' });
    const st = shape(s, 'path', { d: star(350, 350, 150, 110, 6), fill: x.C.bg0 || '#03101A' });
    return (t) => { const k = P(t, 0, 0.8, 'outBack'); c.style.transform = `scale(${k})`; c.style.transformOrigin = '350px 350px'; c2.style.transform = `rotate(${P(t, 0, 2.4, 'linear') * 90}deg)`; c2.style.transformOrigin = '350px 350px'; st.style.transform = `scale(${P(t, 0.3, 0.6, 'outBack')}) rotate(${P(t, 0.3, 0.8, 'outCubic') * 60}deg)`; st.style.transformOrigin = '350px 350px'; };
  },
  'scribble-circle': (x) => {
    const s = x.svg(x.box, 700, 700); let d = 'M350 80';
    for (let i = 1; i <= 60; i++) { const a = -Math.PI / 2 + i / 60 * Math.PI * 2.08; const rr = 270 + Math.sin(i * 1.7) * 14; d += ` L${(350 + Math.cos(a) * rr).toFixed(1)} ${(350 + Math.sin(a) * rr * 0.92).toFixed(1)}`; }
    const p1 = shape(s, 'path', { d, fill: 'none', stroke: x.col, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => drawLen(p1, P(t, 0, 1.4, 'inOutCubic'));
  },
  'bracket-round': (x) => {
    const s = x.svg(x.box, 700, 700);
    const l = shape(s, 'path', { d: 'M230 110 L150 110 Q110 110 110 150 L110 550 Q110 590 150 590 L230 590', fill: 'none', stroke: x.col, 'stroke-width': 26, 'stroke-linecap': 'round' });
    const r = shape(s, 'path', { d: 'M470 110 L550 110 Q590 110 590 150 L590 550 Q590 590 550 590 L470 590', fill: 'none', stroke: x.col, 'stroke-width': 26, 'stroke-linecap': 'round' });
    return (t) => { drawLen(l, P(t, 0, 0.7, 'outCubic')); drawLen(r, P(t, 0.15, 0.7, 'outCubic')); };
  },
  'sparkle-four': (x) => {
    const s = x.svg(x.box, 700, 700); const d = 'M350 40 Q380 320 660 350 Q380 380 350 660 Q320 380 40 350 Q320 320 350 40 Z';
    const g = shape(s, 'path', { d, fill: x.col }); const g2 = shape(s, 'path', { d: 'M560 110 Q575 210 660 230 Q575 250 560 350 Q545 250 460 230 Q545 210 560 110 Z', fill: x.col, opacity: 0.8 });
    return (t) => { const k = P(t, 0, 0.9, 'outBack'); g.style.transform = `scale(${k}) rotate(${(1 - P(t, 0, 1.0, 'outCubic')) * 90}deg)`; g.style.transformOrigin = '350px 350px'; g2.style.transform = `scale(${P(t, 0.3, 0.7, 'outBack')})`; g2.style.transformOrigin = '510px 230px'; };
  },
  'speech-bubble': (x) => {
    const s = x.svg(x.box, 700, 700); const g = shape(s, 'path', { d: 'M120 150 Q120 110 160 110 L540 110 Q580 110 580 150 L580 400 Q580 440 540 440 L330 440 L200 560 L220 440 L160 440 Q120 440 120 400 Z', fill: x.col, 'stroke-linejoin': 'round' });
    const d1 = [230, 350, 470].map(cx => shape(s, 'circle', { cx, cy: 275, r: 26, fill: x.C.bg0 || '#03101A' }));
    return (t) => { const k = P(t, 0, 0.6, 'outBack'); g.style.transform = `scale(${k})`; g.style.transformOrigin = '350px 300px'; d1.forEach((c, i) => { c.style.opacity = P(t, 0.4 + i * 0.2, 0.25); }); };
  },
  'shield-check': (x) => {
    const s = x.svg(x.box, 700, 700); const sh = shape(s, 'path', { d: 'M350 70 L600 150 L600 340 Q600 520 350 640 Q100 520 100 340 L100 150 Z', fill: 'none', stroke: x.col, 'stroke-width': 24, 'stroke-linejoin': 'round' });
    const ck = shape(s, 'path', { d: 'M250 350 L325 425 L460 280', fill: 'none', stroke: x.col, 'stroke-width': 30, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => { drawLen(sh, P(t, 0, 0.8, 'inOutCubic')); drawLen(ck, P(t, 0.8, 0.6, 'outCubic')); };
  },
  'lock-open': (x) => {
    const s = x.svg(x.box, 700, 700); const body = shape(s, 'rect', { x: 170, y: 330, width: 360, height: 280, rx: 36, fill: x.col });
    const sh = shape(s, 'path', { d: 'M260 330 L260 230 Q260 110 350 110 Q440 110 440 230 L440 260', fill: 'none', stroke: x.col, 'stroke-width': 42, 'stroke-linecap': 'round' });
    const key = shape(s, 'circle', { cx: 350, cy: 450, r: 36, fill: x.C.bg0 || '#03101A' });
    return (t) => { const k = P(t, 0.3, 0.8, 'outCubic'); sh.style.transformOrigin = '260px 330px'; sh.style.transform = `translate(${k * 0}px,${-k * 40}px) rotate(${-k * 0}deg)`; sh.style.transform = `translateY(${-k * 52}px) translateX(${k * 0}px) rotate(${-k * 0}deg)`; key.style.opacity = P(t, 0, 0.3); body.style.opacity = 1; };
  },
  'star-rating': (x) => {
    const s = x.svg(x.box, 700, 300, { marginTop: '200px' }); const stars = [0, 1, 2, 3, 4].map(i => shape(s, 'path', { d: star(70 + i * 140, 150, 64, 28, 5), fill: x.col, 'stroke-linejoin': 'round' }));
    return (t) => stars.forEach((st, i) => { const k = P(t, 0.15 + i * 0.22, 0.5, 'outBack'); st.style.transform = `scale(${k})`; st.style.transformOrigin = `${70 + i * 140}px 150px`; });
  },
  'chevron-stack': (x) => {
    const s = x.svg(x.box, 700, 700); const cv = [0, 1, 2].map(i => shape(s, 'path', { d: 'M180 ' + (200 + i * 150) + ' L350 ' + (320 + i * 150) + ' L520 ' + (200 + i * 150), fill: 'none', stroke: x.col, 'stroke-width': 42, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.35 + 0.33 * i }));
    return (t) => cv.forEach((c, i) => { const k = P(t, 0.1 + i * 0.22, 0.9, 'outExpo'); c.style.transform = `translateY(${(1 - k) * -120}px)`; c.style.opacity = (0.35 + 0.33 * i) * P(t, 0.1 + i * 0.22, 0.3); });
  },
  'progress-ring': (x) => {
    const s = x.svg(x.box, 700, 700); shape(s, 'circle', { cx: 350, cy: 350, r: 260, fill: 'none', stroke: x.col, 'stroke-width': 40, opacity: 0.22 });
    const arc = shape(s, 'circle', { cx: 350, cy: 350, r: 260, fill: 'none', stroke: x.col, 'stroke-width': 40, 'stroke-linecap': 'round', transform: 'rotate(-90 350 350)' });
    arc.setAttribute('pathLength', '1'); arc.setAttribute('stroke-dasharray', '1 1');
    return (t) => { arc.setAttribute('stroke-dashoffset', String(1 - 0.75 * P(t, 0.1, 1.4, 'outCubic'))); };
  },
  'signal-bars': (x) => {
    const s = x.svg(x.box, 700, 700); const bs = [0, 1, 2, 3].map(i => shape(s, 'rect', { x: 110 + i * 140, y: 540 - (i + 1) * 120, width: 100, height: (i + 1) * 120, rx: 18, fill: x.col }));
    return (t) => bs.forEach((b, i) => { const k = P(t, 0.1 + i * 0.2, 0.6, 'outBack'); b.style.transform = `scaleY(${Math.max(0.02, k)})`; b.style.transformOrigin = `${160 + i * 140}px 540px`; b.style.opacity = P(t, 0.1 + i * 0.2, 0.2); });
  },
};

export default {
  id: 'element4', duration: 2.4, alpha: true, size: [1080, 1920],
  defaults: { kind: 'burst-star', colorKey: 'accent' },
  build(ctx) {
    const { C, W, H, root, P: p, F } = ctx;
    const build = KINDS[p.kind];
    if (!build) throw new Error('unknown element4 kind ' + p.kind);
    const col = C[p.colorKey] || C.accent;
    ctx.duration = 2.4;
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px' }, root);
    const box = el('div', { position: 'absolute', left: (W / 2 - 350) + 'px', top: (H / 2 - 350) + 'px', width: '700px', height: '700px' }, wrap);
    const upd = build({ box, col, C, F, p, svg, shape, drawLen, el, P, svgHostFix: true, x: null });
    return (t) => { if (upd) upd(t); };
  },
};
