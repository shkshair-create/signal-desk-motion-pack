// Looping backgrounds. Every motion uses whole cycles over the clip length D, so the last frame joins the first.
// Batch 2: radial-drift, rings-expand, particles-rise and noise-field were reworked; nine new kinds were added.
// Batch 3: ribbon-waves, square-grid-pulse, scatter-squares and chevron-flow were added (25 kinds in all).
import { el, rng } from '../engine/runtime.js';
const D = 6;
const TAU = Math.PI * 2;
const SVG = 'http://www.w3.org/2000/svg';
const mod = (a, m) => ((a % m) + m) % m;

export default {
  id: 'background', duration: D, alpha: false, size: [1080, 1920],
  defaults: { kind: 'radial-drift', palette: 'signal-teal', seed: 4 },
  build(ctx) {
    const { C, W, H, root, P: p } = ctx;
    const r = rng(p.seed);
    el('div', { position: 'absolute', inset: '0', background: C.bg0 }, root);
    // L is a plate 200px larger than the frame on every side, so moving layers never show an edge.
    const L = el('div', { position: 'absolute', left: '-200px', top: '-200px', width: (W + 400) + 'px', height: (H + 400) + 'px', overflow: 'hidden' }, root);
    const LW = W + 400, LH = H + 400;
    const CX = W * 0.5 + 200, CY = H * 0.5 + 200; // screen centre in plate coordinates
    const svgHost = (inner) => el('div', { position: 'absolute', inset: '0' }, L,
      `<svg xmlns="${SVG}" width="${LW}" height="${LH}" viewBox="0 0 ${LW} ${LH}" style="position:absolute;left:0;top:0;overflow:visible">${inner}</svg>`);
    let upd = () => {};
    const k = p.kind;

    if (k === 'radial-drift') {
      el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 900px at 50% 50%, ${C.bg1} 0%, rgba(0,0,0,0) 75%)` }, L);
      const g = el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 620px at 50% 50%, ${C.bg1}ee 0%, ${C.bg1}88 40%, rgba(0,0,0,0) 66%)` }, L);
      const halo = el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 520px at 50% 50%, rgba(0,0,0,0) 0 84%, ${C.accent}66 88%, rgba(0,0,0,0) 93%)`, opacity: 0.55 }, L);
      const g2 = el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 360px at 50% 50%, ${C.accent} 0%, rgba(0,0,0,0) 70%)`, opacity: 0.22 }, L);
      upd = (t) => {
        const a = t / D * TAU;
        g.style.transform = `translate(${Math.cos(a) * 120}px, ${Math.sin(a) * 160}px)`;
        halo.style.transform = `translate(${Math.cos(a + 1) * 200}px, ${Math.sin(a + 1) * 260}px)`;
        g2.style.transform = `translate(${Math.cos(a + 2) * 260}px, ${Math.sin(a + 2) * 320}px)`;
      };
    } else if (k === 'rings-expand') {
      el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 900px at 50% 50%, ${C.bg1} 0%, rgba(0,0,0,0) 80%)` }, L);
      const n = 5, rings = [];
      for (let i = 0; i < n; i++) rings.push(el('div', { position: 'absolute', borderRadius: '50%', border: `3px solid ${C.accent}`, boxSizing: 'border-box', boxShadow: `0 0 16px ${C.accent}88`, left: CX + 'px', top: CY + 'px' }, L));
      el('div', { position: 'absolute', left: (CX - 7) + 'px', top: (CY - 7) + 'px', width: '14px', height: '14px', borderRadius: '50%', background: C.accent, boxShadow: `0 0 24px ${C.accent}` }, L);
      upd = (t) => {
        rings.forEach((e, i) => {
          const x = ((t / D) + i / n) % 1;
          const rr = 40 + x * 1150;
          e.style.left = (CX - rr) + 'px'; e.style.top = (CY - rr) + 'px';
          e.style.width = (2 * rr) + 'px'; e.style.height = (2 * rr) + 'px';
          e.style.opacity = (0.75 * Math.pow(1 - x, 1.3)).toFixed(3);
        });
      };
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
      // Three depth layers: fine dust, mid dots with a soft glow, and large out-of-focus bokeh that rises faster.
      const layers = [
        { n: 110, s: [2, 4], blur: 0, o: [0.45, 0.85], sp: 1, glow: 4 },
        { n: 50, s: [4, 8], blur: 1.2, o: [0.35, 0.75], sp: 2, glow: 10 },
        { n: 16, s: [22, 34], blur: 10, o: [0.25, 0.45], sp: 3, glow: 0 },
      ];
      const ps = [];
      for (const lay of layers) for (let i = 0; i < lay.n; i++) {
        const sz = lay.s[0] + r() * (lay.s[1] - lay.s[0]);
        const col = r() < 0.7 ? C.accent : C.text;
        const d = el('div', { position: 'absolute', left: '0px', top: '0px', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: col, filter: lay.blur ? `blur(${lay.blur}px)` : 'none', boxShadow: lay.glow ? `0 0 ${lay.glow}px ${col}` : 'none' }, L);
        ps.push({ d, x: r() * LW, y0: r() * LH, sp: lay.sp, o: lay.o[0] + r() * (lay.o[1] - lay.o[0]), ph: r() * TAU });
      }
      upd = (t) => ps.forEach(({ d, x, y0, sp, o, ph }) => {
        const y = mod(y0 - (t / D) * LH * sp, LH);
        d.style.transform = `translate(${x}px, ${y}px)`;
        d.style.opacity = (o * (0.7 + 0.3 * Math.sin(TAU * (t / D) * 2 + ph))).toFixed(3);
      });
    } else if (k === 'light-sweep') {
      const band = el('div', { position: 'absolute', top: '-30%', left: '0', width: '420px', height: '160%', background: `linear-gradient(90deg, rgba(255,255,255,0), ${C.accent}55, rgba(255,255,255,0))`, transform: 'rotate(14deg)' }, L);
      el('div', { position: 'absolute', inset: '0', background: `radial-gradient(ellipse 90% 60% at 50% 30%, ${C.bg1}, ${C.bg0} 80%)` }, L);
      upd = (t) => { band.style.left = (-W * 0.8 + (t / D) * (W * 2.2)) + 'px'; };
    } else if (k === 'noise-field') {
      // Stronger grain with two tinted washes that drift on whole cycles.
      const n = el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle at 30% 40%, ${C.accent}1a, transparent 55%), radial-gradient(circle at 72% 68%, ${C.accent2}1a, transparent 55%)` }, L);
      const gr = el('div', { position: 'absolute', inset: '0', backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3 -1.2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")", backgroundSize: '256px 256px', opacity: 0.4 }, L);
      upd = (t) => { n.style.transform = `translate(${Math.cos(TAU * t / D) * 60}px, ${Math.sin(TAU * t / D) * 60}px)`; gr.style.backgroundPosition = `${Math.floor((t * 30) % 4) * 17}px ${Math.floor((t * 30) % 7) * 11}px`; };
    } else if (k === 'orbit-dots') {
      const cx = W / 2, cy = H / 2, orbits = [];
      for (let i = 0; i < 5; i++) {
        const rad = 180 + i * 120; const cnt = 6 + i * 3;
        for (let j = 0; j < cnt; j++) orbits.push({ d: el('div', { position: 'absolute', width: '10px', height: '10px', marginLeft: '-5px', marginTop: '-5px', borderRadius: '50%', background: j % 3 ? C.accent : C.accent2 }, L), rad, dir: i % 2 ? 1 : -1, a0: (j / cnt) * TAU });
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

    // ---- batch 2 kinds ----
    } else if (k === 'radar-sweep') {
      // A conic beam turns once per clip; blips light up as the beam passes them and fade after.
      const R = 1300;
      const beam = el('div', { position: 'absolute', left: (CX - R) + 'px', top: (CY - R) + 'px', width: (2 * R) + 'px', height: (2 * R) + 'px', borderRadius: '50%', background: `conic-gradient(from 0deg, ${C.accent}00 0deg, ${C.accent}00 255deg, ${C.accent}55 340deg, ${C.accent}cc 359deg, ${C.accent}00 360deg)` }, L);
      svgHost(Array.from({ length: 6 }, (_, i) => `<circle cx="${CX}" cy="${CY}" r="${200 + i * 200}" fill="none" stroke="${C.accent}" stroke-opacity="0.22" stroke-width="2"/>`).join('') +
        `<line x1="${CX}" y1="0" x2="${CX}" y2="${LH}" stroke="${C.accent}" stroke-opacity="0.16" stroke-width="1.5"/><line x1="0" y1="${CY}" x2="${LW}" y2="${CY}" stroke="${C.accent}" stroke-opacity="0.16" stroke-width="1.5"/>`);
      el('div', { position: 'absolute', inset: '0', background: `radial-gradient(circle 1000px at 50% 50%, ${C.bg1} 0%, rgba(0,0,0,0) 80%)` }, L);
      const blips = [];
      for (let i = 0; i < 9; i++) {
        const th = r() * TAU, rad = 250 + r() * 900;
        blips.push({ th, bx: CX + Math.sin(th) * rad, by: CY - Math.cos(th) * rad, d: el('div', { position: 'absolute', left: '0', top: '0', width: '12px', height: '12px', marginLeft: '-6px', marginTop: '-6px', borderRadius: '50%', background: C.accent, boxShadow: `0 0 18px ${C.accent}` }, L) });
      }
      upd = (t) => {
        const phi = TAU * t / D;
        beam.style.transform = `rotate(${(t / D) * 360}deg)`;
        blips.forEach(b => {
          const dd = mod(phi - b.th, TAU);
          const lit = Math.max(0, 1 - dd / 1.1);
          b.d.style.transform = `translate(${b.bx}px, ${b.by}px)`;
          b.d.style.opacity = (0.12 + 0.88 * lit * lit).toFixed(3);
        });
      };
    } else if (k === 'hex-grid') {
      // Hexagon lattice with a ripple that leaves the centre and loops every clip.
      const s = 46, cols = Math.ceil(LW / (1.5 * s)) + 2, rows = Math.ceil(LH / (Math.sqrt(3) * s)) + 2;
      const cells = [];
      let inner = '';
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const cx = i * 1.5 * s, cy = j * Math.sqrt(3) * s + (i % 2 ? Math.sqrt(3) / 2 * s : 0);
        const pts = [0, 1, 2, 3, 4, 5].map(q => { const a = q * Math.PI / 3; return (cx + s * Math.cos(a)).toFixed(1) + ',' + (cy + s * Math.sin(a)).toFixed(1); }).join(' ');
        cells.push({ cx, cy });
        inner += `<polygon points="${pts}" fill="${C.accent}" fill-opacity="0" stroke="${C.accent}" stroke-opacity="0.18" stroke-width="1.5"/>`;
      }
      const host = svgHost(inner);
      const polys = host.querySelectorAll('polygon');
      upd = (t) => {
        const ph = TAU * t / D;
        polys.forEach((pg, i) => {
          const c = cells[i];
          const dist = Math.hypot(c.cx - CX, c.cy - CY);
          const pulse = Math.max(0, Math.sin(ph - dist / 260));
          pg.setAttribute('fill-opacity', (0.42 * pulse * pulse * pulse).toFixed(3));
          pg.setAttribute('stroke-opacity', (0.12 + 0.3 * pulse * pulse).toFixed(3));
        });
      };
    } else if (k === 'topo-lines') {
      // Wobbling contour rings around the centre, like a height map.
      const N = 16;
      const host = svgHost(Array.from({ length: N }, (_, i) => `<path fill="none" stroke="${C.accent}" stroke-width="${i % 4 === 0 ? 2.6 : 1.5}" stroke-opacity="${(0.2 + 0.5 * (1 - i / N)).toFixed(2)}"/>`).join(''));
      const paths = host.querySelectorAll('path');
      upd = (t) => {
        const ph = TAU * t / D;
        paths.forEach((pa, i) => {
          const R = 70 + i * 78, A = 26 + i * 1.5, m = 3 + (i % 3);
          let d = '';
          for (let q = 0; q <= 72; q++) {
            const th = q / 72 * TAU;
            const rr = R + A * Math.sin(m * th + ph * (1 + (i % 2)) + i * 0.45) + 0.5 * A * Math.sin(2 * th - ph);
            d += (q ? 'L' : 'M') + (CX + rr * Math.cos(th)).toFixed(1) + ' ' + (CY + rr * Math.sin(th)).toFixed(1);
          }
          pa.setAttribute('d', d + 'Z');
        });
      };
    } else if (k === 'spotlight-beam') {
      // Two stage spotlights swinging from the top edge, with a floor pool of light.
      const cones = [];
      for (let i = 0; i < 2; i++) cones.push(el('div', { position: 'absolute', left: (CX - LW * 0.45) + 'px', top: '-120px', width: (LW * 0.9) + 'px', height: (LH * 0.95) + 'px', transformOrigin: '50% 0%', background: `linear-gradient(180deg, ${i ? C.accent2 : C.accent}77 0%, ${C.accent}00 80%)`, clipPath: 'polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)', mixBlendMode: 'screen', opacity: 0.6 }, L));
      el('div', { position: 'absolute', left: (CX - 700) + 'px', top: (LH - 420) + 'px', width: '1400px', height: '700px', borderRadius: '50%', background: `radial-gradient(circle, ${C.accent}55 0%, rgba(0,0,0,0) 65%)` }, L);
      el('div', { position: 'absolute', inset: '0', background: `radial-gradient(ellipse 80% 70% at 50% 20%, rgba(0,0,0,0) 0%, ${C.bg0} 90%)` }, L);
      upd = (t) => {
        cones[0].style.transform = `rotate(${Math.sin(TAU * t / D) * 16}deg)`;
        cones[1].style.transform = `rotate(${Math.sin(TAU * t / D + Math.PI) * 16}deg)`;
      };
    } else if (k === 'glow-streaks') {
      // Thin light streaks racing across the frame at two speeds.
      const M = LW + 900, st = [];
      for (let i = 0; i < 26; i++) {
        const len = 300 + r() * 600, hh = 2 + r() * 3;
        const col = r() < 0.7 ? C.accent : C.text;
        const d = el('div', { position: 'absolute', left: '0px', top: '0px', width: len + 'px', height: hh + 'px', borderRadius: hh + 'px', background: `linear-gradient(90deg, rgba(0,0,0,0), ${col}, rgba(0,0,0,0))`, boxShadow: `0 0 ${4 + hh * 2}px ${C.accent}88` }, L);
        st.push({ d, x0: r() * M, y: r() * LH, kk: 1 + Math.floor(r() * 2), o: 0.35 + r() * 0.5 });
      }
      upd = (t) => st.forEach(s => { const x = mod(s.x0 + (t / D) * M * s.kk, M) - 450; s.d.style.transform = `translate(${x}px, ${s.y}px)`; s.d.style.opacity = s.o; });
    } else if (k === 'bokeh-drift') {
      // Out-of-focus light discs drifting on Lissajous paths.
      const bk = [];
      for (let i = 0; i < 20; i++) {
        const sz = 140 + r() * 380, col = i % 3 === 0 ? C.accent2 : C.accent;
        const d = el('div', { position: 'absolute', left: '0', top: '0', width: sz + 'px', height: sz + 'px', borderRadius: '50%', background: `radial-gradient(circle, ${col} 0%, ${col}66 45%, rgba(0,0,0,0) 70%)`, filter: 'blur(14px)' }, L);
        bk.push({ d, sz, cx0: r() * LW, cy0: r() * LH, ax: 60 + r() * 200, ay: 60 + r() * 260, fx: 1 + Math.floor(r() * 2), fy: 1 + Math.floor(r() * 2), ph: r() * TAU, o: 0.22 + r() * 0.28 });
      }
      upd = (t) => bk.forEach(b => {
        const a = TAU * t / D;
        const x = b.cx0 + b.ax * Math.sin(a * b.fx + b.ph) - b.sz / 2;
        const y = b.cy0 + b.ay * Math.cos(a * b.fy + b.ph * 0.7) - b.sz / 2;
        b.d.style.transform = `translate(${x}px, ${y}px)`; b.d.style.opacity = b.o;
      });
    } else if (k === 'ticker-bands') {
      // Striped news-ticker bands sliding in alternating directions. Shifts are whole pattern periods, so they loop.
      const rows = 7, per = 260, tb = [];
      for (let i = 0; i < rows; i++) {
        const y = 180 + i * (LH - 360) / (rows - 1), dir = i % 2 ? 1 : -1, thick = i % 3 === 0;
        const a = thick ? '40' : '26';
        const band = el('div', { position: 'absolute', left: '-800px', top: y + 'px', width: (LW + 1600) + 'px', height: (thick ? 34 : 18) + 'px', background: `repeating-linear-gradient(90deg, ${C.accent}${a} 0px, ${C.accent}${a} 180px, rgba(0,0,0,0) 180px, rgba(0,0,0,0) ${per}px)` }, L);
        tb.push({ band, dir });
      }
      upd = (t) => tb.forEach(({ band, dir }) => { band.style.transform = `translateX(${dir * 3 * per * (t / D)}px)`; });
    } else if (k === 'data-bars') {
      // A soft bar chart that keeps breathing along the bottom of the frame.
      const nb = 22, bw = LW / nb, bars = [];
      for (let g = 1; g <= 6; g++) el('div', { position: 'absolute', left: '0', width: LW + 'px', top: (LH - 200 - g * 170) + 'px', height: '1px', background: `${C.accent}26` }, L);
      for (let i = 0; i < nb; i++) {
        const d = el('div', { position: 'absolute', left: (i * bw + bw * 0.2) + 'px', bottom: '200px', width: (bw * 0.6) + 'px', height: '0px', background: `linear-gradient(180deg, ${C.accent} 0px, ${C.accent}22 100%)`, borderRadius: '4px 4px 0 0', opacity: 0.55 }, L);
        bars.push({ d, base: 0.2 + r() * 0.5, ph: i * 0.5 });
      }
      upd = (t) => bars.forEach(({ d, base, ph }) => { d.style.height = (LH * 0.62 * base * (0.75 + 0.25 * Math.sin(TAU * t / D + ph))).toFixed(1) + 'px'; });
    } else if (k === 'flow-lines') {
      // Long curved strands that flow across the frame like a field.
      const nl = 26;
      const host = svgHost(Array.from({ length: nl }, (_, i) => `<path fill="none" stroke="${C.accent}" stroke-width="1.6" stroke-opacity="${(0.15 + 0.4 * (i % 4 === 0 ? 1 : r())).toFixed(2)}"/>`).join(''));
      const paths = host.querySelectorAll('path');
      upd = (t) => {
        const ph = TAU * t / D;
        paths.forEach((pa, i) => {
          const y0 = -100 + i * (LH + 200) / (nl - 1);
          let d = '';
          for (let x = -200; x <= LW + 200; x += 24) {
            const y = y0 + 70 * Math.sin(x * 0.006 + ph + i * 0.22) + 26 * Math.sin(x * 0.013 - 2 * ph + i * 0.5);
            d += (x === -200 ? 'M' : 'L') + x + ' ' + y.toFixed(1);
          }
          pa.setAttribute('d', d);
        });
      };
    // ---- batch 3 kinds ----
    } else if (k === 'ribbon-waves') {
      // Five translucent ribbons, each a filled sine band, rolling sideways in whole cycles.
      const nr = 5;
      const host = svgHost(Array.from({ length: nr }, (_, i) => `<path fill="${i % 2 ? C.accent2 : C.accent}" fill-opacity="${(0.10 + 0.05 * i).toFixed(2)}" stroke="${C.accent}" stroke-opacity="0.35" stroke-width="1.5"/>`).join(''));
      const paths = host.querySelectorAll('path');
      upd = (t) => {
        const ph = TAU * t / D;
        paths.forEach((pa, i) => {
          const base = 260 + i * (LH - 520) / (nr - 1), amp = 110 + i * 16, m = 2 + (i % 2), half = 160 + i * 18;
          let top = '', bot = '';
          for (let x = -200; x <= LW + 200; x += 20) {
            const y1 = base + amp * Math.sin(m * x * TAU / LW + ph * (i % 2 ? -1 : 1) + i * 0.7);
            top += (x === -200 ? 'M' : 'L') + x + ' ' + y1.toFixed(1);
          }
          for (let x = LW + 200; x >= -200; x -= 20) {
            const y2 = base + half + amp * 0.6 * Math.sin(m * x * TAU / LW + ph * (i % 2 ? -1 : 1) + i * 0.7 + 0.9);
            bot += 'L' + x + ' ' + y2.toFixed(1);
          }
          pa.setAttribute('d', top + bot + 'Z');
        });
      };
    } else if (k === 'square-grid-pulse') {
      // A grid of squares that swell in a ring wave from the centre and settle back.
      const cs = 90, gx = Math.ceil(LW / cs) + 1, gy = Math.ceil(LH / cs) + 1, sq = [];
      for (let i = 0; i < gx; i++) for (let j = 0; j < gy; j++) {
        const x = i * cs, y = j * cs;
        const d = el('div', { position: 'absolute', left: x + 'px', top: y + 'px', width: cs + 'px', height: cs + 'px', boxSizing: 'border-box', border: `1px solid ${C.accent}33` }, L);
        const core = el('div', { position: 'absolute', left: '50%', top: '50%', width: '20px', height: '20px', marginLeft: '-10px', marginTop: '-10px', background: C.accent, borderRadius: '3px' }, d);
        sq.push({ core, dist: Math.hypot(x + cs / 2 - CX, y + cs / 2 - CY) });
      }
      upd = (t) => {
        const ph = TAU * t / D;
        sq.forEach(({ core, dist }) => {
          const w = Math.max(0, Math.sin(ph - dist / 220));
          const sc = 0.25 + 1.6 * w * w;
          core.style.transform = `scale(${sc.toFixed(3)}) rotate(${(w * 45).toFixed(1)}deg)`;
          core.style.opacity = (0.15 + 0.7 * w * w).toFixed(3);
        });
      };
    } else if (k === 'scatter-squares') {
      // Rotating outline squares at mixed sizes; each spins a whole number of turns per clip so it loops.
      const sqs = [];
      for (let i = 0; i < 46; i++) {
        const sz = 30 + r() * 140, turns = (1 + Math.floor(r() * 3)) * (r() < 0.5 ? 1 : -1);
        const d = el('div', { position: 'absolute', left: '0', top: '0', width: sz + 'px', height: sz + 'px', marginLeft: (-sz / 2) + 'px', marginTop: (-sz / 2) + 'px', border: `${r() < 0.5 ? 2 : 1}px solid ${i % 4 === 0 ? C.accent2 : C.accent}`, opacity: (0.2 + r() * 0.45).toFixed(2), boxSizing: 'border-box' }, L);
        sqs.push({ d, x0: r() * LW, y0: r() * LH, turns, ax: 20 + r() * 60, ay: 20 + r() * 60, fx: 1 + Math.floor(r() * 2), fy: 1 + Math.floor(r() * 2), ph: r() * TAU });
      }
      upd = (t) => sqs.forEach(s => {
        const a = TAU * t / D;
        const x = s.x0 + s.ax * Math.sin(a * s.fx + s.ph), y = s.y0 + s.ay * Math.cos(a * s.fy + s.ph);
        s.d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(s.turns * 360 * t / D).toFixed(2)}deg)`;
      });
    } else if (k === 'chevron-flow') {
      // Rows of chevrons march upward two rows per clip (rows alternate offset, so two rows keep the loop seamless).
      const rowsN = 12, step = LH / rowsN, cols = 7, cw = LW / cols;
      const chev = (x, y) => `<polyline points="${x - 34},${y + 18} ${x},${y - 14} ${x + 34},${y + 18}" fill="none" stroke="${C.accent}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
      let inner = '';
      for (let rI = -1; rI <= rowsN + 2; rI++) for (let c = 0; c < cols; c++) inner += chev(c * cw + cw / 2 + (rI % 2 ? cw / 2 : 0), rI * step);
      const host = svgHost(inner);
      const g = host.querySelector('svg');
      upd = (t) => { const off = -(t / D) * 2 * step; g.style.transform = `translateY(${off.toFixed(2)}px)`; g.querySelectorAll('polyline').forEach((pl, i) => { pl.setAttribute('stroke-opacity', (0.25 + 0.5 * ((i % 7) / 6)).toFixed(2)); }); };
    } else {
      throw new Error('unknown background kind ' + k);
    }
    el('div', { position: 'absolute', inset: '0', background: 'radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none' }, root);
    return (t) => upd(t);
  },
};
