// Compare split: a vertical divider draws, two stat blocks count up from zero to their values on each side.
import { P, V, el, esc } from '../../engine/runtime.js';
export default {
  id: 'compare-split', duration: 5, alpha: true,
  defaults: { left: { label: 'Last year', value: 1240 }, right: { label: 'This year', value: 1890 }, unit: 'units sold', seed: 14 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const divider = el('div', { position: 'absolute', left: '539px', top: '900px', width: '4px', height: '440px', background: C.lineSoft, transformOrigin: '50% 0%', transform: 'scaleY(0)' }, root);
    const side = (x, data, color) => {
      const box = el('div', { position: 'absolute', left: x + 'px', top: '900px', width: '440px', fontFamily: F.display, color: C.text, textAlign: 'center' }, root);
      el('div', { font: `700 30px ${F.condensed}`, letterSpacing: '.16em', color: C.muted }, box, esc(data.label).toUpperCase());
      const num = el('div', { font: `900 150px/1 ${F.display}`, color, marginTop: '20px', fontVariantNumeric: 'tabular-nums' }, box, '0');
      el('div', { font: `600 30px ${F.condensed}`, color: C.muted, marginTop: '12px' }, box, esc(p.unit));
      return { box, num, data };
    };
    const L = side(60, p.left, C.muted);
    const R = side(580, p.right, C.accent);
    const fmt = (v) => Math.round(v).toLocaleString('en-US');
    return (t) => {
      divider.style.transform = `scaleY(${P(t, 0.1, 0.8, 'outCubic').toFixed(4)})`;
      [[L, 0.4], [R, 0.7]].forEach(([s, st]) => {
        s.box.style.opacity = P(t, st - 0.2, 0.5).toFixed(3);
        s.num.textContent = fmt(s.data.value * P(t, st, 1.6, 'outQuint'));
      });
      const out = P(t, 4.4, 0.5, 'inOutCubic');
      root.style.setProperty('--out', out);
      divider.style.opacity = (1 - out).toFixed(3);
      L.box.style.opacity = (P(t, 0.2, 0.5) * (1 - out)).toFixed(3);
      R.box.style.opacity = (P(t, 0.5, 0.5) * (1 - out)).toFixed(3);
    };
  },
};
