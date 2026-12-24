// Chapter title: a big chapter number counts up, a bar draws under it, then the title line rises in.
import { P, V, el, esc } from '../../engine/runtime.js';
export default {
  id: 'chapter-title', duration: 4, alpha: true,
  defaults: { number: '02', label: 'CHAPTER', title: 'What the data shows', seed: 13 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const wrap = el('div', { position: 'absolute', left: '80px', top: '840px', width: '920px', fontFamily: F.display, color: C.text }, root);
    const label = el('div', { font: `700 32px ${F.condensed}`, letterSpacing: '.3em', color: C.accent, opacity: 0 }, wrap, esc(p.label));
    const num = el('div', { font: `900 300px/0.9 ${F.poster || F.display}`, color: C.text, marginTop: '14px', fontVariantNumeric: 'tabular-nums' }, wrap, '00');
    const bar = el('div', { width: '920px', height: '10px', background: C.accent, marginTop: '26px', transformOrigin: '0 50%', transform: 'scaleX(0)' }, wrap);
    const title = el('div', { font: `800 84px/1.05 ${F.display}`, marginTop: '34px', letterSpacing: '-.01em', opacity: 0 }, wrap, esc(p.title));
    const target = parseInt(p.number, 10) || 0;
    const pad = String(p.number).length;
    return (t) => {
      label.style.opacity = P(t, 0.1, 0.5);
      const k = P(t, 0.3, 1.2, 'outQuint');
      num.textContent = String(Math.round(target * k)).padStart(pad, '0');
      bar.style.transform = `scaleX(${P(t, 0.9, 0.7, 'inOutCubic').toFixed(4)})`;
      title.style.opacity = P(t, 1.4, 0.5);
      title.style.transform = `translate3d(0,${((1 - P(t, 1.4, 0.8, 'outExpo')) * 60).toFixed(1)}px,0)`;
      const out = P(t, 3.5, 0.4, 'inCubic');
      wrap.style.opacity = (1 - out).toFixed(3);
    };
  },
};
