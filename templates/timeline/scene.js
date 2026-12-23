// Timeline: a line draws left to right, dots pop in order, and the event text rises alternately above and below.
import { P, el } from '../../engine/runtime.js';
export default {
  id: 'timeline', duration: 6, alpha: false,
  defaults: { title: 'How the week unfolded', events: [
    { date: 'MON', text: 'Notice published' }, { date: 'TUE', text: 'Comment period opens' },
    { date: 'WED', text: 'First update issued' }, { date: 'FRI', text: 'Final rule confirmed' } ], seed: 10 },
  build(ctx) {
    const { C, F, W, root, P: p, kit } = ctx;
    const bg = kit.background(ctx, { glow: 0.18 });
    const hd = kit.header(ctx, root, { right: 'TIMELINE', s: 0.1 });
    el('div', { position: 'absolute', left: '80px', top: '420px', font: `800 84px/1.1 ${F.display}`, color: C.text, width: '920px', letterSpacing: '-.02em' }, root, p.title);
    const y = 960, x0 = 230, x1 = W - 230;
    const line = el('div', { position: 'absolute', left: x0 + 'px', top: (y - 3) + 'px', width: (x1 - x0) + 'px', height: '6px', background: C.accent, borderRadius: '3px', transformOrigin: '0 50%' }, root);
    const n = p.events.length, step = (x1 - x0) / (n - 1);
    const items = p.events.map((e, i) => {
      const x = x0 + i * step;
      const dot = el('div', { position: 'absolute', left: (x - 26) + 'px', top: (y - 26) + 'px', width: '52px', height: '52px', borderRadius: '50%', background: C.bg0, border: `6px solid ${C.accent}`, boxSizing: 'border-box' }, root);
      const up = i % 2 === 0;
      const box = el('div', { position: 'absolute', left: (x - 150) + 'px', top: up ? (y - 260) + 'px' : (y + 60) + 'px', width: '300px', textAlign: 'center', fontFamily: F.display, color: C.text }, root);
      el('div', { font: `700 34px ${F.condensed}`, letterSpacing: '.14em', color: C.accent }, box, e.date);
      el('div', { font: `700 40px/1.2 ${F.display}`, marginTop: '10px' }, box, e.text);
      return { dot, box, s: 0.6 + i * 0.8, up };
    });
    return (t) => {
      bg(t); hd(t);
      line.style.transform = `scaleX(${P(t, 0.2, 2.4, 'inOutCubic')})`;
      items.forEach((it) => {
        const a = P(t, it.s, 0.6, 'overshoot');
        it.dot.style.transform = `scale(${Math.max(0, a)})`;
        it.box.style.opacity = P(t, it.s + 0.2, 0.5);
        it.box.style.transform = `translate3d(0,${(1 - P(t, it.s + 0.2, 0.7)) * (it.up ? 30 : -30)}px,0)`;
      });
    };
  },
};
