// Map callout: a location pin drops onto the map, a dashed leader line draws down to a place card.
import { P, V, el, esc } from '../../engine/runtime.js';
export default {
  id: 'map-callout', duration: 4.5, alpha: true,
  defaults: { place: 'Harbor District', region: 'Coastal county, north shore', seed: 3 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const pin = el('div', { position: 'absolute', left: '500px', top: '760px', width: '80px', height: '100px', transformOrigin: '50% 100%' }, root,
      `<svg viewBox="0 0 80 100" width="80" height="100"><path d="M40 2C20 2 6 16 6 36c0 26 34 60 34 60s34-34 34-60C74 16 60 2 40 2z" fill="${C.accent}"/><circle cx="40" cy="36" r="13" fill="${C.ink}"/></svg>`);
    const line = el('div', { position: 'absolute', left: '540px', top: '868px', width: '0px', height: '0px', borderLeft: `4px dashed ${C.accent}`, transformOrigin: '0 0' }, root);
    const card = el('div', { position: 'absolute', left: '180px', top: '1000px', width: '720px', boxSizing: 'border-box', padding: '34px 40px', background: C.card, border: `2px solid ${C.lineSoft}`, borderRadius: '18px', fontFamily: F.display, color: C.text, boxShadow: '0 20px 50px rgba(0,0,0,.35)' }, root);
    el('div', { font: `700 26px ${F.condensed}`, letterSpacing: '.18em', color: C.accent }, card, 'LOCATION');
    el('div', { font: `800 58px/1.1 ${F.display}`, marginTop: '10px' }, card, esc(p.place));
    el('div', { font: `600 30px ${F.condensed}`, color: C.muted, marginTop: '8px' }, card, esc(p.region));
    return (t) => {
      const out = P(t, 3.9, 0.5);
      const d = P(t, 0.1, 0.7, 'outBounce');
      pin.style.opacity = (P(t, 0.1, 0.2) * (1 - out)).toFixed(3);
      pin.style.transform = `translate3d(0,${((1 - d) * -360).toFixed(1)}px,0) scale(${(0.9 + 0.1 * d).toFixed(4)})`;
      line.style.height = V(t, 0.8, 0.5, 0, 110, 'outCubic').toFixed(1) + 'px';
      line.style.opacity = ((t < 0.8 ? 0 : 1) * (1 - out)).toFixed(3);
      card.style.opacity = (P(t, 1.1, 0.5) * (1 - out)).toFixed(3);
      card.style.transform = `translate3d(0,${((1 - P(t, 1.1, 0.7, 'outExpo')) * 40).toFixed(1)}px,0)`;
    };
  },
};
