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

// Batch 2 kinds. Each entry builds its shapes once and returns an update(t) for the clip time t.
const EXTRA = {
  'location-pin': (x) => {
    const s = x.svg(x.box, 300, 380);
    const pin = x.shape(s, 'path', { d: 'M150 20 C225 20 262 78 262 128 C262 196 170 300 150 330 C130 300 38 196 38 128 C38 78 75 20 150 20 Z', fill: x.col });
    const hole = x.shape(s, 'circle', { cx: 150, cy: 128, r: 42, fill: x.C.bg0 || '#03101A' });
    const rip = x.shape(s, 'ellipse', { cx: 150, cy: 352, rx: 20, ry: 4, fill: 'none', stroke: x.col, 'stroke-width': 6 });
    return (t) => {
      const d = x.P(t, 0, 0.7, 'outBack');
      pin.style.transform = `translateY(${(1 - d) * -260}px)`; hole.style.transform = `translateY(${(1 - d) * -260}px)`;
      const k = x.P(t, 0.6, 1.0, 'outCubic');
      rip.setAttribute('rx', String(20 + 70 * k)); rip.setAttribute('ry', String(4 + 18 * k)); rip.setAttribute('opacity', String(1 - k));
    };
  },
  'target-lock': (x) => {
    const s = x.svg(x.box, 260, 260);
    const ring = x.shape(s, 'circle', { cx: 130, cy: 130, r: 110, fill: 'none', stroke: x.col, 'stroke-width': 8 });
    const lines = x.shape(s, 'path', { d: 'M130 0 V40 M130 220 V260 M0 130 H40 M220 130 H260', fill: 'none', stroke: x.col, 'stroke-width': 8, 'stroke-linecap': 'round' });
    const dot = x.shape(s, 'circle', { cx: 130, cy: 130, r: 0, fill: x.col });
    return (t) => {
      x.drawLen(ring, x.P(t, 0, 0.6, 'inOutCubic'));
      const a = x.P(t, 0.4, 0.5, 'outBack');
      s.style.transformOrigin = '50% 50%'; s.style.transform = `scale(${1.25 - 0.25 * a})`;
      lines.style.opacity = x.P(t, 0.3, 0.2);
      dot.setAttribute('r', String(14 * x.P(t, 0.8, 0.3, 'outBack')));
    };
  },
  'chevron-double': (x) => {
    const s = x.svg(x.box, 400, 200);
    const at = { fill: 'none', stroke: x.col, 'stroke-width': 22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const a = x.shape(s, 'path', { ...at, d: 'M40 40 L120 100 L40 160' });
    const b = x.shape(s, 'path', { ...at, d: 'M200 40 L280 100 L200 160' });
    return (t) => [a, b].forEach((n, i) => { const k = x.P(t, i * 0.25, 0.5, 'outCubic'); n.style.transform = `translateX(${(1 - k) * -60}px)`; n.style.opacity = k; });
  },
  'circle-highlight': (x) => {
    const s = x.svg(x.box, 900, 300);
    const p = x.shape(s, 'path', { d: 'M120 150 C120 30 780 20 800 140 C820 270 170 290 110 170 C80 100 200 40 420 46', fill: 'none', stroke: x.col, 'stroke-width': 12, 'stroke-linecap': 'round' });
    return (t) => x.drawLen(p, x.P(t, 0, 1.1, 'inOutCubic'));
  },
  'strike-line': (x) => {
    const s = x.svg(x.box, 900, 120);
    const p = x.shape(s, 'path', { d: 'M20 100 L880 20', fill: 'none', stroke: x.col, 'stroke-width': 16, 'stroke-linecap': 'round' });
    return (t) => x.drawLen(p, x.P(t, 0, 0.9, 'outExpo'));
  },
  'checklist-tick': (x) => {
    const s = x.svg(x.box, 400, 330);
    const rows = [];
    [20, 130, 240].forEach((y, i) => {
      x.shape(s, 'rect', { x: 20, y, width: 64, height: 64, rx: 12, fill: 'none', stroke: x.col, 'stroke-width': 6 });
      const tk = x.shape(s, 'path', { d: `M${36} ${y + 34} L${46} ${y + 46} L${66} ${y + 20}`, fill: 'none', stroke: x.col, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const bar = x.shape(s, 'rect', { x: 110, y: y + 25, width: 250, height: 14, rx: 7, fill: x.col, 'fill-opacity': 0.35 });
      rows.push({ tk, bar });
    });
    return (t) => rows.forEach((r, i) => { x.drawLen(r.tk, x.P(t, 0.4 + i * 0.5, 0.45, 'outCubic')); r.bar.setAttribute('width', String(250 * x.P(t, 0.3 + i * 0.5, 0.5, 'outCubic'))); });
  },
  'progress-ring': (x) => {
    const s = x.svg(x.box, 320, 320);
    x.shape(s, 'circle', { cx: 160, cy: 160, r: 136, fill: 'none', stroke: x.col, 'stroke-width': 22, 'stroke-opacity': 0.18 });
    const arc = x.shape(s, 'circle', { cx: 160, cy: 160, r: 136, fill: 'none', stroke: x.col, 'stroke-width': 22, 'stroke-linecap': 'round', transform: 'rotate(-90 160 160)' });
    const lab = x.el('div', { position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 84px/1 ${x.F.condensed}`, color: x.col }, x.box, x.p.text || '75%');
    return (t) => { x.drawLen(arc, 0.75 * x.P(t, 0, 1.6, 'outCubic')); lab.style.opacity = x.P(t, 0.8, 0.4); };
  },
  'bar-meter': (x) => {
    const s = x.svg(x.box, 760, 120);
    const segs = [];
    for (let i = 0; i < 8; i++) segs.push(x.shape(s, 'rect', { x: i * 92 + 10, y: 10, width: 76, height: 100, rx: 10, fill: i < 6 ? x.col : (x.C.warn || x.col), 'fill-opacity': 0 }));
    return (t) => segs.forEach((sg, i) => sg.setAttribute('fill-opacity', String(x.P(t, 0.1 + i * 0.12, 0.25, 'outCubic'))));
  },
  'quote-mark': (x) => {
    const g = x.el('div', { position: 'absolute', inset: '0', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', font: `800 300px/1 ${x.F.display}`, color: x.col }, x.box, x.p.text || '\u201C');
    return (t) => { const k = x.P(t, 0, 0.5, 'outBack'); g.style.transformOrigin = '50% 0%'; g.style.transform = `scale(${k})`; g.style.opacity = x.P(t, 0, 0.2); };
  },
  'speech-bubble': (x) => {
    const s = x.svg(x.box, 560, 320);
    const bub = x.shape(s, 'path', { d: 'M30 20 H530 Q550 20 550 40 V210 Q550 230 530 230 H270 L170 300 L190 230 H30 Q10 230 10 210 V40 Q10 20 30 20 Z', fill: x.col });
    x.el('div', { position: 'absolute', left: '40px', top: '48px', width: '480px', font: `800 58px/1.1 ${x.F.display}`, color: x.C.bg0 || '#03101A' }, x.box, x.p.text || 'Did you know?');
    return (t) => { const k = x.P(t, 0, 0.5, 'outBack'); bub.style.transformOrigin = '30px 230px'; bub.style.transform = `scale(${k})`; };
  },
  'signal-bars': (x) => {
    const s = x.svg(x.box, 240, 200);
    const bars = [50, 90, 130, 170].map((h, i) => ({ r: x.shape(s, 'rect', { x: 20 + i * 56, y: 190 - h, width: 36, height: h, rx: 6, fill: x.col }), i }));
    return (t) => bars.forEach(({ r, i }) => { const k = x.P(t, i * 0.12, 0.4, 'outBack'); r.style.transformOrigin = `${20 + i * 56 + 18}px 190px`; r.style.transform = `scaleY(${Math.max(0.001, k)})`; });
  },
  'star-badge': (x) => {
    const s = x.svg(x.box, 320, 320);
    const pts = []; for (let i = 0; i < 24; i++) { const rr = i % 2 ? 118 : 150, a = i * Math.PI / 12; pts.push((160 + rr * Math.sin(a)).toFixed(1) + ',' + (160 - rr * Math.cos(a)).toFixed(1)); }
    x.shape(s, 'polygon', { points: pts.join(' '), fill: x.col });
    x.el('div', { position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 64px/1 ${x.F.condensed}`, color: x.C.bg0 || '#03101A', letterSpacing: '.06em' }, x.box, x.p.text || 'NEW');
    return (t) => { const k = x.P(t, 0, 0.6, 'outBack'); x.box.style.transformOrigin = '50% 50%'; x.box.style.transform = `scale(${0.3 + 0.7 * k}) rotate(${(1 - k) * -12}deg)`; };
  },
  'shield-check': (x) => {
    const s = x.svg(x.box, 240, 280);
    const sh = x.shape(s, 'path', { d: 'M120 10 L220 50 V140 C220 200 170 245 120 270 C70 245 20 200 20 140 V50 Z', fill: 'none', stroke: x.col, 'stroke-width': 14, 'stroke-linejoin': 'round' });
    const tk = x.shape(s, 'path', { d: 'M82 140 L112 170 L162 110', fill: 'none', stroke: x.col, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => { x.drawLen(sh, x.P(t, 0, 0.8, 'inOutCubic')); x.drawLen(tk, x.P(t, 0.8, 0.5, 'outCubic')); };
  },
  'sparkle': (x) => {
    const s = x.svg(x.box, 220, 220);
    const st = x.shape(s, 'path', { d: 'M110 10 Q118 102 210 110 Q118 118 110 210 Q102 118 10 110 Q102 102 110 10 Z', fill: x.col });
    return (t) => { const k = x.P(t, 0, 0.6, 'outBack'); const fade = x.P(t, 1.1, 0.5); st.style.transformOrigin = '110px 110px'; st.style.transform = `rotate(${(1 - k) * -90}deg) scale(${k * (1 - 0.12 * x.pulse(t, 0.8)) })`; st.style.opacity = (1 - fade).toFixed(3); };
  },
  'ribbon-banner': (x) => {
    const wrap = x.el('div', { position: 'absolute', inset: '0' }, x.box);
    const s = x.svg(wrap, 900, 160);
    x.shape(s, 'path', { d: 'M0 30 H860 L900 80 L860 130 H0 L40 80 Z', fill: x.col });
    x.el('div', { position: 'absolute', left: '40px', top: '0', width: '820px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 84px/1 ${x.F.condensed}`, color: x.C.bg0 || '#03101A', letterSpacing: '.08em', whiteSpace: 'nowrap' }, wrap, (x.p.text || 'DEVELOPING STORY').toUpperCase());
    return (t) => { const k = x.P(t, 0, 0.6, 'outExpo'); wrap.style.transform = `translateX(${(1 - k) * -900}px)`; };
  },
  'hazard-stripes': (x) => {
    const bar = x.el('div', { position: 'absolute', inset: '0', background: `repeating-linear-gradient(45deg, ${x.col} 0px, ${x.col} 40px, rgba(0,0,0,0) 40px, rgba(0,0,0,0) 80px)`, transformOrigin: '0% 50%' }, x.box);
    return (t) => { bar.style.transform = `scaleX(${x.P(t, 0, 0.7, 'outExpo')})`; };
  },
  'subscribe-bell': (x) => {
    const s = x.svg(x.box, 240, 260);
    const g = x.shape(s, 'g', {});
    x.shape(g, 'circle', { cx: 120, cy: 22, r: 10, fill: x.col });
    x.shape(g, 'path', { d: 'M120 30 C70 30 60 80 60 130 V170 L36 200 H204 L180 170 V130 C180 80 170 30 120 30 Z', fill: x.col });
    x.shape(g, 'circle', { cx: 120, cy: 226, r: 22, fill: x.col });
    return (t) => {
      const k = x.P(t, 0, 0.4, 'outBack');
      const dt = t - 0.5; const wob = dt > 0 ? Math.sin(dt * 40) * 14 * Math.exp(-dt * 3) : 0;
      g.style.transformOrigin = '120px 30px'; g.style.transform = `scale(${k}) rotate(${wob}deg)`;
    };
  },
  'heart-like': (x) => {
    const s = x.svg(x.box, 240, 220);
    const h = x.shape(s, 'path', { d: 'M120 200 C40 140 10 100 10 64 C10 30 36 10 66 10 C92 10 110 26 120 44 C130 26 148 10 174 10 C204 10 230 30 230 64 C230 100 200 140 120 200 Z', fill: x.col });
    return (t) => { const k = x.P(t, 0, 0.5, 'outBack'); h.style.transformOrigin = '120px 110px'; h.style.transform = `scale(${k})`; };
  },
  'double-underline': (x) => {
    const s = x.svg(x.box, 900, 120);
    const a = x.shape(s, 'path', { d: 'M20 36 L880 36', fill: 'none', stroke: x.col, 'stroke-width': 12, 'stroke-linecap': 'round' });
    const b = x.shape(s, 'path', { d: 'M60 88 L840 88', fill: 'none', stroke: x.col, 'stroke-width': 12, 'stroke-linecap': 'round' });
    return (t) => { x.drawLen(a, x.P(t, 0, 0.6, 'outExpo')); x.drawLen(b, x.P(t, 0.25, 0.6, 'outExpo')); };
  },
  'number-badge': (x) => {
    const s = x.svg(x.box, 220, 220);
    x.shape(s, 'circle', { cx: 110, cy: 110, r: 100, fill: x.col });
    x.el('div', { position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 140px/1 ${x.F.condensed}`, color: x.C.bg0 || '#03101A' }, x.box, x.p.text || '1');
    return (t) => { const k = x.P(t, 0, 0.5, 'outBack'); x.box.style.transformOrigin = '50% 50%'; x.box.style.transform = `scale(${k})`; };
  },
  'broadcast-waves': (x) => {
    const s = x.svg(x.box, 300, 300);
    x.shape(s, 'circle', { cx: 80, cy: 150, r: 22, fill: x.col });
    const arcs = [60, 120, 180].map((r) => {
      const a0 = -0.9, a1 = 0.9;
      const p1 = [80 + r * Math.cos(a0), 150 + r * Math.sin(a0)], p2 = [80 + r * Math.cos(a1), 150 + r * Math.sin(a1)];
      return x.shape(s, 'path', { d: `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A${r} ${r} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`, fill: 'none', stroke: x.col, 'stroke-width': 16, 'stroke-linecap': 'round' });
    });
    return (t) => arcs.forEach((a, i) => x.drawLen(a, x.P(t, i * 0.25, 0.5, 'outCubic')));
  },
  'spinner-arc': (x) => {
    const s = x.svg(x.box, 200, 200);
    const c = x.shape(s, 'circle', { cx: 100, cy: 100, r: 80, fill: 'none', stroke: x.col, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-dasharray': '0.28 0.72', pathLength: 1 });
    return (t) => { c.style.transformOrigin = '100px 100px'; c.style.transform = `rotate(${t * 360}deg)`; };
  },
  'click-ripple': (x) => {
    const s = x.svg(x.box, 240, 240);
    const ring = x.shape(s, 'circle', { cx: 120, cy: 120, r: 100, fill: 'none', stroke: x.col, 'stroke-width': 10 });
    const dot = x.shape(s, 'circle', { cx: 120, cy: 120, r: 14, fill: x.col });
    return (t) => {
      const k = x.P(t, 0, 1.0, 'outCubic');
      ring.style.transformOrigin = '120px 120px'; ring.style.transform = `scale(${0.3 + 0.7 * k})`; ring.style.opacity = (1 - k).toFixed(3);
      dot.style.transformOrigin = '120px 120px'; dot.style.transform = `scale(${x.P(t, 0, 0.3, 'outBack')})`;
    };
  },
  // Batch 3 kinds.
  'check-burst': (x) => {
    const s = x.svg(x.box, 300, 300);
    const rays = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rays.push(x.shape(s, 'line', { x1: 150 + Math.cos(a) * 120, y1: 150 + Math.sin(a) * 120, x2: 150 + Math.cos(a) * 140, y2: 150 + Math.sin(a) * 140, stroke: x.col, 'stroke-width': 9, 'stroke-linecap': 'round' })); }
    const ck = x.shape(s, 'path', { d: 'M86 158 L132 204 L216 104', fill: 'none', stroke: x.col, 'stroke-width': 24, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => {
      x.drawLen(ck, x.P(t, 0.2, 0.5, 'outCubic'));
      rays.forEach((r, i) => { const k = x.P(t, 0.5 + i * 0.02, 0.5, 'outExpo'); const a = i * Math.PI / 4; const d = 12 * k; r.setAttribute('x1', 150 + Math.cos(a) * (120 + d)); r.setAttribute('y1', 150 + Math.sin(a) * (120 + d)); r.setAttribute('x2', 150 + Math.cos(a) * (140 + d)); r.setAttribute('y2', 150 + Math.sin(a) * (140 + d)); r.style.opacity = (1 - x.P(t, 0.9, 0.5)).toFixed(3); });
    };
  },
  'cross-mark': (x) => {
    const s = x.svg(x.box, 260, 260);
    const a = x.shape(s, 'line', { x1: 60, y1: 60, x2: 200, y2: 200, stroke: x.col, 'stroke-width': 26, 'stroke-linecap': 'round' });
    const b = x.shape(s, 'line', { x1: 200, y1: 60, x2: 60, y2: 200, stroke: x.col, 'stroke-width': 26, 'stroke-linecap': 'round' });
    return (t) => { x.drawLen(a, x.P(t, 0, 0.35, 'outCubic')); x.drawLen(b, x.P(t, 0.3, 0.35, 'outCubic')); const sh = Math.sin(Math.max(0, t - 0.7) * 22) * Math.exp(-Math.max(0, t - 0.7) * 5) * 4; s.style.transform = `translate3d(${sh.toFixed(2)}px,0,0)`; };
  },
  'bolt-icon': (x) => {
    const s = x.svg(x.box, 240, 300);
    const b = x.shape(s, 'path', { d: 'M150 10 L50 170 L120 170 L90 290 L200 220 L130 220 L170 10 Z', fill: x.col, 'stroke': x.col, 'stroke-width': 6, 'stroke-linejoin': 'round' });
    s.style.transformOrigin = '50% 50%';
    return (t) => { const a = x.P(t, 0, 0.4, 'overshoot'); b.style.transformOrigin = '120px 150px'; b.style.transform = `scale(${a})`; const flick = (t > 0.5 && t < 0.62) || (t > 0.8 && t < 0.86) ? 0.25 : 1; b.style.opacity = (x.P(t, 0, 0.1) * flick * (1 - x.P(t, 1.6, 0.4))).toFixed(3); };
  },
  'calendar-tick': (x) => {
    const s = x.svg(x.box, 300, 300);
    x.shape(s, 'rect', { x: 30, y: 60, width: 240, height: 210, rx: 26, fill: 'none', stroke: x.col, 'stroke-width': 12 });
    x.shape(s, 'rect', { x: 30, y: 60, width: 240, height: 56, rx: 26, fill: x.col });
    x.shape(s, 'line', { x1: 90, y1: 32, x2: 90, y2: 84, stroke: x.col, 'stroke-width': 14, 'stroke-linecap': 'round' });
    x.shape(s, 'line', { x1: 210, y1: 32, x2: 210, y2: 84, stroke: x.col, 'stroke-width': 14, 'stroke-linecap': 'round' });
    const tk = x.shape(s, 'path', { d: 'M96 200 L134 238 L206 160', fill: 'none', stroke: x.col, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => x.drawLen(tk, x.P(t, 0.4, 0.6, 'inOutCubic'));
  },
  'clock-spin': (x) => {
    const s = x.svg(x.box, 300, 300);
    x.shape(s, 'circle', { cx: 150, cy: 150, r: 130, fill: 'none', stroke: x.col, 'stroke-width': 12 });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.shape(s, 'line', { x1: 150 + Math.cos(a) * 104, y1: 150 + Math.sin(a) * 104, x2: 150 + Math.cos(a) * 118, y2: 150 + Math.sin(a) * 118, stroke: x.col, 'stroke-width': i % 3 ? 4 : 8 }); }
    const hr = x.shape(s, 'line', { x1: 150, y1: 150, x2: 150, y2: 84, stroke: x.col, 'stroke-width': 14, 'stroke-linecap': 'round' });
    const mh = x.shape(s, 'line', { x1: 150, y1: 150, x2: 150, y2: 56, stroke: x.col, 'stroke-width': 9, 'stroke-linecap': 'round' });
    x.shape(s, 'circle', { cx: 150, cy: 150, r: 12, fill: x.col });
    return (t) => { const k = x.P(t, 0, 0.4, 'outCubic'); hr.style.transformOrigin = '150px 150px'; mh.style.transformOrigin = '150px 150px'; hr.style.transform = `rotate(${(k * 90).toFixed(2)}deg)`; mh.style.transform = `rotate(${(k * 540).toFixed(2)}deg)`; s.style.opacity = x.P(t, 0, 0.2); };
  },
  'globe-spin': (x) => {
    const s = x.svg(x.box, 300, 300);
    x.shape(s, 'circle', { cx: 150, cy: 150, r: 130, fill: 'none', stroke: x.col, 'stroke-width': 12 });
    x.shape(s, 'line', { x1: 20, y1: 150, x2: 280, y2: 150, stroke: x.col, 'stroke-width': 6, 'stroke-opacity': 0.6 });
    const mer = [0, 1, 2].map(() => x.shape(s, 'ellipse', { cx: 150, cy: 150, rx: 60, ry: 130, fill: 'none', stroke: x.col, 'stroke-width': 6, 'stroke-opacity': 0.7 }));
    return (t) => { const a = t * Math.PI * 2 / 2.0; mer.forEach((m, i) => { const c = Math.cos(a + i * Math.PI * 2 / 3); m.setAttribute('rx', (Math.abs(c) * 130).toFixed(2)); m.setAttribute('opacity', (0.35 + 0.65 * Math.abs(c)).toFixed(3)); }); s.style.opacity = x.P(t, 0, 0.2); };
  },
  'megaphone': (x) => {
    const s = x.svg(x.box, 340, 300);
    x.shape(s, 'path', { d: 'M40 120 L120 120 L250 50 L250 250 L120 180 L40 180 Z', fill: x.col, 'stroke': x.col, 'stroke-width': 10, 'stroke-linejoin': 'round' });
    const w = [0, 1].map(i => x.shape(s, 'path', { d: `M${280 + i * 36} 100 Q${300 + i * 36} 150 ${280 + i * 36} 200`, fill: 'none', stroke: x.col, 'stroke-width': 12, 'stroke-linecap': 'round' }));
    return (t) => { s.style.transformOrigin = '50% 50%'; w.forEach((p, i) => { const k = x.P(t, 0.3 + i * 0.25, 0.4, 'outCubic'); p.style.opacity = k.toFixed(3); p.style.transform = `translate3d(${((1 - k) * -16).toFixed(1)}px,0,0)`; }); const sh = t > 0.9 ? Math.sin((t - 0.9) * 26) * 2 : 0; s.style.transform = `rotate(${sh.toFixed(2)}deg)`; };
  },
  'mic-pulse': (x) => {
    const s = x.svg(x.box, 300, 300);
    const rings = [0, 1, 2].map(() => x.shape(s, 'circle', { cx: 150, cy: 130, r: 90, fill: 'none', stroke: x.col, 'stroke-width': 6 }));
    x.shape(s, 'rect', { x: 118, y: 60, width: 64, height: 110, rx: 32, fill: x.col });
    x.shape(s, 'path', { d: 'M100 130 Q100 180 150 180 Q200 180 200 130', fill: 'none', stroke: x.col, 'stroke-width': 12, 'stroke-linecap': 'round' });
    x.shape(s, 'line', { x1: 150, y1: 180, x2: 150, y2: 230, stroke: x.col, 'stroke-width': 12, 'stroke-linecap': 'round' });
    x.shape(s, 'line', { x1: 110, y1: 240, x2: 190, y2: 240, stroke: x.col, 'stroke-width': 12, 'stroke-linecap': 'round' });
    return (t) => rings.forEach((r, i) => { const k = ((t + i * 0.5) % 1.5) / 1.5; r.setAttribute('r', (60 + 90 * k).toFixed(2)); r.setAttribute('opacity', ((1 - k) * x.P(t, 0, 0.2)).toFixed(3)); });
  },
  'chart-up-arrow': (x) => {
    const s = x.svg(x.box, 360, 300);
    const hs = [90, 140, 110, 190]; const bars = hs.map((h, i) => x.shape(s, 'rect', { x: 30 + i * 70, y: 260 - h, width: 46, height: h, rx: 8, fill: x.col, 'fill-opacity': 0.85 }));
    const ar = x.shape(s, 'path', { d: 'M40 180 L140 110 L200 150 L320 40', fill: 'none', stroke: x.col, 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const hd = x.shape(s, 'path', { d: 'M270 36 L322 38 L320 90', fill: 'none', stroke: x.col, 'stroke-width': 14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    return (t) => { bars.forEach((b, i) => { const k = x.P(t, i * 0.12, 0.6, 'outCubic'); b.style.transformOrigin = '50% 100%'; b.style.transform = `scaleY(${k.toFixed(4)})`; }); x.drawLen(ar, x.P(t, 0.7, 0.7, 'inOutCubic')); hd.style.opacity = x.P(t, 1.3, 0.2); };
  },
  'dot-pulse': (x) => {
    const s = x.svg(x.box, 300, 120);
    const dots = [0, 1, 2].map(i => x.shape(s, 'circle', { cx: 60 + i * 90, cy: 60, r: 26, fill: x.col }));
    return (t) => dots.forEach((d, i) => { const k = x.pulse(t, 0.9, -i * 0.2); d.setAttribute('cy', (60 - 22 * k).toFixed(2)); d.setAttribute('opacity', (0.35 + 0.65 * k).toFixed(3)); });
  },
  'frame-corners': (x) => {
    const s = x.svg(x.box, 800, 1000);
    const L = 150, W = 16, c = [[40, 40, 1, 1], [760, 40, -1, 1], [40, 960, 1, -1], [760, 960, -1, -1]];
    const g = c.map(([cx, cy, sx, sy]) => x.shape(s, 'path', { d: `M${cx} ${cy + sy * L} L${cx} ${cy} L${cx + sx * L} ${cy}`, fill: 'none', stroke: x.col, 'stroke-width': W, 'stroke-linecap': 'square' }));
    return (t) => g.forEach((p, i) => { const k = x.P(t, i * 0.08, 0.7, 'outExpo'); const [cx, cy, sx, sy] = c[i]; const dx = (1 - k) * -sx * 90, dy = (1 - k) * -sy * 90; p.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`); p.style.opacity = k.toFixed(3); });
  },
};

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
  'stamp-breaking': { w: 760, h: 240, dur: 2.6 },
  'check-burst': { w: 300, h: 300, dur: 1.6 },
  'cross-mark': { w: 260, h: 260, dur: 1.6 },
  'bolt-icon': { w: 240, h: 300, dur: 2.0 },
  'calendar-tick': { w: 300, h: 300, dur: 1.8 },
  'clock-spin': { w: 300, h: 300, dur: 2.0 },
  'globe-spin': { w: 300, h: 300, dur: 2.0 },
  'megaphone': { w: 340, h: 300, dur: 1.8 },
  'mic-pulse': { w: 300, h: 300, dur: 1.5 },
  'chart-up-arrow': { w: 360, h: 300, dur: 2.0 },
  'dot-pulse': { w: 300, h: 120, dur: 1.8 },
  'frame-corners': { w: 800, h: 1000, dur: 1.8 },
  'stamp-live': { w: 760, h: 240, dur: 2.6 },
  'stamp-exclusive': { w: 760, h: 240, dur: 2.6 },
  'stamp-developing': { w: 760, h: 240, dur: 2.6 },
  'location-pin': { w: 300, h: 380, dur: 2.0 },
  'target-lock': { w: 260, h: 260, dur: 1.8 },
  'chevron-double': { w: 400, h: 200, dur: 1.4 },
  'circle-highlight': { w: 900, h: 300, dur: 1.8 },
  'strike-line': { w: 900, h: 120, dur: 1.2 },
  'checklist-tick': { w: 400, h: 330, dur: 2.4 },
  'progress-ring': { w: 320, h: 320, dur: 2.0 },
  'bar-meter': { w: 760, h: 120, dur: 1.6 },
  'quote-mark': { w: 260, h: 200, dur: 1.4 },
  'speech-bubble': { w: 560, h: 320, dur: 1.4 },
  'signal-bars': { w: 240, h: 200, dur: 1.2 },
  'star-badge': { w: 320, h: 320, dur: 1.4 },
  'shield-check': { w: 240, h: 280, dur: 1.8 },
  'sparkle': { w: 220, h: 220, dur: 1.6 },
  'ribbon-banner': { w: 900, h: 160, dur: 1.4 },
  'hazard-stripes': { w: 900, h: 90, dur: 1.2 },
  'subscribe-bell': { w: 240, h: 260, dur: 1.6 },
  'heart-like': { w: 240, h: 220, dur: 1.4 },
  'double-underline': { w: 900, h: 120, dur: 1.2 },
  'number-badge': { w: 220, h: 220, dur: 1.2 },
  'broadcast-waves': { w: 300, h: 300, dur: 2.0 },
  'spinner-arc': { w: 200, h: 200, dur: 1.0 },
  'click-ripple': { w: 240, h: 240, dur: 1.2 },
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
      const word = p.text || { 'stamp-verified': 'VERIFIED', 'stamp-factcheck': 'FACT CHECK', 'stamp-update': 'UPDATE', 'stamp-breaking': 'BREAKING', 'stamp-live': 'LIVE', 'stamp-exclusive': 'EXCLUSIVE', 'stamp-developing': 'DEVELOPING' }[kind];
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
    } else if (EXTRA[kind]) {
      upd = EXTRA[kind]({ box, col, C, F, p, svg, shape, drawLen, el, P, pulse });
    }
    return (t) => { if (upd) upd(t); };
  },
};
export { KINDS };
