// End card: a pill call to action pulses, the tagline lands, and the source notice sits underneath.
import { P, split, el } from '../../engine/runtime.js';
export default {
  id: 'end-card', duration: 5, alpha: false,
  defaults: { thanks: 'Thanks for checking the facts with us', cta: 'Subscribe for checked updates', note: 'Every story links to its official source.', seed: 13 },
  build(ctx) {
    const { C, F, W, H, root, P: p, kit } = ctx;
    const bg = kit.background(ctx, { glow: 0.2 });
    const hd = kit.header(ctx, root, { right: 'END', s: 0.1 });
    const th = el('div', { position: 'absolute', left: '80px', top: '620px', width: (W - 160) + 'px', font: `800 108px/1.06 ${F.display}`, letterSpacing: '-.025em', color: C.text }, root);
    const words = split(th, p.thanks, 'word');
    const pill = el('div', { position: 'absolute', left: '80px', top: '1080px', height: '120px', padding: '0 60px', borderRadius: '60px', background: C.accent, color: C.bg0, font: `800 46px/120px ${F.condensed}`, letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }, root, p.cta);
    const note = el('div', { position: 'absolute', left: '80px', top: '1280px', width: (W - 160) + 'px', font: `500 40px/1.35 ${F.display}`, color: C.muted, opacity: 0 }, root, p.note);
    const sw = kit.sweep(ctx, root, 1.6, 1.2);
    return (t) => {
      bg(t); hd(t); sw(t);
      words.forEach((w, i) => { const s = 0.3 + i * 0.07; w.style.opacity = P(t, s, 0.35); w.style.transform = `translate3d(0,${(1 - P(t, s, 0.7, 'outBack')) * 50}px,0)`; });
      const pa = P(t, 1.5, 0.6, 'outBack');
      pill.style.opacity = P(t, 1.5, 0.4);
      pill.style.transform = `scale(${0.9 + 0.1 * pa}) translate3d(0,${(1 - pa) * 40}px,0)`;
      note.style.opacity = P(t, 2.4, 0.7);
    };
  },
};
