// Batch 5 kinetic type: six new motions (typewriter, word-stack, wipe-reveal, blur-resolve, flip-words,
// tilt-swing). Alpha clip, 3 seconds, one of four font families. Typography items only, for use as titles
// and lines on member videos; no caption styles here.
import { P, el } from '../engine/runtime.js';

export default {
  id: 'typo5', duration: 3, alpha: true, size: [1080, 1920],
  defaults: { text: 'NEW SIGNAL DAY', effect: 'typewriter', font: 'poster', colorKey: 'text', accentKey: 'accent', size: 150 },
  build(ctx) {
    const { C, W, H, root, P: p, F } = ctx;
    const fam = F[p.font] || F.poster;
    const col = C[p.colorKey] || C.text;
    const acc = C[p.accentKey] || C.accent;
    const fitSize = (text, fs0, maxW) => {
      const m = document.createElement('span');
      m.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:400 ${fs0}px/1 ${fam};letter-spacing:.01em;text-transform:uppercase`;
      m.textContent = text; root.appendChild(m);
      const w = m.getBoundingClientRect().width; root.removeChild(m);
      return w > maxW ? Math.floor(fs0 * maxW / w) : fs0;
    };
    const fs = fitSize(p.text, p.size || 150, W - 160);
    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center' }, root);
    const box = el('div', { position: 'relative', textAlign: 'center', maxWidth: (W - 120) + 'px', whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: col, letterSpacing: '.01em', textTransform: 'uppercase' }, wrap);
    const words = p.text.split(' ');
    const eff = p.effect;

    if (eff === 'typewriter') {
      const main = el('div', { position: 'relative', whiteSpace: 'nowrap' }, box);
      const cur = el('span', { display: 'inline-block', width: (fs * 0.09) + 'px', height: (fs * 0.8) + 'px', marginLeft: '.04em', background: acc, verticalAlign: 'middle' }, main);
      const n = p.text.length;
      return (t) => {
        const k = Math.min(n, Math.floor(P(t, 0.1, 1.9, 'linear') * n));
        main.insertBefore(document.createTextNode(p.text.slice(0, k)), cur);
        while (main.firstChild !== cur) main.removeChild(main.firstChild);
        main.insertBefore(document.createTextNode(p.text.slice(0, k)), cur);
        cur.style.opacity = (Math.floor(t * 4) % 2 === 0 || t < 2.1) ? 1 : 0;
      };
    }
    if (eff === 'word-stack') {
      const items = words.map(w => el('div', { display: 'block', lineHeight: '.92', opacity: 0 }, box, w));
      return (t) => items.forEach((s, i) => {
        const a = P(t, 0.1 + i * 0.22, 0.6, 'outExpo');
        s.style.opacity = String(Math.min(1, a * 1.5));
        s.style.transform = `translateY(${(1 - a) * 180}px) scale(${(0.8 + 0.2 * a).toFixed(4)})`;
      });
    }
    if (eff === 'wipe-reveal') {
      const items = words.map(w => el('span', { display: 'inline-block', marginRight: '.22em', whiteSpace: 'nowrap', position: 'relative' }, box, w));
      return (t) => items.forEach((s, i) => {
        const k = P(t, 0.1 + i * 0.22, 0.7, 'inOutCubic');
        s.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(2)}% 0 0)`;
        s.style.transform = `translateX(${((1 - k) * -30).toFixed(2)}px)`;
      });
    }
    if (eff === 'blur-resolve') {
      const items = words.map(w => el('span', { display: 'inline-block', marginRight: '.22em', whiteSpace: 'nowrap' }, box, w));
      return (t) => items.forEach((s, i) => {
        const k = P(t, 0.1 + i * 0.2, 0.9, 'outCubic');
        s.style.filter = `blur(${((1 - k) * 26).toFixed(2)}px)`;
        s.style.opacity = String(Math.min(1, k * 1.2));
        s.style.transform = `scale(${(1.15 - 0.15 * k).toFixed(4)})`;
      });
    }
    if (eff === 'flip-words') {
      box.style.perspective = '1200px';
      const items = words.map(w => el('span', { display: 'inline-block', marginRight: '.22em', whiteSpace: 'nowrap', transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }, box, w));
      return (t) => items.forEach((s, i) => {
        const k = P(t, 0.1 + i * 0.18, 0.9, 'outCubic');
        s.style.transform = `rotateX(${((1 - k) * 90).toFixed(2)}deg)`;
        s.style.opacity = String(Math.min(1, k * 1.5));
      });
    }
    if (eff === 'tilt-swing') {
      const items = words.map(w => el('span', { display: 'inline-block', marginRight: '.22em', whiteSpace: 'nowrap', transformOrigin: '50% 100%' }, box, w));
      return (t) => items.forEach((s, i) => {
        const k = P(t, 0.1 + i * 0.16, 1.2, 'outElastic');
        const sw = Math.sin(t * 6 + i * 0.9) * Math.exp(-Math.max(0, t - 1.2) * 2.5) * 6;
        s.style.transform = `rotate(${((1 - Math.min(1, k)) * 40 + sw).toFixed(2)}deg)`;
        s.style.opacity = String(P(t, 0.1 + i * 0.16, 0.15));
      });
    }
    throw new Error('unknown effect ' + eff);
  },
};
