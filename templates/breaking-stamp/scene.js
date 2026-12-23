// Breaking stamp: a slam-in label with a shock ring, a short jitter, then a clean exit.
import { P, el, rng } from '../../engine/runtime.js';
export default {
  id: 'breaking-stamp', duration: 3, alpha: true,
  defaults: { word: 'BREAKING', colorKey: 'danger', seed: 3 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const col = C[p.colorKey] || C.danger;
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: ctx.W + 'px', height: ctx.H + 'px' }, root);
    const ring = el('div', { position: 'absolute', left: '540px', top: '780px', width: '260px', height: '260px', marginLeft: '-130px', marginTop: '-130px', borderRadius: '50%', border: `8px solid ${col}`, boxSizing: 'border-box' }, wrap);
    const box = el('div', { position: 'absolute', left: '540px', top: '790px', transform: 'translate(-50%,-50%) rotate(-6deg)', padding: '26px 54px 22px', border: `12px solid ${col}`, borderRadius: '18px', background: 'rgba(0,0,0,0)', boxSizing: 'border-box', whiteSpace: 'nowrap' }, wrap);
    const txt = el('div', { font: `400 176px/1 ${F.poster}`, color: col, letterSpacing: '.02em' }, box, p.word);
    const r = rng(p.seed);
    return (t) => {
      const a = P(t, 0, 0.55, 'overshoot');
      const sc = 2.4 - 1.4 * a;
      const jit = t > 0.5 && t < 0.9 ? (r() - 0.5) * 14 * (1 - (t - 0.5) / 0.4) : 0;
      box.style.opacity = P(t, 0, 0.12) * (1 - P(t, 2.45, 0.4, 'inCubic'));
      box.style.transform = `translate(-50%,-50%) translate(${jit}px,${jit * 0.4}px) rotate(-6deg) scale(${sc})`;
      const rr = P(t, 0.05, 0.9, 'outQuart');
      ring.style.transform = `scale(${0.6 + rr * 3.2})`;
      ring.style.opacity = (1 - rr) * (1 - P(t, 2.45, 0.4, 'inCubic'));
      txt.style.letterSpacing = `${0.02 + 0.02 * P(t, 0, 0.6)}em`;
    };
  },
};
