// Full card: animated background, header, kicker, headline that rises by line, body, source and disclaimer.
import { P, V, split, el } from '../../engine/runtime.js';
export default {
  id: 'headline-card', duration: 6, alpha: false,
  defaults: { date: '23 DECEMBER 2026 • EXPLAINED', kicker: 'EXPLAINED', headline: 'Why water levels keep rising after the storm', body: 'Rain fell faster than the drains could clear it. Officials now track three numbers every hour.', domain: 'example.gov', seed: 2, disclaimer: 'Information only. Check the source before you share.' },
  build(ctx) {
    const { C, F, W, root, P: p, kit, S } = ctx;
    const bg = kit.background(ctx, { glow: 0.2 });
    const hd = kit.header(ctx, root, { right: p.date, s: 0.1 });
    const kick = el('div', { position: 'absolute', left: '80px', top: '420px', font: `700 34px ${F.condensed}`, letterSpacing: '.22em', color: C.accent, textTransform: 'uppercase' }, root, p.kicker);
    const head = el('div', { position: 'absolute', left: '80px', top: '480px', width: (W - 160) + 'px', font: `800 124px/1.02 ${F.display}`, letterSpacing: '-.03em', color: C.text }, root);
    const words = split(head, p.headline, 'word');
    const body = el('div', { position: 'absolute', left: '80px', top: '1000px', width: (W - 200) + 'px', font: `500 46px/1.35 ${F.display}`, color: C.muted }, root, p.body);
    const src = kit.sourceBox(ctx, root, { s: 2.6, y: 1360, domain: p.domain });
    const prog = kit.progress(ctx, root, { n: 4, y: 1640, s: 0.8, step: 0.6 });
    const disc = el('div', { position: 'absolute', left: '80px', top: '1700px', width: (W - 160) + 'px', font: `500 26px ${F.mono}`, color: C.muted, opacity: 0 }, root, p.disclaimer);
    const sw = kit.sweep(ctx, root, 1.2, 1.4);
    return (t) => {
      bg(t); hd(t); sw(t); prog(t);
      kick.style.opacity = P(t, 0.4, 0.5); kick.style.transform = `translate3d(0,${(1 - P(t, 0.4, 0.6)) * 20}px,0)`;
      words.forEach((w, i) => { const s = 0.7 + i * 0.07; const a = P(t, s, 0.7, 'outBack'); w.style.opacity = P(t, s, 0.3); w.style.transform = `translate3d(0,${(1 - a) * 60}px,0)`; });
      body.style.opacity = P(t, 2.2, 0.8); body.style.transform = `translate3d(0,${(1 - P(t, 2.2, 0.9)) * 24}px,0)`;
      disc.style.opacity = P(t, 3.6, 0.8) * 0.9;
      src(t);
    };
  },
};
