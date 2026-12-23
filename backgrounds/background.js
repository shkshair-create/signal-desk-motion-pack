// Looping backgrounds. Every motion uses whole cycles over the clip length D, so the last frame joins the first.
import { el, rng } from '../engine/runtime.js';
const D = 6;
const TAU = Math.PI * 2;

export default {
  id: 'background', duration: D, alpha: false, size: [1080, 1920],
  defaults: { kind: 'radial-drift', palette: 'signal-teal', seed: 4 },
  build(ctx) {
    const { C, W, H, root, P: p } = ctx;
    const r = rng(p.seed);
    const base = el('div', { position: 'absolute', inset: '0', background: C.bg0 }, root);
    const L = el('div', { position: 'absolute', left: '-200px', top: '-200px', width: (W + 400) + 'px', height: (H + 400) + 'px', overflow: 'hidden' }, root);
    const bgWrap = L;
    let upd = () => {};
    const k = p.kind;
    if (k === 'radial-drift') {
      const g = el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 760px at 50% 50%, ${C.bg1} 0%, rgba(0,0,0,0) 70%)` }, L);
      const g2 = el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 520px at 50% 50%, ${C.accent} 0%, rgba(0,0,0,0) 70%)`, opacity: 0.18 }, L);
      upd = (t) => {
        const a = t / D * TAU;
        g.style.transform = `translate(${Math.cos(a) * 180}px, ${Math.sin(a) * 240}px)`;
        g2.style.transform = `translate(${Math.cos(a + 2) * 300}px, ${Math.sin(a + 2) * 360}px)`;
      };
    } else if (k === 'rings-expand') {
      const cx = W * 0.5, cy = H * 0.45;
      const n = 4, rings = [];
      for (let i = 0; i < n; i++) rings.push(el('div', { position: 'absolute', borderRadius: '50%', border: `3px solid ${C.accent}`, boxSizing: 'border-box', left: cx + 'px', top: cy + 'px' }, L));
      upd = (t) => {
        rings.forEach((e, i) => {
          const x = ((t / D) * 1 + i / n) % 1;
          const rr = 60 + x * 1100;
          e.style.left = (cx - rr) + 'px'; e.style.top = (cy - rr) + 'px';
          e.style.width = (2 * rr) + 'px'; e.style.height = (2 * rr) + 'px';
          e.style.opacity = (0.35 * Math.pow(1 - x, 1.8)).toFixed(3);
        });
      };
      el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 900px at 50% 45%, ${C.bg1} 0%, rgba(0,0,0,0) 80%)` }, L);
    } else if (k === 'grid-scan') {
      const step = 120; const g = el('div', { position: 'absolute', left: '0', top: '0', width: (W + 400) + 'px', height: (H + 800) + 'px', backgroundImage: `linear-gradient(${C.accent}22 2px, transparent 2px), linear-gradient(90deg, ${C.accent}22 2px, transparent 2px)`, backgroundSize: `${step}px ${step}px`, transform: 'perspective(600px) rotateX(55deg)', transformOrigin: '50% 0%' }, L);
      el('div', { position: 'absolute', inset: '0', background: `linear-gradient(180deg, ${C.bg0} 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, ${C.bg0} 100%)` }, L);
      upd = (t) => { g.style.backgroundPosition = `0px ${(t / D) * step * 1}px`; };
    } else if (k === 'dot-field') {
      const cols = 14, rows = 24, dots = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const d = el('div', { position: 'absolute', width: '8px', height: '8px', borderRadius: '50%', background: C.accent, left: (200 + x * 60) + 'px', top: (200 + y * 80) + 'px' }, L);
        dots.push({ d, ph: (x * 0.37 + y * 0.61) % 1 });
      }
      upd = (t) => dots.forEach(({ d, ph }) => { const s = 0.5 + 0.5 * Math.sin(TAU * (t / D + ph)); d.style.opacity = (0.08 + 0.4 * s).toFixed(3); d.style.transform = `scale(${0.6 + 0.8 * s})`; });
    } else if (k === 'scanlines') {
      const s = el('div', { position: 'absolute', inset: '0', backgroundImage: `repeating-linear-gradient(0deg, ${C.accent}1a 0px, ${C.accent}1a 2px, transparent 2px, transparent 8px)` }, L);
      const band = el('div', { position: 'absolute', left: '0', width: '100%', height: '360px', background: `linear-gradient(180deg, rgba(0,0,0,0), ${C.accent}33, rgba(0,0,0,0))` }, L);
      upd = (t) => { s.style.transform = `translateY(${-(t / D) * 8}px)`; band.style.top = (((t / D) * (H + 720)) - 360) + 'px'; };
    } else if (k === 'aurora-bands') {
      const bands = [];
      for (let i = 0; i < 4; i++) bands.push(el('div', { position: 'absolute', left: '-300px', width: (W + 600) + 'px', height: '420px', background: `linear-gradient(90deg, rgba(0,0,0,0), ${i % 2 ? C.accent : C.accent2}44, rgba(0,0,0,0))`, filter: 'blur(40px)', borderRadius: '50%' }, L));
      upd = (t) => bands.forEach((b, i) => {
        const a = TAU * (t / D) + i * 1.3;
        b.style.top = (300 + i * 380 + Math.sin(a) * 160) + 'px';
        b.style.transform = `rotate(${Math.sin(a * 1) * 8}deg)`;
      });
    } else if (k === 'diagonal-stripes') {
      const sp = 160;
      const s = el('div', { position: 'absolute', left: '-600px', top: '-600px', width: (W + 1200) + 'px', height: (H + 1200) + 'px', backgroundImage: `repeating-linear-gradient(45deg, ${C.accent}14 0px, ${C.accent}14 60px, rgba(0,0,0,0) 60px, rgba(0,0,0,0) ${sp}px)` }, L);
      upd = (t) => { s.style.transform = `translate(${(t / D) * sp}px, ${(t / D) * sp}px)`; };
    } else if (k === 'particles-rise') {
      const ps = [];
      for (let i = 0; i < 90; i++) {
        const sz = 2 + r() * 4;
        const d = el('div', { position: 'absolute', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: r() < 0.7 ? C.accent : C.text }, L);
        ps.push({ d, x: r() * (W + 400), y0: r() * (H + 400), sp: 1 + Math.round(r() * 1), o: 0.2 + r() * 0.5 });
      }
      upd = (t) => ps.forEach(({ d, x, y0, sp, o }) => {
        const y = ((y0 - (t / D) * (H + 400) * sp) % (H + 400) + (H + 400)) % (H + 400);
        d.style.transform = `translate(${x}px, ${y}px)`;
        d.style.left = '0px'; d.style.top = '0px';
        d.style.opacity = (o * (0.6 + 0.4 * Math.sin(TAU * (t / D) * 2 + x))).toFixed(3);
      });
    } else if (k === 'light-sweep') {
      const band = el('div', { position: 'absolute', top: '-30%', left: '0', width: '420px', height: '160%', background: `linear-gradient(90deg, rgba(255,255,255,0), ${C.accent}55, rgba(255,255,255,0))`, transform: 'rotate(14deg)' }, L);
      el('div', { position: 'absolute', inset: '0', background: `radial-gradient(ellipse 90% 60% at 50% 30%, ${C.bg1}, ${C.bg0} 80%)` }, L);
      upd = (t) => { band.style.left = (-W * 0.8 + (t / D) * (W * 2.2)) + 'px'; };
    } else if (k === 'noise-field') {
      const n = el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle at 30% 40%, ${C.accent}22, transparent 60%), radial-gradient(circle at 70% 70%, ${C.accent2}22, transparent 60%)` }, L);
      const gr = el('div', { position: 'absolute', inset: '0', backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")", backgroundSize: '256px 256px', opacity: 0.10 }, L);
      upd = (t) => { n.style.transform = `translate(${Math.cos(TAU * t / D) * 40}px, ${Math.sin(TAU * t / D) * 40}px)`; gr.style.backgroundPosition = `${Math.floor((t * 30) % 4) * 17}px ${Math.floor((t * 30) % 7) * 11}px`; };
    } else if (k === 'orbit-dots') {
      const cx = W / 2, cy = H / 2, orbits = [];
      for (let i = 0; i < 5; i++) {
        const rad = 180 + i * 120; const cnt = 6 + i * 3;
        for (let j = 0; j < cnt; j++) orbits.push({ d: el('div', { position: 'absolute', width: '10px', height: '10px', marginLeft: '-5px', marginTop: '-5px', borderRadius: '50%', background: j % 3 ? C.accent : C.accent2 }, L), rad, dir: i % 2 ? 1 : -1, a0: (j / cnt) * TAU, n: Math.max(1, Math.round(TAU * rad / 1000) * 0 + 1) });
        el('div', { position: 'absolute', left: (cx - rad) + 'px', top: (cy - rad) + 'px', width: (2 * rad) + 'px', height: (2 * rad) + 'px', borderRadius: '50%', border: `2px solid ${C.accent}22`, boxSizing: 'border-box' }, L);
      }
      upd = (t) => orbits.forEach(o => { const a = o.a0 + o.dir * TAU * t / D; o.d.style.left = (cx + Math.cos(a) * o.rad) + 'px'; o.d.style.top = (cy + Math.sin(a) * o.rad) + 'px'; });
    } else if (k === 'wave-lines') {
      const lines = [];
      for (let i = 0; i < 18; i++) {
        const y = 300 + i * 80;
        const d = el('div', { position: 'absolute', left: '0', top: y + 'px', width: W + 'px', height: '2px', background: `linear-gradient(90deg, transparent, ${C.accent}88, transparent)`, opacity: 0.45 }, L);
        lines.push({ d, y, i });
      }
      upd = (t) => lines.forEach(({ d, y, i }) => { const a = TAU * t / D + i * 0.35; d.style.transform = `translateY(${Math.sin(a) * 36}px) scaleX(${0.8 + 0.2 * Math.sin(a * 2)})`; d.style.opacity = (0.2 + 0.4 * Math.abs(Math.sin(a))).toFixed(3); });
    } else {
      throw new Error('unknown background kind ' + k);
    }
    const vign = el('div', { position: 'absolute', inset: '0', background: 'radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none' }, root);
    return (t) => upd(t);
  },
};
