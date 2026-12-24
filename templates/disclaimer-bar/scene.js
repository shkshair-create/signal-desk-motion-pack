// Disclaimer bar: a thin full-width strip wipes in from the left, the tag pops, the note fades, then it wipes out.
import { P, el, esc } from '../../engine/runtime.js';
export default {
  id: 'disclaimer-bar', duration: 6, alpha: true,
  defaults: { tag: 'DEVELOPING', text: 'Facts may change as more information is confirmed.', seed: 9 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const bar = el('div', { position: 'absolute', left: '0', top: '1790px', width: '1080px', height: '96px', background: C.bg0, borderTop: `3px solid ${C.warn}`, boxSizing: 'border-box', transformOrigin: '0 50%', display: 'flex', alignItems: 'center', gap: '26px', padding: '0 60px' }, root);
    const tag = el('div', { flex: '0 0 auto', padding: '8px 16px', background: C.warn, color: C.ink, font: `800 26px ${F.condensed}`, letterSpacing: '.16em' }, bar, esc(p.tag));
    const txt = el('div', { font: `600 34px ${F.condensed}`, color: C.text, letterSpacing: '.01em', whiteSpace: 'nowrap' }, bar, esc(p.text));
    const ENTER = 0.1, EXIT = 5.2;
    return (t) => {
      const w = P(t, ENTER, 0.6, 'outExpo'); const ex = P(t, EXIT, 0.6, 'inOutCubic');
      bar.style.transform = `scaleX(${w * (1 - ex)})`;
      tag.style.transform = `scale(${P(t, 0.45, 0.4, 'overshoot')})`;
      txt.style.opacity = P(t, 0.6, 0.5) * (1 - ex);
      txt.style.transform = `translate3d(${(1 - P(t, 0.6, 0.7, 'outExpo')) * 40}px,0,0)`;
    };
  },
};
