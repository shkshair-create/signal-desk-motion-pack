// Quote card: a large quote mark draws itself, the quote rises word by word, and the attribution fades in.
import { P, split, el } from '../../engine/runtime.js';
export default {
  id: 'quote-card', duration: 6, alpha: false,
  defaults: { quote: 'We will publish every figure we check, and mark every one we cannot yet confirm.', attribution: 'Editorial standard, Signal Desk', seed: 8 },
  build(ctx) {
    const { C, F, W, root, P: p, kit } = ctx;
    const bg = kit.background(ctx, { glow: 0.22, rings: false });
    const hd = kit.header(ctx, root, { right: 'QUOTE', s: 0.1 });
    const svg = el('div', { position: 'absolute', left: '80px', top: '420px', width: '200px', height: '160px' }, root);
    svg.innerHTML = `<svg width="200" height="160" viewBox="0 0 200 160"><path d="M10 150 L10 90 Q10 20 80 10" fill="none" stroke="${C.accent}" stroke-width="14" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" class="qa"/><path d="M110 150 L110 90 Q110 20 180 10" fill="none" stroke="${C.accent}" stroke-width="14" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" class="qb"/></svg>`;
    const qa = svg.querySelector('.qa'), qb = svg.querySelector('.qb');
    const txt = el('div', { position: 'absolute', left: '80px', top: '660px', width: (W - 160) + 'px', font: `800 96px/1.12 ${F.display}`, letterSpacing: '-.02em', color: C.text }, root);
    const words = split(txt, p.quote, 'word');
    const att = el('div', { position: 'absolute', left: '80px', top: '1280px', font: `700 36px ${F.mono}`, color: C.accent, letterSpacing: '.06em', textTransform: 'uppercase' }, root, p.attribution);
    const sw = kit.sweep(ctx, root, 2.4, 1.2);
    return (t) => {
      bg(t); hd(t); sw(t);
      qa.style.strokeDashoffset = 100 * (1 - P(t, 0.1, 0.9, 'inOutCubic'));
      qb.style.strokeDashoffset = 100 * (1 - P(t, 0.3, 0.9, 'inOutCubic'));
      words.forEach((w, i) => { const s = 0.5 + i * 0.09; w.style.opacity = P(t, s, 0.35); w.style.transform = `translate3d(0,${(1 - P(t, s, 0.7, 'outBack')) * 40}px,0)`; });
      att.style.opacity = P(t, 3.2, 0.8);
      att.style.transform = `translate3d(${(1 - P(t, 3.2, 0.9)) * -40}px,0,0)`;
    };
  },
};
