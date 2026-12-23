// Bar chart: bars grow in turn with a springy settle, values count up, and the leader bar glows.
import { P, V, el } from '../../engine/runtime.js';
export default {
  id: 'bar-chart', duration: 6, alpha: false,
  defaults: { title: 'Share of total, by quarter', unit: '%', bars: [
    { label: 'Q1', value: 34 }, { label: 'Q2', value: 48 }, { label: 'Q3', value: 61 }, { label: 'Q4', value: 77 } ], seed: 9 },
  build(ctx) {
    const { C, F, W, H, root, P: p, kit } = ctx;
    const bg = kit.background(ctx, { glow: 0.18 });
    const hd = kit.header(ctx, root, { right: 'CHART', s: 0.1 });
    const title = el('div', { position: 'absolute', left: '80px', top: '420px', font: `800 84px/1.1 ${F.display}`, color: C.text, width: '920px', letterSpacing: '-.02em' }, root, p.title);
    const area = el('div', { position: 'absolute', left: '80px', top: '620px', width: (W - 160) + 'px', height: '900px' }, root);
    el('div', { position: 'absolute', left: '0', top: '880px', width: '100%', height: '2px', background: C.lineSoft }, area);
    const max = Math.max(...p.bars.map(b => b.value));
    const gap = 40, bw = (W - 160 - gap * (p.bars.length - 1)) / p.bars.length;
    const bars = p.bars.map((b, i) => {
      const x = i * (bw + gap);
      const h = (b.value / max) * 740;
      const col = el('div', { position: 'absolute', left: x + 'px', top: (880 - h) + 'px', width: bw + 'px', height: h + 'px', background: i === p.bars.length - 1 ? C.accent : C.accent2, borderRadius: '14px 14px 0 0', transformOrigin: '50% 100%', opacity: 0.95 }, area);
      const val = el('div', { position: 'absolute', left: x + 'px', top: (880 - h - 80) + 'px', width: bw + 'px', textAlign: 'center', font: `800 60px ${F.display}`, color: C.text }, area);
      const lab = el('div', { position: 'absolute', left: x + 'px', top: '900px', width: bw + 'px', textAlign: 'center', font: `700 40px ${F.condensed}`, letterSpacing: '.1em', color: C.muted }, area, b.label);
      return { col, val, h, v: b.value, s: 0.4 + i * 0.35 };
    });
    return (t) => {
      bg(t); hd(t);
      title.style.opacity = P(t, 0.3, 0.6); title.style.transform = `translate3d(0,${(1 - P(t, 0.3, 0.8)) * 30}px,0)`;
      bars.forEach((b, i) => {
        const a = P(t, b.s, 0.9, 'overshoot');
        b.col.style.transform = `scaleY(${Math.max(0, a)})`;
        b.val.style.opacity = P(t, b.s + 0.3, 0.4);
        b.val.textContent = Math.round(b.v * P(t, b.s, 1.0, 'outCubic')) + p.unit;
      });
    };
  },
};
