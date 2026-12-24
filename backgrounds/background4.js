// Batch 4 looping backgrounds: sixteen new, brighter kinds. Every motion uses whole cycles over D = 6 s,
// so the last frame joins the first. Lifted base tones and glow plates keep these clearly brighter than batch 3.
import { el, rng } from '../engine/runtime.js';
const D = 6;
const TAU = Math.PI * 2;
const SVG = 'http://www.w3.org/2000/svg';
const mod = (a, m) => ((a % m) + m) % m;

export default {
  id: 'background4', duration: D, alpha: false, size: [1080, 1920],
  defaults: { kind: 'aurora-bands', seed: 7 },
  build(ctx) {
    const { C, W, H, root, P: p } = ctx;
    const r = rng(p.seed);
    const base = C.bg1 || C.bg0;
    el('div', { position: 'absolute', inset: '0', background: `radial-gradient(ellipse 85% 55% at 50% 38%, ${C.accent}66 0%, ${C.accent}22 45%, ${C.accent}00 72%), linear-gradient(160deg, ${base} 0%, ${C.bg0} 52%, ${base} 100%)` }, root);
    const L = el('div', { position: 'absolute', left: '-300px', top: '-300px', width: (W + 600) + 'px', height: (H + 600) + 'px', overflow: 'hidden' }, root);
    const LW = W + 600, LH = H + 600;
    const CX = LW / 2, CY = LH / 2;
    const svg = (inner) => el('div', { position: 'absolute', inset: '0' }, L,
      `<svg xmlns="${SVG}" width="${LW}" height="${LH}" viewBox="0 0 ${LW} ${LH}" style="position:absolute;left:0;top:0;overflow:visible">${inner}</svg>`);
    const k = p.kind;
    let upd = () => {};
    const A = C.accent, A2 = C.accent2 || C.accent, TX = C.text;

    if (k === 'aurora-bands') {
      const bands = [A, A2, C.ok || A, A].map((c, i) => el('div', { position: 'absolute', left: '-300px', width: (LW + 600) + 'px', height: '520px', top: (150 + i * 380) + 'px', background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${c}cc 35%, ${c}ff 50%, ${c}cc 65%, rgba(0,0,0,0) 100%)`, filter: 'blur(60px)', opacity: 0.7, mixBlendMode: 'screen' }, L));
      upd = (t) => bands.forEach((b, i) => { const a = t / D * TAU + i * 1.3; b.style.transform = `translate(${Math.sin(a) * 240}px, ${Math.cos(a * 2) * 90}px) skewY(${Math.sin(a) * 9}deg)`; });
    } else if (k === 'sun-burst') {
      const rays = el('div', { position: 'absolute', left: (CX - 1100) + 'px', top: (CY - 1100) + 'px', width: '2200px', height: '2200px', borderRadius: '50%', background: `repeating-conic-gradient(${A}55 0deg 9deg, rgba(0,0,0,0) 9deg 30deg)` }, L);
      el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 560px at 50% 50%, ${A}ee 0%, ${A}66 40%, rgba(0,0,0,0) 72%)` }, L);
      upd = (t) => { rays.style.transform = `rotate(${(t / D) * 30}deg)`; };
    } else if (k === 'prism-stripes') {
      const per = 240; const st = el('div', { position: 'absolute', left: '-600px', top: '-600px', width: '2400px', height: '2400px', background: `repeating-linear-gradient(115deg, ${A}ff 0 ${per / 2}px, ${A2}cc ${per / 2}px ${per}px, ${TX}40 ${per}px ${per + 40}px, rgba(0,0,0,0) ${per + 40}px ${per * 2}px)`, opacity: 0.8 }, L);
      upd = (t) => { st.style.transform = `translate(${-(t / D) * per}px, ${(t / D) * per * 0.2}px)`; };
    } else if (k === 'bokeh-drift') {
      const n = 26; const bs = [];
      for (let i = 0; i < n; i++) {
        const s = 80 + r() * 220; const c = [A, A2, TX, C.ok || A][i % 4];
        bs.push({ e: el('div', { position: 'absolute', left: (r() * LW) + 'px', top: (r() * LH) + 'px', width: s + 'px', height: s + 'px', borderRadius: '50%', background: `radial-gradient(circle, ${c}88 0%, ${c}33 60%, ${c}00 72%)`, filter: 'blur(4px)', opacity: 0.6 + r() * 0.4 }, L), ax: 40 + r() * 120, ay: 40 + r() * 140, ph: r() * TAU, n: 1 + Math.floor(r() * 2) });
      }
      upd = (t) => bs.forEach(b => { const a = t / D * TAU * b.n + b.ph; b.e.style.transform = `translate(${Math.cos(a) * b.ax}px, ${Math.sin(a) * b.ay}px)`; });
    } else if (k === 'wave-lines') {
      const n = 14; let s = '';
      for (let i = 0; i < n; i++) s += `<path id="w${i}" d="" fill="none" stroke="${i % 3 === 0 ? A2 : A}" stroke-opacity="${(0.25 + 0.6 * (i / n)).toFixed(2)}" stroke-width="${i % 4 === 0 ? 6 : 3}"/>`;
      const g = svg(s); const paths = [...g.querySelectorAll('path')];
      upd = (t) => paths.forEach((pe, i) => {
        const ph = t / D * TAU + i * 0.25; let d = `M -20 ${200 + i * 110}`;
        for (let x = 0; x <= LW + 40; x += 30) d += ` L ${x} ${200 + i * 110 + Math.sin(x / 170 + ph) * 90 + Math.sin(x / 61 - ph * 2) * 22}`;
        pe.setAttribute('d', d);
      });
    } else if (k === 'diagonal-bars') {
      const bars = []; const per = 260;
      for (let i = -4; i < 14; i++) bars.push(el('div', { position: 'absolute', left: (i * per) + 'px', top: '-800px', width: (per * 0.42) + 'px', height: '3200px', background: i % 2 ? `${A}cc` : `${A2}aa`, transform: 'rotate(24deg)', transformOrigin: '50% 50%' }, L));
      upd = (t) => bars.forEach(b => { b.style.transform = `translateX(${(t / D) * per}px) rotate(24deg)`; });
    } else if (k === 'halftone-pulse') {
      const cols = 16, rows = 28, dots = []; const gx = LW / cols, gy = LH / rows;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) dots.push({ e: el('div', { position: 'absolute', left: (x * gx + gx / 2 - 20) + 'px', top: (y * gy + gy / 2 - 20) + 'px', width: '40px', height: '40px', borderRadius: '50%', background: A }, L), ph: (x / cols) * 0.5 + (y / rows) * 0.5 });
      upd = (t) => dots.forEach(d => { const s = 0.15 + 0.85 * (0.5 + 0.5 * Math.cos(t / D * TAU - d.ph * TAU)); d.e.style.transform = `scale(${s.toFixed(3)})`; d.e.style.opacity = (0.35 + 0.65 * s).toFixed(3); });
    } else if (k === 'orbit-dots') {
      const rings = [260, 480, 720, 980]; const dots = [];
      rings.forEach((rr, ri) => { const n = 6 + ri * 4; for (let i = 0; i < n; i++) { const c = ri % 2 ? A2 : A; dots.push({ e: el('div', { position: 'absolute', left: (CX - 18) + 'px', top: (CY - 18) + 'px', width: '36px', height: '36px', borderRadius: '50%', background: c, boxShadow: `0 0 26px ${c}` }, L), rr, a0: i / n * TAU, dir: ri % 2 ? -1 : 1 }); } });
      upd = (t) => dots.forEach(d => { const a = d.a0 + d.dir * (t / D) * TAU; d.e.style.transform = `translate(${Math.cos(a) * d.rr}px, ${Math.sin(a) * d.rr}px)`; });
    } else if (k === 'soft-blobs') {
      const bl = [A, A2, C.ok || A, TX].map((c, i) => el('div', { position: 'absolute', left: (CX - 420) + 'px', top: (CY - 420) + 'px', width: '840px', height: '840px', borderRadius: '50%', background: `radial-gradient(circle, ${c}dd 0%, ${c}55 45%, ${c}00 70%)`, filter: 'blur(20px)', mixBlendMode: 'screen' }, L));
      upd = (t) => bl.forEach((b, i) => { const a = t / D * TAU + i * (TAU / 4); b.style.transform = `translate(${Math.cos(a) * 340}px, ${Math.sin(a * 2) * 300}px) scale(${(1 + 0.18 * Math.sin(a + i)).toFixed(3)})`; });
    } else if (k === 'beam-sweep') {
      const bm = el('div', { position: 'absolute', left: '-900px', top: '-900px', width: '600px', height: '3800px', background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${A}33 30%, ${TX}ee 50%, ${A}33 70%, rgba(0,0,0,0) 100%)`, transform: 'rotate(-28deg)' }, L);
      const bm2 = el('div', { position: 'absolute', left: '-900px', top: '-900px', width: '160px', height: '3800px', background: `linear-gradient(90deg, rgba(0,0,0,0), ${A2}aa, rgba(0,0,0,0))`, transform: 'rotate(-28deg)' }, L);
      upd = (t) => { const x = mod(t / D, 1) * 2400; bm.style.transform = `translateX(${x}px) rotate(-28deg)`; bm2.style.transform = `translateX(${x * 1.25 - 300}px) rotate(-28deg)`; };
    } else if (k === 'checker-slide') {
      const s = 150; const g = el('div', { position: 'absolute', left: '-300px', top: '-300px', width: (LW + 300) + 'px', height: (LH + 300) + 'px', backgroundImage: `conic-gradient(${A}44 25%, rgba(0,0,0,0) 0 50%, ${A}44 0 75%, rgba(0,0,0,0) 0)`, backgroundSize: `${2 * s}px ${2 * s}px` }, L);
      upd = (t) => { g.style.backgroundPosition = `${(t / D) * 2 * s}px ${(t / D) * 2 * s}px`; };
    } else if (k === 'plasma-glow') {
      const gl = [0, 1, 2, 3, 4].map(i => el('div', { position: 'absolute', left: (CX - 500) + 'px', top: (CY - 500) + 'px', width: '1000px', height: '1000px', borderRadius: '50%', background: `radial-gradient(circle, ${[A, A2, C.ok || A, TX, A][i]}aa 0%, rgba(0,0,0,0) 62%)`, mixBlendMode: 'screen' }, L));
      upd = (t) => gl.forEach((g, i) => { const a = t / D * TAU + i * 1.2; const s = 0.8 + 0.4 * (0.5 + 0.5 * Math.sin(a * 2 + i)); g.style.transform = `translate(${Math.cos(a) * (260 + i * 40)}px, ${Math.sin(a * 1.0 + i) * 360}px) scale(${s.toFixed(3)})`; });
    } else if (k === 'confetti-drift') {
      const n = 70; const pcs = [];
      for (let i = 0; i < n; i++) pcs.push({ e: el('div', { position: 'absolute', left: (r() * LW) + 'px', top: '0px', width: (10 + r() * 16) + 'px', height: (22 + r() * 30) + 'px', background: [A, A2, TX, C.ok || A][i % 4], borderRadius: '3px', opacity: 0.85 }, L), x0: r() * LW, y0: r() * LH, sp: 1 + Math.floor(r() * 2), rot: r() * 360, sw: 30 + r() * 40 });
      upd = (t) => pcs.forEach(q => { const y = mod(q.y0 + (t / D) * LH * q.sp, LH); const x = q.x0 + Math.sin(t / D * TAU * q.sp + q.rot) * q.sw; q.e.style.transform = `translate(${x - LW * 0 }px, ${y}px) rotate(${(q.rot + t / D * 360 * q.sp).toFixed(1)}deg)`; });
    } else if (k === 'spark-field') {
      const n = 90; const sp = [];
      for (let i = 0; i < n; i++) sp.push({ e: el('div', { position: 'absolute', left: (r() * LW) + 'px', top: (r() * LH) + 'px', width: (4 + r() * 6) + 'px', height: (4 + r() * 6) + 'px', borderRadius: '50%', background: i % 5 ? TX : A, boxShadow: `0 0 14px ${A}` }, L), ph: r() * TAU, cyc: 1 + Math.floor(r() * 3) });
      upd = (t) => sp.forEach(s => { const v = 0.5 + 0.5 * Math.cos(t / D * TAU * s.cyc + s.ph); s.e.style.opacity = (0.15 + 0.85 * v * v).toFixed(3); s.e.style.transform = `scale(${(0.6 + 0.8 * v).toFixed(3)})`; });
    } else if (k === 'pinwheel') {
      const wedges = el('div', { position: 'absolute', left: (CX - 1000) + 'px', top: (CY - 1000) + 'px', width: '2000px', height: '2000px', borderRadius: '50%', background: `conic-gradient(${A}77 0deg 30deg, rgba(0,0,0,0) 30deg 60deg, ${A2}66 60deg 90deg, rgba(0,0,0,0) 90deg 120deg)` }, L);
      el('div', { position: 'absolute', left: (CX - 260) + 'px', top: (CY - 260) + 'px', width: '520px', height: '520px', borderRadius: '50%', background: `radial-gradient(circle, ${TX}cc 0%, ${A}00 70%)` }, L);
      upd = (t) => { wedges.style.transform = `rotate(${-(t / D) * 120}deg)`; };
    } else if (k === 'mesh-gradient') {
      const mg = [[A, 0.2, 0.3], [A2, 0.8, 0.25], [C.ok || A, 0.5, 0.8], [TX, 0.85, 0.85]].map(([c, x, y]) => el('div', { position: 'absolute', left: '0', top: '0', width: '1000px', height: '1000px', borderRadius: '50%', background: `radial-gradient(circle, ${c}cc 0%, rgba(0,0,0,0) 65%)`, mixBlendMode: 'screen', marginLeft: (x * LW - 500) + 'px', marginTop: (y * LH - 500) + 'px' }, L));
      upd = (t) => mg.forEach((g, i) => { const a = t / D * TAU + i * 1.57; g.style.transform = `translate(${Math.cos(a) * 320}px, ${Math.sin(a + 0.8) * 420}px)`; });
    } else {
      throw new Error('unknown background kind ' + k);
    }
    return (t) => upd(t);
  },
};
