// Number counter: a figure counts up with easing, a unit label slides in, and a share bar fills.
import { P, V, el } from '../../engine/runtime.js';
export default {
  id: 'number-counter', duration: 4, alpha: true,
  defaults: { value: 4280, prefix: '', suffix: '', label: 'homes without power', share: 0.62, seed: 5 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const box = el('div', { position: 'absolute', left: '80px', top: '820px', width: '920px', fontFamily: F.display, color: C.text }, root);
    const num = el('div', { font: `800 230px/1 ${F.display}`, letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums', color: C.text }, box);
    const lab = el('div', { font: `700 48px ${F.condensed}`, letterSpacing: '.08em', textTransform: 'uppercase', color: C.accent, marginTop: '18px', opacity: 0 }, box, p.label);
    const track = el('div', { marginTop: '34px', height: '14px', borderRadius: '7px', background: C.lineSoft, overflow: 'hidden', opacity: 0 }, box);
    const fill = el('div', { width: '100%', height: '100%', background: C.accent, transformOrigin: '0 50%', transform: 'scaleX(0)' }, track);
    const fmt = (n) => Math.round(n).toLocaleString('en-US');
    return (t) => {
      const c = P(t, 0.2, 2.2, 'outQuint');
      num.textContent = p.prefix + fmt(p.value * c) + p.suffix;
      lab.style.opacity = P(t, 0.5, 0.5); lab.style.transform = `translate3d(${(1 - P(t, 0.5, 0.7, 'outExpo')) * -40}px,0,0)`;
      track.style.opacity = P(t, 0.8, 0.4);
      fill.style.transform = `scaleX(${V(t, 0.8, 1.6, 0, p.share, 'outCubic')})`;
    };
  },
};
