// Ticker: a lower strip with a LIVE tag and headlines that scroll in a seamless loop.
import { el } from '../../engine/runtime.js';
export default {
  id: 'ticker', duration: 6, alpha: true,
  defaults: { tag: 'LIVE', items: ['Water levels rising in the north', 'Rule notice published', 'Second update due Friday', 'Check the official source before sharing'], seed: 11 },
  build(ctx) {
    const { C, F, W, root, P: p } = ctx;
    const strip = el('div', { position: 'absolute', left: '0', top: '1450px', width: W + 'px', height: '96px', background: C.bg0, overflow: 'hidden', opacity: 0.95 }, root);
    const tag = el('div', { position: 'absolute', left: '0', top: '0', height: '96px', padding: '0 34px', background: C.danger, color: '#fff', font: `800 40px/96px ${F.condensed}`, letterSpacing: '.12em', zIndex: 2 }, strip, p.tag);
    const track = el('div', { position: 'absolute', left: '0', top: '0', height: '96px', whiteSpace: 'nowrap', font: `700 44px/96px ${F.condensed}`, color: C.text, paddingLeft: '200px' }, strip);
    const sep = `   ◆   `;
    const one = p.items.join(sep) + sep;
    track.textContent = one + one;
    const unit = (track.scrollWidth - 200) / 2;
    const dur = ctx.duration;
    return (t) => {
      const x = -(unit * (t / dur));
      track.style.transform = `translate3d(${x}px,0,0)`;
    };
  },
};
