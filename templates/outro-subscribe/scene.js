// Outro subscribe: a pill button rises with a back-ease, the bell swings and dies down, the call to action fades in.
import { P, el, esc } from '../../engine/runtime.js';
export default {
  id: 'outro-subscribe', duration: 5, alpha: true,
  defaults: { cta: 'Subscribe for verified updates', handle: '@signal.desk', seed: 8 },
  build(ctx) {
    const { C, F, root, P: p } = ctx;
    const wrap = el('div', { position: 'absolute', left: '0', top: '1240px', width: '1080px', height: '480px', fontFamily: F.display, color: C.text, display: 'flex', flexDirection: 'column', alignItems: 'center' }, root);
    const pill = el('div', { display: 'flex', alignItems: 'center', gap: '22px', padding: '24px 58px', borderRadius: '999px', background: C.accent, color: C.ink, font: `800 46px ${F.display}`, boxShadow: '0 18px 40px rgba(0,0,0,.35)' }, wrap);
    const bell = el('div', { width: '54px', height: '54px', transformOrigin: '50% 10%', color: C.ink }, pill, `<svg viewBox="0 0 24 24" width="54" height="54"><path d="M12 22a2.2 2.2 0 0 0 2.2-2.2h-4.4A2.2 2.2 0 0 0 12 22zm7-6V11a7 7 0 0 0-5-6.7V3a2 2 0 0 0-4 0v1.3A7 7 0 0 0 5 11v5l-2 2v1h18v-1z" fill="currentColor"/></svg>`);
    el('div', null, pill, 'Subscribe');
    const cta = el('div', { font: `800 80px/1.06 ${F.display}`, textAlign: 'center', marginTop: '52px', letterSpacing: '-.01em', maxWidth: '900px' }, wrap, esc(p.cta));
    const handle = el('div', { font: `700 36px ${F.mono}`, color: C.accent, marginTop: '28px', letterSpacing: '.06em' }, wrap, esc(p.handle));
    return (t) => {
      const a = P(t, 0.1, 0.8, 'outBack');
      pill.style.transform = `translate3d(0,${(1 - a) * 160}px,0) scale(${0.9 + 0.1 * a})`;
      pill.style.opacity = P(t, 0.1, 0.3);
      const sw = t > 0.9 ? Math.sin((t - 0.9) * 16) * Math.exp(-(t - 0.9) * 1.4) * 22 : 0;
      bell.style.transform = `rotate(${sw.toFixed(2)}deg)`;
      cta.style.opacity = P(t, 0.5, 0.5); cta.style.transform = `translate3d(0,${(1 - P(t, 0.5, 0.7, 'outExpo')) * 30}px,0)`;
      handle.style.opacity = P(t, 1.0, 0.5);
      wrap.style.opacity = 1 - P(t, 4.4, 0.5);
    };
  },
};
