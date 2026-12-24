// Fact check card: a claim is set in quotes, then a verdict stamp slams in at a slight tilt.
import { P, el, esc } from '../../engine/runtime.js';
export default {
  id: 'fact-check-card', duration: 5, alpha: true,
  defaults: { kicker: 'FACT CHECK', claim: 'The new bridge opens to traffic next month', verdict: 'PARTLY TRUE', tone: 'warn', seed: 11 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const tone = C[p.tone] || C.warn;
    const card = el('div', { position: 'absolute', left: '80px', top: '720px', width: '920px', boxSizing: 'border-box', padding: '48px 52px 150px', background: C.card, border: `2px solid ${C.lineSoft}`, borderRadius: '22px', fontFamily: F.display, color: C.text, boxShadow: '0 24px 60px rgba(0,0,0,.4)' }, root);
    const kick = el('div', { font: `700 30px ${F.condensed}`, letterSpacing: '.2em', color: C.accent }, card, esc(p.kicker));
    const claim = el('div', { font: `700 60px/1.14 ${F.display}`, marginTop: '22px', letterSpacing: '-.01em' }, card, '&ldquo;' + esc(p.claim) + '&rdquo;');
    const stamp = el('div', { position: 'absolute', right: '44px', bottom: '40px', padding: '14px 26px', border: `6px solid ${tone}`, borderRadius: '14px', color: tone, font: `800 48px ${F.condensed}`, letterSpacing: '.08em', transform: 'rotate(-8deg) scale(2.2)', opacity: 0, background: 'rgba(0,0,0,.25)' }, card, esc(p.verdict));
    const rule = el('div', { position: 'absolute', left: '0', bottom: '0', width: '100%', height: '8px', background: tone, transformOrigin: '0 50%', transform: 'scaleX(0)', borderRadius: '0 0 22px 22px' }, card);
    return (t) => {
      card.style.opacity = P(t, 0.1, 0.4);
      card.style.transform = `translate3d(0,${(1 - P(t, 0.1, 0.7, 'outExpo')) * 50}px,0)`;
      claim.style.opacity = P(t, 0.5, 0.6);
      rule.style.transform = `scaleX(${P(t, 0.4, 0.9, 'outExpo')})`;
      const k = P(t, 1.4, 0.35, 'overshoot');
      stamp.style.opacity = P(t, 1.4, 0.15);
      stamp.style.transform = `rotate(-8deg) scale(${(2.2 - 1.2 * k).toFixed(4)})`;
      const out = P(t, 4.5, 0.4);
      card.style.opacity = (P(t, 0.1, 0.4) * (1 - out)).toFixed(3);
    };
  },
};
