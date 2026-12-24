// Batch 5 alpha elements: sixteen new kinds for on-screen graphics (corner-fold, pin-map, counter-pill,
// ticker-bar, lower-third-bar, subscribe-button, bell-ring, like-thumb, callout-line, corner-ribbon,
// underline-swash, dots-trail, check-stamp, arrow-straight, spark-line, cross-mark). One scene; prop `kind`
// picks the look and `colorKey` picks the brand colour. Clip length 2.4 s, transparent background.
import { P, el } from '../engine/runtime.js';
const NS = 'http://www.w3.org/2000/svg';
function svg(parent, w, h) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('width', w); s.setAttribute('height', h);
  s.setAttribute('overflow', 'visible'); parent.appendChild(s); return s;
}
function shape(s, tag, attrs) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  s.appendChild(n); return n;
}
function drawLen(node, t) { node.setAttribute('pathLength', '1'); node.setAttribute('stroke-dasharray', '1 1'); node.setAttribute('stroke-dashoffset', String(1 - t)); }
const TX = (n, x0, x1) => n.style.transform;

const KINDS = {
  'corner-fold': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const page = shape(s, 'path', { d: 'M120 120 L580 120 L580 470 L470 580 L120 580 Z', fill: x.col });
    const fold = shape(s, 'path', { d: 'M470 580 L470 470 L580 470 Z', fill: dark, opacity: 0.45 });
    const l1 = [240, 320, 400].map((y, i) => shape(s, 'rect', { x: 200, y, width: 300 - i * 40, height: 22, rx: 11, fill: dark, opacity: 0.6 }));
    return (t) => {
      const k = P(t, 0, 0.7, 'outBack');
      page.style.transform = `scale(${k})`; page.style.transformOrigin = '350px 350px';
      fold.style.opacity = String(P(t, 0.5, 0.4) * 0.45);
      l1.forEach((r, i) => { r.style.transform = `scaleX(${P(t, 0.3 + i * 0.12, 0.5, 'outCubic')})`; r.style.transformOrigin = `200px ${240 + i * 80 + 11}px`; });
    };
  },
  'pin-map': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const ring = shape(s, 'circle', { cx: 350, cy: 600, r: 40, fill: 'none', stroke: x.col, 'stroke-width': 10 });
    const pin = shape(s, 'path', { d: 'M350 80 C230 80 160 170 160 270 C160 400 350 600 350 600 C350 600 540 400 540 270 C540 170 470 80 350 80 Z', fill: x.col });
    const dot = shape(s, 'circle', { cx: 350, cy: 270, r: 62, fill: dark });
    return (t) => {
      const k = P(t, 0, 0.7, 'outBack');
      pin.style.transform = `translateY(${(1 - P(t, 0, 0.7, 'outBounce')) * -260}px) scale(${Math.max(0, k)})`; pin.style.transformOrigin = '350px 600px';
      dot.style.transform = `scale(${P(t, 0.5, 0.4, 'outBack')})`; dot.style.transformOrigin = '350px 270px';
      const r = P(t, 0.7, 1.4, 'outCubic');
      ring.setAttribute('r', String(40 + 120 * r)); ring.setAttribute('stroke-opacity', String(1 - r));
    };
  },
  'counter-pill': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const pill = shape(s, 'rect', { x: 90, y: 250, width: 520, height: 200, rx: 100, fill: x.col });
    const num = x.el('div', { position: 'absolute', left: '90px', top: '250px', width: '520px', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 130px/1 ${x.F.display}`, color: dark, letterSpacing: '.02em' }, x.box, '0');
    const targets = [1, 10, 100, 1000];
    return (t) => {
      const k = P(t, 0, 0.6, 'outBack'); pill.style.transform = `scaleX(${Math.max(0, k)})`; pill.style.transformOrigin = '350px 350px';
      const v = Math.round(P(t, 0.2, 1.6, 'outCubic') * 1000);
      num.textContent = String(v);
    };
  },
  'ticker-bar': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const bar = shape(s, 'rect', { x: 0, y: 280, width: 700, height: 140, fill: x.col });
    const stripe = shape(s, 'rect', { x: -40, y: 300, width: 900, height: 22, fill: dark, opacity: 0.35 });
    const dots = [0, 1, 2].map(i => shape(s, 'circle', { cx: 120 + i * 230, cy: 350, r: 26, fill: dark }));
    return (t) => {
      const k = P(t, 0, 0.5, 'outExpo'); bar.style.transform = `scaleX(${k})`; bar.style.transformOrigin = '0px 350px';
      stripe.style.transform = `translateX(${-(t * 260) % 260}px)`;
      dots.forEach((d, i) => { d.style.transform = `scale(${P(t, 0.3 + i * 0.12, 0.4, 'outBack')})`; d.style.transformOrigin = `${120 + i * 230}px 350px`; });
    };
  },
  'lower-third-bar': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const bg = shape(s, 'rect', { x: 0, y: 260, width: 640, height: 180, rx: 14, fill: dark, opacity: 0.92 });
    const edge = shape(s, 'rect', { x: 0, y: 260, width: 2, height: 180, fill: x.col });
    const edge2 = shape(s, 'rect', { x: 0, y: 260, width: 18, height: 180, rx: 6, fill: x.col });
    const l1 = shape(s, 'rect', { x: 60, y: 300, width: 420, height: 30, rx: 15, fill: x.col });
    const l2 = shape(s, 'rect', { x: 60, y: 362, width: 300, height: 18, rx: 9, fill: x.C.text || '#ffffff', opacity: 0.8 });
    return (t) => {
      const k = P(t, 0, 0.7, 'outExpo');
      [bg, edge, edge2].forEach(n => { n.style.transform = `translateX(${(1 - k) * -700}px)`; });
      l1.style.transform = `scaleX(${P(t, 0.3, 0.5, 'outCubic')})`; l1.style.transformOrigin = '60px 315px';
      l2.style.transform = `scaleX(${P(t, 0.45, 0.5, 'outCubic')})`; l2.style.transformOrigin = '60px 371px';
    };
  },
  'subscribe-button': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const btn = shape(s, 'rect', { x: 60, y: 250, width: 580, height: 200, rx: 100, fill: x.col });
    const txt = x.el('div', { position: 'absolute', left: '150px', top: '285px', width: '400px', height: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 96px/1 ${x.F.display}`, color: dark, letterSpacing: '.04em' }, x.box, 'SUBSCRIBE');
    const press = shape(s, 'circle', { cx: 350, cy: 350, r: 300, fill: 'none', stroke: x.col, 'stroke-width': 8 });
    return (t) => {
      const k = P(t, 0, 0.5, 'outBack');
      btn.style.transform = `scale(${0.7 + 0.3 * k})`; btn.style.transformOrigin = '350px 350px';
      txt.style.opacity = String(P(t, 0.25, 0.3)); txt.style.transform = `scale(${0.7 + 0.3 * k})`; txt.style.transformOrigin = '350px 350px';
      const r = P(t, 0.3, 1.2, 'outCubic'); press.setAttribute('r', String(200 + 130 * r)); press.setAttribute('stroke-opacity', String(1 - r));
    };
  },
  'bell-ring': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const g = shape(s, 'g', {});
    const bell = document.createElementNS(NS, 'path'); bell.setAttribute('d', 'M350 120 C250 120 210 200 210 300 L210 420 L150 490 L550 490 L490 420 L490 300 C490 200 450 120 350 120 Z'); bell.setAttribute('fill', x.col); g.appendChild(bell);
    const clap = shape(g, 'circle', { cx: 350, cy: 540, r: 52, fill: x.col });
    const top = shape(g, 'circle', { cx: 350, cy: 110, r: 26, fill: x.col });
    const w1 = shape(s, 'path', { d: 'M110 260 Q80 350 110 440', fill: 'none', stroke: x.col, 'stroke-width': 18, 'stroke-linecap': 'round' });
    const w2 = shape(s, 'path', { d: 'M590 260 Q620 350 590 440', fill: 'none', stroke: x.col, 'stroke-width': 18, 'stroke-linecap': 'round' });
    return (t) => {
      const sw = Math.sin(t * Math.PI * 2 * 3) * Math.exp(-t * 2.2) * 18 * P(t, 0, 0.2);
      g.style.transform = `rotate(${sw}deg)`; g.style.transformOrigin = '350px 120px';
      w1.style.opacity = String(P(t, 0.2, 0.2) * (1 - P(t, 1.6, 0.6))); w2.style.opacity = w1.style.opacity;
      w1.style.transform = `scale(${P(t, 0.2, 0.4, 'outBack')})`; w1.style.transformOrigin = '110px 350px';
      w2.style.transform = `scale(${P(t, 0.2, 0.4, 'outBack')})`; w2.style.transformOrigin = '590px 350px';
    };
  },
  'like-thumb': (x) => {
    const s = x.svg(x.box, 700, 700);
    const hand = shape(s, 'path', { d: 'M200 330 L300 330 L300 600 L200 600 Z M320 600 L320 340 Q360 300 380 220 Q400 140 440 140 Q500 150 490 250 L470 330 L580 330 Q620 330 610 380 L570 560 Q560 600 520 600 L320 600 Z', fill: x.col, 'stroke-linejoin': 'round' });
    const rays = [0, 1, 2].map(i => shape(s, 'path', { d: 'M380 80 L380 40', stroke: x.col, 'stroke-width': 16, 'stroke-linecap': 'round', transform: `rotate(${-40 + i * 40} 380 220)`, fill: 'none' }));
    return (t) => {
      const k = P(t, 0, 0.6, 'outBack');
      hand.style.transform = `scale(${0.6 + 0.4 * k}) rotate(${(1 - k) * -12}deg)`; hand.style.transformOrigin = '380px 600px';
      rays.forEach((r, i) => { r.style.opacity = String(P(t, 0.3 + i * 0.05, 0.25)); });
    };
  },
  'callout-line': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const ln = shape(s, 'path', { d: 'M120 560 L300 380 L580 380', fill: 'none', stroke: x.col, 'stroke-width': 12, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    const dot = shape(s, 'circle', { cx: 120, cy: 560, r: 30, fill: x.col });
    const box = shape(s, 'rect', { x: 300, y: 200, width: 320, height: 150, rx: 16, fill: x.col, opacity: 0.15, stroke: x.col, 'stroke-width': 6 });
    const bar = shape(s, 'rect', { x: 300, y: 200, width: 320, height: 12, fill: x.col });
    return (t) => {
      drawLen(ln, P(t, 0.1, 0.8, 'inOutCubic'));
      dot.style.transform = `scale(${P(t, 0, 0.4, 'outBack')})`; dot.style.transformOrigin = '120px 560px';
      box.style.opacity = String(P(t, 0.7, 0.4)); bar.style.transform = `scaleX(${P(t, 0.7, 0.5, 'outCubic')})`; bar.style.transformOrigin = '300px 206px';
    };
  },
  'corner-ribbon': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const clip = shape(s, 'path', { d: 'M0 0 L700 0 L700 700 L0 700 Z', fill: 'none' });
    const rib = shape(s, 'rect', { x: -60, y: 150, width: 560, height: 110, fill: x.col });
    const tx = x.el('div', { position: 'absolute', left: '-60px', top: '150px', width: '560px', height: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 60px/1 ${x.F.display}`, color: dark, letterSpacing: '.12em', transform: 'rotate(-45deg)' }, x.box, 'NEW');
    return (t) => {
      const k = P(t, 0, 0.7, 'outExpo');
      rib.style.transform = `translate(${(1 - k) * -400}px, ${(1 - k) * -400}px) rotate(45deg)`; rib.style.transformOrigin = '220px 205px';
      tx.style.opacity = String(P(t, 0.3, 0.4));
    };
  },
  'underline-swash': (x) => {
    const s = x.svg(x.box, 700, 700);
    const p1 = shape(s, 'path', { d: 'M60 470 Q200 420 350 460 T640 440', fill: 'none', stroke: x.col, 'stroke-width': 26, 'stroke-linecap': 'round' });
    const p2 = shape(s, 'path', { d: 'M120 530 Q260 500 380 525 T600 515', fill: 'none', stroke: x.col, 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.6 });
    return (t) => { drawLen(p1, P(t, 0, 1.0, 'inOutCubic')); drawLen(p2, P(t, 0.35, 0.9, 'inOutCubic')); };
  },
  'dots-trail': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const pts = [[80, 560], [170, 470], [260, 420], [360, 380], [450, 300], [540, 240], [620, 150]];
    const dots = pts.map(([cx, cy]) => shape(s, 'circle', { cx, cy, r: 22, fill: x.col }));
    const head = shape(s, 'circle', { cx: 620, cy: 150, r: 46, fill: 'none', stroke: x.col, 'stroke-width': 8 });
    return (t) => {
      dots.forEach((d, i) => { const k = P(t, i * 0.14, 0.35, 'outBack'); d.style.transform = `scale(${k})`; d.style.transformOrigin = `${pts[i][0]}px ${pts[i][1]}px`; });
      const r = P(t, 1.2, 0.9, 'outCubic'); head.setAttribute('r', String(46 + 40 * r)); head.setAttribute('stroke-opacity', String(1 - r));
    };
  },
  'check-stamp': (x) => {
    const s = x.svg(x.box, 700, 700); const dark = x.C.bg0 || '#03101A';
    const ring = shape(s, 'circle', { cx: 350, cy: 350, r: 270, fill: x.col });
    const inner = shape(s, 'circle', { cx: 350, cy: 350, r: 230, fill: 'none', stroke: dark, 'stroke-width': 8, 'stroke-dasharray': '4 14', opacity: 0.6 });
    const ck = shape(s, 'path', { d: 'M230 360 L320 450 L480 270', fill: 'none', stroke: dark, 'stroke-width': 56, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => {
      const k = P(t, 0, 0.35, 'overshoot');
      ring.style.transform = `scale(${1.25 - 0.25 * k})`; ring.style.transformOrigin = '350px 350px'; ring.style.opacity = String(Math.min(1, P(t, 0, 0.15)));
      inner.style.transform = `rotate(${P(t, 0, 2.4, 'linear') * 180}deg)`; inner.style.transformOrigin = '350px 350px';
      drawLen(ck, P(t, 0.35, 0.45, 'outCubic'));
    };
  },
  'arrow-straight': (x) => {
    const s = x.svg(x.box, 700, 700);
    const sh = shape(s, 'line', { x1: 100, y1: 350, x2: 580, y2: 350, stroke: x.col, 'stroke-width': 40, 'stroke-linecap': 'round' });
    const hd = shape(s, 'path', { d: 'M500 220 L620 350 L500 480', fill: 'none', stroke: x.col, 'stroke-width': 40, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => { drawLen(sh, P(t, 0, 0.8, 'outCubic')); drawLen(hd, P(t, 0.6, 0.5, 'outCubic')); };
  },
  'spark-line': (x) => {
    const s = x.svg(x.box, 700, 700);
    const p1 = shape(s, 'path', { d: 'M60 540 L160 470 L240 500 L340 340 L420 380 L520 220 L640 150', fill: 'none', stroke: x.col, 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const end = shape(s, 'circle', { cx: 640, cy: 150, r: 34, fill: x.col });
    return (t) => { drawLen(p1, P(t, 0, 1.4, 'inOutCubic')); end.style.transform = `scale(${P(t, 1.3, 0.5, 'outBack')})`; end.style.transformOrigin = '640px 150px'; };
  },
  'cross-mark': (x) => {
    const s = x.svg(x.box, 700, 700);
    const c = shape(s, 'circle', { cx: 350, cy: 350, r: 260, fill: 'none', stroke: x.col, 'stroke-width': 30 });
    const a = shape(s, 'path', { d: 'M240 240 L460 460', stroke: x.col, 'stroke-width': 46, 'stroke-linecap': 'round', fill: 'none' });
    const b = shape(s, 'path', { d: 'M460 240 L240 460', stroke: x.col, 'stroke-width': 46, 'stroke-linecap': 'round', fill: 'none' });
    return (t) => { drawLen(c, P(t, 0, 0.6, 'outCubic')); drawLen(a, P(t, 0.4, 0.4, 'outCubic')); drawLen(b, P(t, 0.6, 0.4, 'outCubic')); };
  },
};

export default {
  id: 'element5', duration: 2.4, alpha: true, size: [1080, 1920],
  defaults: { kind: 'corner-fold', colorKey: 'accent' },
  build(ctx) {
    const { C, W, H, root, P: p, F } = ctx;
    const build = KINDS[p.kind];
    if (!build) throw new Error('unknown element5 kind ' + p.kind);
    const col = C[p.colorKey] || C.accent;
    ctx.duration = 2.4;
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px' }, root);
    const box = el('div', { position: 'absolute', left: (W / 2 - 350) + 'px', top: (H / 2 - 350) + 'px', width: '700px', height: '700px' }, wrap);
    const upd = build({ box, col, C, F, p, svg, shape, drawLen, el, P, x: null });
    return (t) => { if (upd) upd(t); };
  },
};
