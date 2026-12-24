// Batch 6 explainer typography: six new motions for key phrases, numbers and caption-style bars.
// highlight-sweep, kinetic-key, number-countup, caption-bar, underline-draw, word-cascade.
// Alpha clip, 3 seconds, one of four families. Caption-bar is a typography item only; it is never
// applied to a member video.
import { P, el } from '../engine/runtime.js';

export default {
  id: 'typo6', duration: 3, alpha: true, size: [1080, 1920],
  defaults: { text: 'KEY POINT', effect: 'highlight-sweep', font: 'poster', colorKey: 'text', accentKey: 'accent', size: 150 },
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

    if (eff === 'highlight-sweep') {
      // Accent bar sweeps behind the phrase, then the words take the accent colour.
      const inner = el('span', { position: 'relative', display: 'inline-block', padding: '0 .16em' }, box);
      const bar = el('div', { position: 'absolute', left: '0', top: '18%', width: '100%', height: '70%', background: acc, transformOrigin: '0 50%', borderRadius: '.08em', transform: 'scaleX(0)' }, inner);
      const txt = el('span', { position: 'relative', color: col, transition: 'none' }, inner, p.text);
      return (t) => {
        bar.style.transform = `scaleX(${P(t, 0.2, 0.9, 'inOutCubic').toFixed(4)})`;
        txt.style.color = P(t, 0.9, 0.3) > 0.5 ? C.ink || '#03101A' : col;
      };
    }
    if (eff === 'kinetic-key') {
      // Each word lands from large and blurred, snapping into place.
      const ws = words.map((w, i) => {
        const s = el('span', { display: 'inline-block', marginRight: '.22em', whiteSpace: 'pre', color: i === words.length - 1 ? acc : col }, box, w);
        return s;
      });
      return (t) => ws.forEach((s, i) => {
        const a = P(t, 0.1 + i * 0.22, 0.6, 'outExpo');
        const k = 1 + (1 - a) * 0.8;
        s.style.transform = `scale(${k.toFixed(4)})`;
        s.style.filter = `blur(${((1 - a) * 14).toFixed(2)}px)`;
        s.style.opacity = a.toFixed(3);
      });
    }
    if (eff === 'number-countup') {
      // Counts up the first number found in the text; prefix and suffix stay put.
      const m = p.text.match(/^(\D*)([\d.,]+)(.*)$/);
      const pre = m ? m[1] : '', num = m ? m[2] : '0', suf = m ? m[3] : '';
      const target = parseFloat(num.replace(/,/g, '')) || 0;
      const decimals = (num.split('.')[1] || '').length;
      const comma = num.indexOf(',') >= 0;
      const fmt = (v) => { let s = decimals ? v.toFixed(decimals) : String(Math.round(v)); if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }); return s; };
      const out = el('span', { fontVariantNumeric: 'tabular-nums', color: acc }, box, fmt(0));
      if (suf) el('span', { color: col }, box, suf);
      if (pre) box.insertBefore(el('span', { color: col }, box, pre), out);
      return (t) => { out.textContent = fmt(target * P(t, 1.0, 1.6, 'outCubic')); box.style.transform = `scale(${(0.96 + 0.04 * P(t, 0.1, 0.6, 'outBack')).toFixed(4)})`; };
    }
    if (eff === 'caption-bar') {
      // A solid bar slides up under the text, then the text pops in on top. Typography item only.
      const bar = el('div', { position: 'absolute', left: '50%', top: '50%', width: 'auto', height: (fs * 1.5) + 'px', transform: 'translate(-50%,-50%)', background: C.card || '#0B2330', borderRadius: (fs * 0.2) + 'px', boxShadow: '0 20px 50px rgba(0,0,0,.4)', opacity: 0 }, wrap);
      const label = el('div', { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', font: `400 ${fs * 0.78}px/1 ${fam}`, color: col, textTransform: 'uppercase', letterSpacing: '.01em' }, wrap, p.text);
      box.remove();
      return (t) => {
        const a = P(t, 0.1, 0.7, 'outExpo');
        bar.style.opacity = P(t, 0.1, 0.25).toFixed(3);
        bar.style.transform = `translate(-50%, calc(-50% + ${((1 - a) * 80).toFixed(1)}px))`;
        label.style.opacity = P(t, 0.4, 0.3).toFixed(3);
        label.style.transform = `translate(-50%, calc(-50% + ${((1 - P(t, 0.4, 0.6, 'outBack')) * 24).toFixed(1)}px))`;
      };
    }
    if (eff === 'underline-draw') {
      // The phrase fades in, then a hand-drawn style accent underline is stroked beneath it.
      const inner = el('div', { position: 'relative', display: 'inline-block' }, box);
      const txt = el('span', { display: 'inline-block', color: col }, inner, p.text);
      const svg = `<svg width="100%" height="${Math.round(fs * 0.3)}" viewBox="0 0 1000 60" preserveAspectRatio="none" style="position:absolute;left:0;bottom:-${Math.round(fs * 0.22)}px;width:100%;overflow:visible">`
        + `<path class="u" d="M10 40 C 220 10, 480 56, 990 22" pathLength="1" fill="none" stroke="${acc}" stroke-width="14" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 12px ${acc})"/></svg>`;
      inner.insertAdjacentHTML('beforeend', svg);
      const path = inner.querySelector('.u');
      return (t) => {
        txt.style.opacity = P(t, 0.1, 0.4).toFixed(3);
        txt.style.transform = `translateY(${((1 - P(t, 0.1, 0.8, 'outExpo')) * 24).toFixed(1)}px)`;
        path.setAttribute('stroke-dashoffset', (1 - P(t, 0.6, 1.2, 'inOutCubic')).toFixed(4));
      };
    }
    if (eff === 'word-cascade') {
      // Words drop in one after another with a small alternating tilt that settles to level.
      const ws = words.map((w, i) => el('span', { display: 'inline-block', marginRight: '.22em', whiteSpace: 'pre', color: i % 2 ? acc : col, transformOrigin: '50% 100%' }, box, w));
      return (t) => ws.forEach((s, i) => {
        const a = P(t, 0.1 + i * 0.16, 0.8, 'outBack');
        const tilt = (i % 2 ? 5 : -5) * (1 - a);
        s.style.transform = `translateY(${((1 - a) * -70).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
        s.style.opacity = P(t, 0.1 + i * 0.16, 0.25).toFixed(3);
      });
    }
    throw new Error('unknown typo6 effect ' + eff);
  },
};
