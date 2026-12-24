// Batch 4 kinetic type: eight new motions (letter-drop, slide-mask, glitch-type, bounce-in, rotate-in,
// outline-fill, caption-pop, caption-karaoke). Alpha clip, 3 seconds, one of four families.
// Caption styles here are typography items only; they are never applied to a member video.
import { P, el, split } from '../engine/runtime.js';

export default {
  id: 'typo4', duration: 3, alpha: true, size: [1080, 1920],
  defaults: { text: 'VERIFIED UPDATE', effect: 'letter-drop', font: 'poster', colorKey: 'text', accentKey: 'accent', size: 150 },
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

    if (eff === 'letter-drop') {
      const chars = [];
      for (const ch of p.text) { if (ch === ' ') { box.appendChild(document.createTextNode(' ')); continue; } chars.push(el('span', { display: 'inline-block', whiteSpace: 'pre' }, box, ch)); }
      return (t) => chars.forEach((s, i) => { const a = P(t, 0.08 + i * 0.07, 0.9, 'outBounce'); s.style.transform = `translateY(${(a - 1) * fs * 1.4}px)`; s.style.opacity = P(t, 0.08 + i * 0.07, 0.12); });
    }
    if (eff === 'slide-mask') {
      const rows = words.map(w => { const m = el('div', { overflow: 'hidden', display: 'inline-block', verticalAlign: 'top', marginRight: '.22em', paddingBottom: '.06em' }, box); return { m, s: el('div', { transform: 'translateX(-105%)', whiteSpace: 'nowrap' }, m, w) }; });
      return (t) => rows.forEach((r, i) => { r.s.style.transform = `translateX(${(P(t, 0.12 + i * 0.2, 0.75, 'outQuint') - 1) * 105}%)`; });
    }
    if (eff === 'glitch-type') {
      const red = el('div', { position: 'absolute', left: '0', top: '0', width: '100%', color: C.danger || '#ff3b3b', mixBlendMode: 'screen', opacity: 0 }, box, p.text);
      const cyan = el('div', { position: 'absolute', left: '0', top: '0', width: '100%', color: C.accent, mixBlendMode: 'screen', opacity: 0 }, box, p.text);
      const main = el('div', { position: 'relative', whiteSpace: 'nowrap' }, box, p.text);
      const h = (n) => { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); };
      return (t) => {
        const burst = t < 1.1 ? 1 : 0; const step = Math.floor(t * 14);
        const jx = (h(step) - 0.5) * 36 * burst, jy = (h(step + 7) - 0.5) * 8 * burst;
        red.style.opacity = burst * 0.85; cyan.style.opacity = burst * 0.85;
        red.style.transform = `translate(${jx - 9 * burst}px, ${jy}px)`; cyan.style.transform = `translate(${-jx + 9 * burst}px, ${-jy}px)`;
        main.style.transform = `translate(${burst ? (h(step + 3) - 0.5) * 10 : 0}px, 0)`;
        main.style.opacity = P(t, 0.02, 0.15);
        main.style.clipPath = burst ? `inset(${(h(step + 11) * 80).toFixed(1)}% 0 ${(h(step + 5) * 10).toFixed(1)}% 0)` : 'none';
      };
    }
    if (eff === 'bounce-in') {
      const items = words.map(w => el('span', { display: 'inline-block', marginRight: '.22em', opacity: 0, whiteSpace: 'nowrap' }, box, w));
      return (t) => items.forEach((s, i) => { const a = P(t, 0.1 + i * 0.16, 0.9, 'outElastic'); s.style.transform = `scale(${Math.max(0, a).toFixed(4)})`; s.style.opacity = P(t, 0.1 + i * 0.16, 0.12); });
    }
    if (eff === 'rotate-in') {
      box.style.perspective = '1000px';
      const items = words.map(w => el("span", { display: "inline-block", marginRight: ".22em", whiteSpace: "nowrap", transformOrigin: '0% 100%' }, box, w));
      return (t) => items.forEach((s, i) => { const k = P(t, 0.1 + i * 0.18, 0.9, 'outBack'); s.style.transform = `rotate(${((1 - k) * -90).toFixed(2)}deg)`; s.style.opacity = P(t, 0.1 + i * 0.18, 0.2); });
    }
    if (eff === 'outline-fill') {
      const ghost = el('div', { position: 'absolute', left: '0', top: '0', width: '100%', color: 'transparent', WebkitTextStroke: `3px ${acc}` }, box, p.text);
      const fill = el('div', { position: 'relative', whiteSpace: 'nowrap', color: col }, box, p.text);
      return (t) => {
        const d = P(t, 0.05, 1.0, 'inOutCubic');
        ghost.style.clipPath = `inset(0 ${((1 - d) * 100).toFixed(2)}% 0 0)`;
        fill.style.opacity = P(t, 0.9, 0.5, 'linear');
        fill.style.transform = `translateY(${(1 - P(t, 0.9, 0.5, 'outCubic')) * 16}px)`;
      };
    }
    if (eff === 'caption-pop') {
      const cap = el('div', { display: 'inline-block', whiteSpace: 'nowrap', fontSize: Math.round(fs * 0.7) + 'px' }, box);
      const ws = words.map(w => el('span', { display: 'inline-block', padding: '.06em .22em', margin: '0 .06em', borderRadius: '.16em', background: 'transparent', color: col, opacity: 0, transform: 'scale(.6)' }, cap, w));
      const per = 3 / Math.max(1, words.length);
      return (t) => ws.forEach((s, i) => {
        const on = t >= i * per && t < (i + 1) * per + 0.05 ? 1 : 0;
        const a = P(t, i * per, 0.22, 'outBack');
        s.style.opacity = t >= i * per ? 1 : 0;
        s.style.transform = `scale(${(0.6 + 0.4 * a).toFixed(4)})`;
        s.style.background = on ? acc : 'transparent';
        s.style.color = on ? (C.bg0 || '#03101A') : col;
      });
    }
    if (eff === 'caption-karaoke') {
      const cap = el('div', { display: 'inline-block', whiteSpace: 'nowrap', fontSize: Math.round(fs * 0.72) + 'px' }, box);
      const ws = words.map(w => el('span', { display: 'inline-block', color: 'rgba(255,255,255,0.28)', margin: '0 .06em', textShadow: '0 4px 0 rgba(0,0,0,.35)' }, cap, w));
      const per = 2.6 / Math.max(1, words.length);
      return (t) => ws.forEach((s, i) => {
        const k = P(t, 0.15 + i * per, per * 1.1, 'linear');
        s.style.color = k >= 1 ? col : k > 0 ? acc : 'rgba(255,255,255,0.28)';
        s.style.transform = `translateY(${-Math.sin(Math.min(1, k) * Math.PI) * 10}px)`;
      });
    }
    throw new Error('unknown effect ' + eff);
  },
};
