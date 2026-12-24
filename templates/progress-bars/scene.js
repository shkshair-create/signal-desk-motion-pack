// Progress bars: a title line, then labelled bars that fill to their values while the percentages count up.
import { P, V, el, esc } from '../../engine/runtime.js';
export default {
  id: 'progress-bars', duration: 5, alpha: true,
  defaults: { title: 'WHAT WE KNOW SO FAR', rows: [{ label: 'Confirmed by officials', value: 82 }, { label: 'Reported by witnesses', value: 45 }, { label: 'Still unverified', value: 18 }], seed: 10 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const box = el('div', { position: 'absolute', left: '80px', top: '880px', width: '920px', fontFamily: F.display, color: C.text }, root);
    el('div', { font: `700 34px ${F.condensed}`, letterSpacing: '.18em', color: C.accent, marginBottom: '40px' }, box, esc(p.title));
    const rows = p.rows.map((r, i) => {
      const row = el('div', { marginBottom: '46px' }, box);
      const top = el('div', { display: 'flex', justifyContent: 'space-between', font: `700 40px ${F.condensed}`, letterSpacing: '.02em' }, row);
      el('div', null, top, esc(r.label));
      const pct = el('div', { fontVariantNumeric: 'tabular-nums', color: C.accent }, top, '0%');
      const track = el('div', { marginTop: '16px', height: '22px', borderRadius: '11px', background: C.lineSoft, overflow: 'hidden' }, row);
      const fill = el('div', { width: '100%', height: '100%', background: i === 0 ? C.accent : (i === 1 ? C.accent2 : C.warn), transformOrigin: '0 50%', transform: 'scaleX(0)', borderRadius: '11px' }, track);
      return { r, pct, fill, row, s: 0.4 + i * 0.25 };
    });
    const head = box.firstChild;
    return (t) => {
      head.style.opacity = P(t, 0.1, 0.5);
      rows.forEach(({ r, pct, fill, row, s }) => {
        const k = P(t, s, 1.6, 'outCubic');
        fill.style.transform = `scaleX(${(r.value / 100) * k})`;
        pct.textContent = Math.round(r.value * k) + '%';
        row.style.opacity = P(t, s - 0.2, 0.4);
        row.style.transform = `translate3d(${(1 - P(t, s - 0.2, 0.6, 'outExpo')) * -40}px,0,0)`;
      });
      box.style.opacity = 1 - P(t, 4.5, 0.4);
    };
  },
};
