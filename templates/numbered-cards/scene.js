// Numbered explainer cards: "01 / 0N" cards cross-fade, each with a masked title and body text.
import { P, split, el } from '../../engine/runtime.js';
export default {
  id: 'numbered-cards', duration: 12, alpha: false,
  defaults: { date: '23 DECEMBER 2026 • EXPLAINED', seconds: 3, cards: [
    { title: 'What changed this week', body: 'New rules take effect for all registered sites.' },
    { title: 'Who it affects', body: 'Owners of sites over the size limit, starting next month.' },
    { title: 'What to check', body: 'The official notice lists the dates and the contact route.' },
    { title: 'Where to read more', body: 'Use only the source link shown on screen.' } ], seed: 4 },
  build(ctx) {
    const { C, F, W, H, root, P: p, kit } = ctx;
    const n = p.cards.length, S = p.seconds;
    ctx.duration = n * S;
    const bg = kit.background(ctx, { glow: 0.18 });
    const hd = kit.header(ctx, root, { right: p.date, s: 0.1 });
    const prog = kit.progress(ctx, root, { n, y: 1640, s: 0, step: S });
    const cards = p.cards.map((c, i) => {
      const wrap = el('div', { position: 'absolute', left: '80px', top: '420px', width: (W - 160) + 'px', height: '1100px' }, root);
      const num = el('div', { font: `800 230px/1 ${F.display}`, color: C.accent, letterSpacing: '-.04em' }, wrap, `${String(i + 1).padStart(2, '0')}`);
      const of = el('div', { font: `700 40px ${F.mono}`, color: C.muted, marginTop: '14px' }, wrap, `/ ${String(n).padStart(2, '0')}`);
      const title = el('div', { font: `800 110px/1.04 ${F.display}`, color: C.text, marginTop: '50px', letterSpacing: '-.02em' }, wrap);
      const words = split(title, c.title, 'word');
      const body = el('div', { font: `500 50px/1.35 ${F.display}`, color: C.muted, marginTop: '40px', width: '900px' }, wrap, c.body);
      const rule = el('div', { position: 'absolute', left: '0', top: '1000px', width: '100%', height: '2px', background: C.lineSoft, transformOrigin: '0 50%' }, wrap);
      return { wrap, num, of, words, body, rule, s: i * S };
    });
    return (t) => {
      bg(t); hd(t); prog(t);
      cards.forEach((c, i) => {
        const local = t - c.s;
        const vis = local >= -0.2 && local < S + 0.4 ? 1 : 0;
        const out = P(local, S - 0.3, 0.35, 'inCubic');
        const inn = P(local, 0, 0.5, 'outCubic');
        c.wrap.style.opacity = vis * inn * (1 - out);
        c.wrap.style.transform = `translate3d(0,${(1 - inn) * 40 - out * 30}px,0)`;
        c.num.style.transform = `translate3d(${(1 - P(local, 0, 0.8, 'outExpo')) * -120}px,0,0)`;
        c.words.forEach((w, k) => { const s = 0.15 + k * 0.07; w.style.opacity = P(local, s, 0.3); w.style.transform = `translate3d(0,${(1 - P(local, s, 0.7, 'outBack')) * 50}px,0)`; });
        c.body.style.opacity = P(local, 0.7, 0.6);
        c.rule.style.transform = `scaleX(${P(local, 0.5, 0.9, 'outExpo')})`;
      });
    };
  },
};
