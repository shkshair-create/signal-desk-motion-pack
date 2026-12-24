// Kinetic type: one line of text, one of six effects, one of four families. Alpha clip, 3 seconds.
import { P, el, split } from '../engine/runtime.js';

export default {
  id: 'typo', duration: 3, alpha: true, size: [1080, 1920],
  defaults: { text: 'VERIFIED UPDATE', effect: 'stagger-up', font: 'poster', colorKey: 'text', accentKey: 'accent', size: 150 },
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
    let items = [];

    if (eff === 'stagger-up') {
      items = words.map(w => { const s = el('span', { display: 'inline-block', marginRight: '.22em', opacity: 0, whiteSpace: 'nowrap' }, box, w); return s; });
      return (t) => items.forEach((s, i) => { const a = P(t, 0.1 + i * 0.12, 0.7, 'outExpo'); s.style.transform = `translateY(${(1 - a) * 0.9 * fs}px)`; s.style.opacity = a; });
    }
    if (eff === 'mask-reveal') {
      const rows = words.map(w => { const m = el('div', { overflow: 'hidden', height: (fs * 1.08) + 'px' }, box); const s = el('div', { transform: 'translateY(100%)', whiteSpace: 'nowrap' }, m, w); return s; });
      return (t) => rows.forEach((s, i) => { s.style.transform = `translateY(${(1 - P(t, 0.15 + i * 0.22, 0.8, 'outQuint')) * 100}%)`; });
    }
    if (eff === 'char-wave') {
      const chars = []; const txt = p.text;
      for (const ch of txt) { if (ch === ' ') { box.appendChild(document.createTextNode(' ')); continue; } chars.push(el('span', { display: 'inline-block', whiteSpace: 'pre' }, box, ch)); }
      const n = chars.length;
      return (t) => chars.forEach((s, i) => { const a = P(t, 0.05 + i * 0.03, 0.5, 'outBack'); const w = Math.sin(t * 6 - i * 0.6) * 10 * P(t, 0.6, 0.5); s.style.transform = `translateY(${(1 - a) * fs * 0.6 + w}px)`; s.style.opacity = P(t, 0.05 + i * 0.03, 0.25); s.style.color = i / n < P(t, 0.3, 1.2) ? acc : col; });
    }
    if (eff === 'counter-kinetic') {
      const big = el('div', { font: `400 ${fs * 1.6}px/1 ${fam}`, color: acc, fontVariantNumeric: 'tabular-nums' }, box, '0');
      const sub = el('div', { font: `400 ${fs * 0.36}px/1.2 ${F.mono}`, color: col, letterSpacing: '.12em', marginTop: '.3em' }, box, words.slice(1).join(' ') || p.text);
      const target = Number(p.value ?? 2026);
      return (t) => { const v = Math.round(target * P(t, 0.1, 1.6, 'outExpo')); big.textContent = String(v).padStart(String(target).length, '0'); sub.style.opacity = P(t, 1.2, 0.5); };
    }
    if (eff === 'typewriter') {
      const cur = el('span', { display: 'inline-block', width: '.08em', height: '.9em', background: acc, marginLeft: '.04em', verticalAlign: 'middle' }, box);
      const body = el('span', {}, box, '');
      box.insertBefore(body, cur);
      const txt = p.text.toUpperCase(); const N = txt.length;
      return (t) => { const k = Math.floor(P(t, 0.1, 1.6, 'linear') * N); body.textContent = txt.slice(0, k); cur.style.opacity = Math.floor(t * 4) % 2 ? 0 : 1; };
    }
    if (eff === 'scale-slam') {
      const s = el('div', { transformOrigin: '50% 50%', whiteSpace: 'nowrap', letterSpacing: '-.01em' }, box, p.text);
      const rule = el('div', { height: '10px', background: acc, margin: '.2em auto 0', width: '0px' }, box);
      return (t) => { const a = P(t, 0.05, 0.6, 'overshoot'); s.style.transform = `scale(${2.2 - 1.2 * a})`; s.style.opacity = P(t, 0.05, 0.15); rule.style.width = (900 * P(t, 0.5, 0.7, 'outExpo')) + 'px'; };
    }
    // Batch 3 motions
    if (eff === 'blur-in') {
      items = words.map(w => el('span', { display: 'inline-block', marginRight: '.22em', opacity: 0, whiteSpace: 'nowrap' }, box, w));
      return (t) => items.forEach((s, i) => { const k = P(t, 0.1 + i * 0.14, 0.8, 'outCubic'); s.style.opacity = k; s.style.filter = `blur(${((1 - k) * 22).toFixed(2)}px)`; s.style.transform = `scale(${(1.18 - 0.18 * k).toFixed(4)})`; });
    }
    if (eff === 'flip-up') {
      box.style.perspective = '900px';
      items = words.map(w => el('span', { display: 'inline-block', marginRight: '.22em', whiteSpace: 'nowrap', transformOrigin: '50% 100%', backfaceVisibility: 'hidden' }, box, w));
      return (t) => items.forEach((s, i) => { const k = P(t, 0.1 + i * 0.16, 0.9, 'outBack'); s.style.transform = `rotateX(${((1 - k) * 92).toFixed(2)}deg)`; s.style.opacity = P(t, 0.1 + i * 0.16, 0.25); });
    }
    if (eff === 'tracking-expand') {
      const line = el('div', { display: 'inline-block', whiteSpace: 'nowrap' }, box, p.text);
      return (t) => { const k = P(t, 0.05, 1.6, 'outQuint'); line.style.letterSpacing = ((1 - k) * 0.55 + 0.01) + 'em'; line.style.opacity = P(t, 0.05, 0.4); line.style.filter = `blur(${((1 - k) * 6).toFixed(2)}px)`; };
    }
    if (eff === 'split-wipe') {
      const line = el('div', { display: 'inline-block', whiteSpace: 'nowrap', position: 'relative' }, box, p.text);
      const bar = el('div', { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', background: acc, transformOrigin: '0 50%', transform: 'scaleX(0)' }, line);
      return (t) => {
        const a = P(t, 0.1, 0.55, 'inOutCubic'); const b = P(t, 0.55, 0.5, 'inOutCubic');
        bar.style.transformOrigin = a < 1 ? '0 50%' : '100% 50%';
        bar.style.transform = a < 1 ? `scaleX(${a})` : `scaleX(${1 - b})`;
        line.style.color = b > 0.5 ? col : 'transparent';
        line.style.webkitTextStrokeColor = col;
      };
    }
    throw new Error('unknown effect ' + eff);
  },
};
