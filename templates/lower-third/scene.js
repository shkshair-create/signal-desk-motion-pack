// Lower third: a panel wipes in, the kicker drops, headline words rise in turn, then it wipes out.
import { P, V, split, el } from '../../engine/runtime.js';
export default {
  id: 'lower-third', duration: 5, alpha: true,
  defaults: { kicker: 'BREAKING', headline: 'Dam levels rise after the storm', sub: 'Water authority says the gates are now open', seed: 1 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const box = el('div', { position: 'absolute', left: '80px', top: '1160px', width: '920px', height: '300px', fontFamily: F.display, color: C.text }, root);
    const panel = el('div', { position: 'absolute', inset: '0', background: C.bg0, opacity: 0.92, transformOrigin: '0 50%', boxShadow: '0 24px 60px rgba(0,0,0,.35)' }, box);
    const stripe = el('div', { position: 'absolute', left: '0', top: '0', width: '12px', height: '100%', background: C.accent, transformOrigin: '50% 0' }, box);
    const kicker = el('div', { position: 'absolute', left: '48px', top: '26px', font: `700 30px ${F.condensed}`, letterSpacing: '.2em', color: C.accent, textTransform: 'uppercase' }, box, p.kicker);
    const head = el('div', { position: 'absolute', left: '48px', top: '70px', width: '840px', font: `800 66px/1.08 ${F.display}`, letterSpacing: '-.01em' }, box);
    const words = split(head, p.headline, 'word');
    const sub = el('div', { position: 'absolute', left: '48px', top: '236px', font: `600 32px ${F.condensed}`, color: C.muted }, box, p.sub);
    const ENTER = 0.15, EXIT = 4.1;
    return (t) => {
      const w = P(t, ENTER, 0.6, 'outExpo');
      const ex = P(t, EXIT, 0.6, 'inOutCubic');
      panel.style.transform = `scaleX(${w * (1 - ex)})`;
      stripe.style.transform = `scaleY(${P(t, ENTER + 0.1, 0.45, 'outExpo') * (1 - ex)})`;
      kicker.style.opacity = P(t, 0.45, 0.4) * (1 - ex);
      kicker.style.transform = `translate3d(0,${(1 - P(t, 0.45, 0.5, 'outCubic')) * -14}px,0)`;
      words.forEach((el2, i) => {
        const s = 0.6 + i * 0.09; const a = P(t, s, 0.6, 'outBack');
        el2.style.opacity = P(t, s, 0.3) * (1 - ex);
        el2.style.transform = `translate3d(0,${(1 - a) * 46}px,0)`;
      });
      sub.style.opacity = P(t, 1.3, 0.5) * (1 - ex);
      sub.style.transform = `translate3d(${(1 - ex) * 0}px,0,0)`;
    };
  },
};
