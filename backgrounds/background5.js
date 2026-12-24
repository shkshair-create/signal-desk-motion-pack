// Batch 5 looping backgrounds: twelve new, brighter kinds. Every motion uses whole cycles over D = 6 s,
// so the last frame joins the first. Works at 1080x1920 (portrait) and 1920x1080 (landscape).
import { el, rng } from '../engine/runtime.js';
const D = 6;
const TAU = Math.PI * 2;
const SVG = 'http://www.w3.org/2000/svg';
const mod = (a, m) => ((a % m) + m) % m;

export default {
  id: 'background5', duration: D, alpha: false, size: [1080, 1920],
  defaults: { kind: 'ring-pulse-halo', seed: 11 },
  build(ctx) {
    const { C, W, H, root, P: p } = ctx;
    const r = rng(p.seed);
    const base = C.bg1 || C.bg0;
    el('div', { position: 'absolute', inset: '0', background: `radial-gradient(ellipse 90% 60% at 50% 40%, ${C.accent2 || C.accent}55 0%, ${C.accent}1a 50%, ${C.accent}00 75%), linear-gradient(200deg, ${base} 0%, ${C.bg0} 55%, ${base} 100%)` }, root);
    const L = el('div', { position: 'absolute', left: '-300px', top: '-300px', width: (W + 600) + 'px', height: (H + 600) + 'px', overflow: 'hidden' }, root);
    const LW = W + 600, LH = H + 600;
    const CX = LW / 2, CY = LH / 2;
    const svg = (inner) => el('div', { position: 'absolute', inset: '0' }, L,
      `<svg xmlns="${SVG}" width="${LW}" height="${LH}" viewBox="0 0 ${LW} ${LH}" style="position:absolute;left:0;top:0;overflow:visible">${inner}</svg>`);
    const k = p.kind;
    let upd = () => {};
    const A = C.accent, A2 = C.accent2 || C.accent, TX = C.text, OK = C.ok || A;

    if (k === 'ring-pulse-halo') {
      const n = 6; const rings = [];
      for (let i = 0; i < n; i++) rings.push(el('div', { position: 'absolute', left: (CX - 420) + 'px', top: (CY - 420) + 'px', width: '840px', height: '840px', borderRadius: '50%', border: `10px solid ${i % 2 ? A2 : A}`, boxShadow: `0 0 40px ${A}66`, opacity: '0' }, L));
      upd = (t) => rings.forEach((g, i) => { const ph = mod(t / D + i / n, 1); const s = 0.15 + ph * 1.6; g.style.transform = `scale(${s})`; g.style.opacity = (Math.sin(ph * Math.PI) * 0.9).toFixed(3); });
    } else if (k === 'diagonal-shimmer') {
      const sh = el('div', { position: 'absolute', left: '-900px', top: '-900px', width: '3000px', height: '3000px', background: `repeating-linear-gradient(115deg, ${A}00 0px, ${A}00 120px, ${A2}55 170px, ${TX}22 200px, ${A}00 240px, ${A}00 360px)` }, L);
      upd = (t) => { sh.style.transform = `translateX(${-mod(t / D, 1) * 720}px)`; };
    } else if (k === 'dot-matrix-wave') {
      const s = 96; const cols = Math.ceil(LW / s) + 1; const rows = Math.ceil(LH / s) + 1; const dots = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const d = el('div', { position: 'absolute', left: (x * s + 20) + 'px', top: (y * s + 20) + 'px', width: '14px', height: '14px', borderRadius: '50%', background: (x + y) % 3 === 0 ? A2 : A }, L);
        dots.push({ e: d, x, y });
      }
      upd = (t) => dots.forEach(q => { const v = 0.5 + 0.5 * Math.sin(TAU * (t / D) + (q.x + q.y) * 0.5); q.e.style.opacity = (0.12 + 0.88 * v).toFixed(3); q.e.style.transform = `scale(${(0.6 + 0.9 * v).toFixed(3)})`; });
    } else if (k === 'equalizer-bars') {
      const n = 22; const bw = LW / n; const bars = [];
      for (let i = 0; i < n; i++) bars.push({ e: el('div', { position: 'absolute', left: (i * bw) + 'px', bottom: '0px', width: (bw * 0.62) + 'px', height: '100px', borderRadius: '10px 10px 0 0', background: `linear-gradient(180deg, ${i % 3 === 0 ? A2 : A}, ${A}22)` }, L), ph: r() * TAU, sp: 1 + Math.floor(r() * 2) });
      upd = (t) => bars.forEach(b => { const v = 0.5 + 0.5 * Math.sin(TAU * (t / D) * b.sp + b.ph); b.e.style.height = (LH * (0.12 + 0.6 * v)).toFixed(1) + 'px'; });
    } else if (k === 'orb-trail') {
      const cols = [A, A2, OK, TX]; const orbs = [];
      for (let i = 0; i < 4; i++) orbs.push(el('div', { position: 'absolute', left: (CX - 300) + 'px', top: (CY - 300) + 'px', width: '600px', height: '600px', borderRadius: '50%', background: `radial-gradient(circle, ${cols[i]}cc 0%, ${cols[i]}33 40%, ${cols[i]}00 70%)`, mixBlendMode: 'screen' }, L));
      upd = (t) => orbs.forEach((g, i) => { const a = TAU * (t / D) - i * 0.5; const rr = 330 + Math.sin(a * 2 + i) * 90; g.style.transform = `translate(${Math.cos(a) * rr}px, ${Math.sin(a) * rr * 0.7}px)`; });
    } else if (k === 'hex-grid-glow') {
      const hs = 120; const hexes = [];
      const hexPath = (w, h) => `M${w / 2},0 L${w},${h * 0.25} L${w},${h * 0.75} L${w / 2},${h} L0,${h * 0.75} L0,${h * 0.25} Z`;
      const hw = hs, hh = hs * 1.15; let inner = '';
      for (let y = -1; y < LH / hh + 1; y++) for (let x = -1; x < LW / hw + 1; x++) {
        const ox = x * hw + (y % 2 ? hw / 2 : 0); const oy = y * hh * 0.87;
        hexes.push({ ox, oy, ph: r() });
        inner += `<path class="hx" data-i="${hexes.length - 1}" d="${hexPath(hw * 0.92, hh * 0.92)}" transform="translate(${ox.toFixed(1)},${oy.toFixed(1)})" fill="none" stroke="${A}" stroke-width="3"/>`;
      }
      const host = svg(inner);
      const paths = [...host.querySelectorAll('path.hx')];
      upd = (t) => paths.forEach(pp => { const q = hexes[+pp.dataset.i]; const v = 0.5 + 0.5 * Math.sin(TAU * (t / D) + q.ph * TAU); pp.setAttribute('stroke-opacity', (0.1 + 0.8 * v * v).toFixed(3)); });
    } else if (k === 'streak-rush') {
      const n = 36; const st = [];
      for (let i = 0; i < n; i++) st.push({ e: el('div', { position: 'absolute', left: '0px', top: (r() * LH) + 'px', width: (200 + r() * 500) + 'px', height: (3 + r() * 7) + 'px', borderRadius: '4px', background: `linear-gradient(90deg, rgba(0,0,0,0), ${[A, A2, TX][i % 3]}, rgba(0,0,0,0))` }, L), x0: r() * LW, sp: 1 + Math.floor(r() * 3) });
      upd = (t) => st.forEach(s => { const x = mod(s.x0 + (t / D) * (LW + 700) * s.sp, LW + 700) - 350; s.e.style.transform = `translateX(${x}px)`; });
    } else if (k === 'flare-drift') {
      const fl = [0, 1, 2].map(i => el('div', { position: 'absolute', left: '0', top: (CY - 40 + i * 260 - 260) + 'px', width: '1000px', height: '90px', background: `radial-gradient(ellipse at center, ${[A, A2, OK][i]}cc 0%, ${[A, A2, OK][i]}00 70%)`, borderRadius: '50%' }, L));
      upd = (t) => fl.forEach((g, i) => { const x = mod(t / D + i / 3, 1) * (LW + 1000) - 500; g.style.transform = `translateX(${x}px) scaleX(${1.3 - 0.4 * Math.sin(TAU * (t / D) + i)})`; });
    } else if (k === 'card-stack-slide') {
      const cards = []; const cw = 760, ch = 420;
      for (let i = 0; i < 6; i++) cards.push(el('div', { position: 'absolute', left: (CX - cw / 2 + (i % 2 ? 60 : -60)) + 'px', top: '0px', width: cw + 'px', height: ch + 'px', borderRadius: '36px', background: `linear-gradient(135deg, ${[A, A2, OK][i % 3]}55, ${TX}11)`, border: `3px solid ${[A, A2, OK][i % 3]}88` }, L));
      upd = (t) => cards.forEach((c, i) => { const ph = mod(t / D + i / 6, 1); const y = LH * (1.1 - ph * 1.3); c.style.transform = `translateY(${y.toFixed(1)}px) rotate(${(Math.sin(TAU * ph) * 6).toFixed(2)}deg)`; c.style.opacity = (Math.sin(ph * Math.PI) * 0.9).toFixed(3); });
    } else if (k === 'star-twinkle') {
      const n = 120; const st = [];
      for (let i = 0; i < n; i++) st.push({ e: el('div', { position: 'absolute', left: (r() * LW) + 'px', top: (r() * LH) + 'px', width: (3 + r() * 9) + 'px', height: (3 + r() * 9) + 'px', borderRadius: '50%', background: [TX, A2, A][i % 3], boxShadow: `0 0 14px ${A2}` }, L), cyc: 1 + Math.floor(r() * 3), ph: r() * TAU });
      upd = (t) => st.forEach(s => { const v = 0.5 + 0.5 * Math.cos(TAU * (t / D) * s.cyc + s.ph); s.e.style.opacity = (0.05 + 0.95 * v * v * v).toFixed(3); s.e.style.transform = `scale(${(0.4 + 0.9 * v).toFixed(3)})`; });
    } else if (k === 'ribbon-wave') {
      const rb = [0, 1, 2].map(i => svg(`<path data-r="${i}" d="" fill="none" stroke="${[A, A2, OK][i]}" stroke-width="${70 - i * 16}" stroke-linecap="round" opacity="0.55"/>`).querySelector('path'));
      const pw = LW + 200;
      upd = (t) => rb.forEach((pth, i) => {
        const ph = TAU * (t / D) + i * 0.9; let d = '';
        for (let x = -100; x <= pw; x += 40) { const y = LH * (0.3 + i * 0.22) + Math.sin(x / 260 + ph) * 180 + Math.sin(x / 120 - ph * 2) * 50; d += (x === -100 ? 'M' : 'L') + x + ',' + y.toFixed(1); }
        pth.setAttribute('d', d);
      });
    } else if (k === 'circuit-lines') {
      const g = 160; let inner = '';
      for (let x = 0; x <= LW; x += g) inner += `<line x1="${x}" y1="0" x2="${x}" y2="${LH}" stroke="${A}" stroke-opacity="0.22" stroke-width="2"/>`;
      for (let y = 0; y <= LH; y += g) inner += `<line x1="0" y1="${y}" x2="${LW}" y2="${y}" stroke="${A}" stroke-opacity="0.22" stroke-width="2"/>`;
      inner += `<g id="cg">`;
      for (let i = 0; i < 22; i++) { const x = Math.round(r() * (LW / g)) * g; inner += `<line x1="${x}" y1="0" x2="${x}" y2="${LH}" stroke="${[A2, OK, TX][i % 3]}" stroke-width="5" stroke-dasharray="260 ${LH}" data-d="${i}" stroke-linecap="round"/>`; }
      inner += `</g>`;
      const host = svg(inner); const ls = [...host.querySelectorAll('line[data-d]')];
      upd = (t) => ls.forEach((ln, i) => { ln.setAttribute('stroke-dashoffset', (-mod(t / D + i / 22, 1) * (LH + 260)).toFixed(1)); });
    } else if (k === 'ray-fan') {
      const rays = el('div', { position: 'absolute', left: (CX - 1100) + 'px', top: (CY - 1100) + 'px', width: '2200px', height: '2200px', borderRadius: '50%', background: `repeating-conic-gradient(from 0deg, ${A}00 0deg, ${A}00 9deg, ${A2}55 12deg, ${A}00 15deg, ${A}00 24deg)`, maskImage: 'radial-gradient(circle, #000 20%, transparent 70%)' }, L);
      el('div', { position: 'absolute', left: (CX - 300) + 'px', top: (CY - 300) + 'px', width: '600px', height: '600px', borderRadius: '50%', background: `radial-gradient(circle, ${TX}aa 0%, ${A}33 45%, ${A}00 70%)` }, L);
      upd = (t) => { rays.style.transform = `rotate(${(t / D) * 24}deg)`; };
    } else {
      throw new Error('unknown background kind ' + k);
    }
    return (t) => upd(t);
  },
};
