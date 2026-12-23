// Intro: rings pulse out, the mark draws itself, the brand name lands letter by letter, the tagline draws in.
import { P, split, el } from '../../engine/runtime.js';
export default {
  id: 'intro-logo', duration: 4, alpha: false,
  defaults: { name: 'SIGNAL DESK', tagline: 'VERIFIED UPDATE', seed: 12 },
  build(ctx) {
    const { C, F, W, H, root, P: p, kit } = ctx;
    const bg = kit.background(ctx, { glow: 0.24, ringOpts: { cx: W / 2, cy: H * 0.42, count: 10, step: 110, pulses: 3 } });
    const cy = H * 0.42;
    const mark = el('div', { position: 'absolute', left: (W / 2 - 110) + 'px', top: (cy - 110) + 'px', width: '220px', height: '220px' }, root);
    mark.innerHTML = `<svg width="220" height="220" viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="none" stroke="${C.accent}" stroke-width="10" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" class="c"/><circle cx="110" cy="110" r="52" fill="none" stroke="${C.accent2}" stroke-width="10" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" class="d"/><circle cx="110" cy="110" r="16" fill="${C.text}" class="e" style="transform-origin:110px 110px"/></svg>`;
    const c = mark.querySelector('.c'), d = mark.querySelector('.d'), e = mark.querySelector('.e');
    const name = el('div', { position: 'absolute', left: '0', top: (cy + 170) + 'px', width: W + 'px', textAlign: 'center', font: `800 110px/1 ${F.display}`, letterSpacing: '.04em', color: C.text }, root);
    const letters = split(name, p.name, 'char');
    const tag = el('div', { position: 'absolute', left: '0', top: (cy + 320) + 'px', width: W + 'px', textAlign: 'center', font: `700 40px ${F.condensed}`, letterSpacing: '.36em', color: C.accent }, root, p.tagline);
    const rule = el('div', { position: 'absolute', left: (W / 2 - 240) + 'px', top: (cy + 300) + 'px', width: '480px', height: '3px', background: C.accent, transformOrigin: '50% 50%' }, root);
    return (t) => {
      bg(t);
      c.style.strokeDashoffset = 100 * (1 - P(t, 0.1, 1.0, 'inOutCubic'));
      d.style.strokeDashoffset = 100 * (1 - P(t, 0.35, 0.9, 'inOutCubic'));
      e.style.transform = `scale(${P(t, 0.9, 0.5, 'overshoot')})`;
      letters.forEach((l, i) => { const s = 1.0 + i * 0.05; l.style.opacity = P(t, s, 0.2); l.style.transform = `translate3d(0,${(1 - P(t, s, 0.7, 'outBack')) * 60}px,0)`; });
      rule.style.transform = `scaleX(${P(t, 1.7, 0.7, 'outExpo')})`;
      tag.style.opacity = P(t, 2.0, 0.6);
    };
  },
};
