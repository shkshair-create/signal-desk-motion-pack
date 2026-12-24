// News ribbon: a top banner slides down, a red-bordered tag flips in, and the headline runs across in a loop-free ticker feel.
import { P, el, esc } from '../../engine/runtime.js';
export default {
  id: 'news-ribbon', duration: 5, alpha: true,
  defaults: { tag: 'LIVE', headline: 'Water authority confirms the gates are now open', seed: 12 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const band = el('div', { position: 'absolute', left: '0', top: '0', width: '1080px', height: '150px', background: C.bg0, borderBottom: `4px solid ${C.danger}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', overflow: 'hidden' }, root);
    const tag = el('div', { flex: '0 0 auto', margin: '0 0 0 44px', padding: '12px 22px', background: C.danger, color: C.text, font: `800 40px ${F.condensed}`, letterSpacing: '.12em', transformOrigin: '50% 50%' }, band, esc(p.tag));
    const clip = el('div', { flex: '1 1 auto', overflow: 'hidden', marginLeft: '28px', marginRight: '40px' }, band);
    const head = el('div', { font: `700 56px ${F.display}`, color: C.text, whiteSpace: 'nowrap', letterSpacing: '-.005em' }, clip, esc(p.headline));
    return (t) => {
      const drop = P(t, 0.1, 0.7, 'outExpo');
      band.style.transform = `translate3d(0,${((drop - 1) * 150).toFixed(1)}px,0)`;
      const flip = P(t, 0.4, 0.5, 'outBack');
      tag.style.transform = `scaleY(${Math.max(0.001, flip).toFixed(4)})`;
      const x = 1080 - (t - 0.8) * 160;
      head.style.transform = `translate3d(${(t < 0.8 ? 0 : Math.max(0, 1)) * 0}px,0,0)`;
      const slide = P(t, 0.8, 1.2, 'outCubic');
      head.style.transform = `translate3d(${((1 - slide) * 260).toFixed(1)}px,0,0)`;
      head.style.opacity = P(t, 0.8, 0.5);
      const out = P(t, 4.5, 0.5, 'inOutCubic');
      band.style.opacity = (1 - out).toFixed(3);
    };
  },
};
