// Batch 8 explainer typography: eight new motions for lower thirds, question hooks, takeaway lines,
// counts, key phrases, myth-and-fact strikes, chips and glow reveals. Transparent clips, 3 seconds.
// Effects: lower-third-slide, question-hook, takeaway-line, count-dial, key-phrase-stagger,
// myth-strike, orb-glow-reveal, chip-slide.
// Props: text (required), effect, font (condensed | display | mono | poster), look ("plain" or "orb",
// the orb look adds a soft glowing halo behind the words), size (font size in px), sub (optional
// second line or label), hi (word index for key-phrase-stagger, -1 for the last word), alt (the
// replacement word for myth-strike), pct (0 to 1, the arc fill for count-dial), colorKey, accentKey.
// Typography only: the caption-like styles are never applied to a member video.
import { P, el } from '../engine/runtime.js';

const hx = (a) => Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');

export default {
  id: 'typo7', duration: 3, alpha: true, size: [1080, 1920],
  defaults: { text: 'KEY POINT', effect: 'lower-third-slide', font: 'poster', look: 'plain', colorKey: 'text', accentKey: 'accent', size: 150, sub: '', hi: -1, alt: 'FACT', pct: 0.75 },
  build(ctx) {
    const { C, W, H, root, P: p, F } = ctx;
    const fam = F[p.font] || F.poster;
    const col = C[p.colorKey] || C.text;
    const acc = C[p.accentKey] || C.accent;
    const bad = C.danger || '#FF4D5E';
    const orb = p.look === 'orb';
    const eff = p.effect;
    const measure = (text, fs0) => {
      const m = document.createElement('span');
      m.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:400 ${fs0}px/1 ${fam};letter-spacing:.01em;text-transform:uppercase`;
      m.textContent = text; root.appendChild(m);
      const w = m.getBoundingClientRect().width; root.removeChild(m); return w;
    };
    // Font size that keeps the words inside the frame; the chip-slide reserves room for its chip.
    const fs0 = p.size || 150;
    const w0 = measure(p.text, fs0);
    const reserve = eff === 'chip-slide' ? 2.7 * fs0 : 0;
    const maxW = W - 160 - reserve;
    const fs = w0 > maxW ? Math.floor(fs0 * maxW / w0) : fs0;

    const wrap = el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center' }, root);
    // The orb look: a soft glowing halo behind the words, breathing slowly.
    let halo = null;
    if (orb || eff === 'orb-glow-reveal') {
      halo = el('div', { position: 'absolute', left: '50%', top: '50%', width: (W * 0.95) + 'px', height: (W * 0.95) + 'px', marginLeft: (-W * 0.475) + 'px', marginTop: (-W * 0.475) + 'px',
        borderRadius: '50%', background: `radial-gradient(circle, ${acc}${hx(orb ? 0.55 : 0.4)} 0%, ${acc}${hx(orb ? 0.18 : 0.12)} 32%, ${acc}00 68%)`, filter: 'blur(14px)', opacity: 0 }, wrap);
    }
    const stack = el('div', { position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: (fs * 0.26) + 'px', maxWidth: (W - 120) + 'px' }, wrap);
    const subTxt = p.sub || '';
    const row = (extra = {}) => el('div', Object.assign({ whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: col, letterSpacing: '.01em', textTransform: 'uppercase', textAlign: 'center' }, extra), stack);
    const haloUpd = halo ? (t) => { halo.style.opacity = (P(t, 0, 0.6) * (orb ? 0.9 : 0.6) * (0.88 + 0.12 * Math.sin(t * 2.4))).toFixed(3); halo.style.transform = `scale(${(0.9 + 0.1 * P(t, 0, 1.0, 'outCubic')).toFixed(4)})`; } : null;

    let upd;

    if (eff === 'lower-third-slide') {
      // A glass card slides in from the left, an accent bar draws down its edge, the headline lands, then the sub line.
      const tw = measure(p.text, fs);
      const cardW = Math.min(W - 120, tw + 170);
      const cardH = fs * 1.3 + (subTxt ? fs * 0.7 : 0);
      const card = el('div', { position: 'relative', width: cardW + 'px', height: cardH + 'px', boxSizing: 'border-box', padding: `0 ${fs * 0.36}px 0 ${fs * 0.5}px`, display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'hidden',
        borderRadius: (fs * 0.16) + 'px', background: orb ? `linear-gradient(160deg, ${col}2b 0%, ${col}0a 100%)` : (C.card || '#0B2330'), border: orb ? `2px solid ${col}2e` : 'none', boxShadow: '0 24px 60px rgba(0,0,0,.35)' }, stack);
      const bar = el('div', { position: 'absolute', left: '0', top: '0', width: (fs * 0.12) + 'px', height: '100%', background: acc, transformOrigin: '50% 0' }, card);
      const head = el('div', { whiteSpace: 'nowrap', font: `400 ${fs * 0.86}px/1.02 ${fam}`, color: col, textTransform: 'uppercase', letterSpacing: '.01em' }, card, p.text);
      const sub = subTxt ? el('div', { whiteSpace: 'nowrap', font: `500 ${fs * 0.3}px/1 ${F.mono || fam}`, color: acc, textTransform: 'uppercase', letterSpacing: '.14em', marginTop: (fs * 0.14) + 'px' }, card, subTxt) : null;
      upd = (t) => {
        const a = P(t, 0.1, 0.7, 'outExpo');
        card.style.opacity = P(t, 0.1, 0.2).toFixed(3);
        card.style.transform = `translateX(${((1 - a) * -(W * 0.6)).toFixed(1)}px)`;
        bar.style.transform = `scaleY(${P(t, 0.2, 0.45, 'outCubic').toFixed(4)})`;
        head.style.opacity = P(t, 0.4, 0.3).toFixed(3);
        head.style.transform = `translateX(${((1 - P(t, 0.4, 0.5, 'outCubic')) * -30).toFixed(1)}px)`;
        if (sub) sub.style.opacity = P(t, 0.8, 0.35).toFixed(3);
      };
    } else if (eff === 'question-hook') {
      // Each word flips up into place like a card turning over; the word ending in "?" pops in the accent colour.
      const box = row({ perspective: '1400px', maxWidth: (W - 120) + 'px', whiteSpace: 'normal' });
      const words = p.text.split(' ');
      const spans = words.map((w) => el('span', { display: 'inline-block', marginRight: '.2em', whiteSpace: 'pre', transformOrigin: '50% 100%', color: /\?$/.test(w) ? acc : col }, box, w));
      const qi = words.findIndex(w => /\?$/.test(w));
      if (subTxt) el('div', { whiteSpace: 'nowrap', font: `500 ${fs * 0.3}px/1 ${F.mono || fam}`, color: C.muted || col, letterSpacing: '.14em', textTransform: 'uppercase' }, stack, subTxt);
      upd = (t) => {
        spans.forEach((s, i) => {
          const s0 = 0.15 + i * 0.16;
          const a = P(t, s0, 0.6, 'outBack');
          s.style.opacity = P(t, s0, 0.2).toFixed(3);
          s.style.transform = `rotateX(${((1 - a) * -90).toFixed(2)}deg)`;
        });
        if (qi >= 0) {
          const pop = P(t, 0.9, 0.6, 'outBack');
          spans[qi].style.transform = `rotateX(0deg) scale(${(1 + 0.14 * Math.sin(Math.PI * Math.min(1, pop))).toFixed(4)})`;
        }
      };
    } else if (eff === 'takeaway-line') {
      // A small label, two accent rules drawn outward from the centre, and the line tightening from wide tracking.
      const tw = measure(p.text, fs);
      const ruleW = Math.min(W - 200, tw * 0.9 + 140);
      const label = el('div', { whiteSpace: 'nowrap', font: `500 ${fs * 0.28}px/1 ${F.mono || fam}`, color: acc, letterSpacing: '.32em', textTransform: 'uppercase' }, stack, subTxt || 'Takeaway');
      const ruleTop = el('div', { width: ruleW + 'px', height: '4px', background: acc, transformOrigin: '50% 50%', borderRadius: '2px' }, stack);
      const box = row({ whiteSpace: 'normal', maxWidth: (W - 120) + 'px' });
      box.textContent = p.text;
      const ruleBot = el('div', { width: ruleW + 'px', height: '4px', background: col, opacity: 0.55, transformOrigin: '50% 50%', borderRadius: '2px' }, stack);
      upd = (t) => {
        label.style.opacity = P(t, 0.05, 0.3).toFixed(3);
        ruleTop.style.transform = `scaleX(${P(t, 0.1, 0.7, 'outExpo').toFixed(4)})`;
        ruleBot.style.transform = `scaleX(${P(t, 0.4, 0.7, 'outExpo').toFixed(4)})`;
        const a = P(t, 0.3, 0.9, 'outExpo');
        box.style.letterSpacing = ((1 - a) * 0.5 + 0.01).toFixed(3) + 'em';
        box.style.opacity = P(t, 0.3, 0.35).toFixed(3);
      };
    } else if (eff === 'count-dial') {
      // A ring fills while the number counts up inside it; the sub line sits under the dial.
      const m = p.text.match(/^(\D*)([\d.,]+)(.*)$/);
      const pre = m ? m[1] : '', num = m ? m[2] : '0', suf = m ? m[3] : '';
      const target = parseFloat(num.replace(/,/g, '')) || 0;
      const decimals = (num.split('.')[1] || '').length;
      const comma = num.indexOf(',') >= 0;
      const fmt = (v) => { let s = decimals ? v.toFixed(decimals) : String(Math.round(v)); if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }); return s; };
      const D = Math.round(Math.min(W, H) * 0.56);
      const dial = el('div', { position: 'relative', width: D + 'px', height: D + 'px' }, stack);
      dial.innerHTML = `<svg viewBox="0 0 200 200" width="${D}" height="${D}" style="position:absolute;left:0;top:0;transform:rotate(-90deg);overflow:visible">`
        + `<circle cx="100" cy="100" r="88" fill="none" stroke="${col}24" stroke-width="12"/>`
        + `<circle class="arc" cx="100" cy="100" r="88" fill="none" stroke="${acc}" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 10px ${acc})"/></svg>`;
      const arc = dial.querySelector('.arc');
      const inside = el('div', { position: 'absolute', left: '0', top: '0', width: D + 'px', height: D + 'px', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', font: `400 ${D * 0.25}px/1 ${fam}`, color: col }, dial);
      if (pre) el('span', { color: col }, inside, pre);
      const out = el('span', { fontVariantNumeric: 'tabular-nums', color: acc }, inside, fmt(0));
      if (suf) el('span', { color: col }, inside, suf);
      if (subTxt) el('div', { whiteSpace: 'nowrap', font: `500 ${fs * 0.3}px/1 ${F.mono || fam}`, color: C.muted || col, letterSpacing: '.12em', textTransform: 'uppercase' }, stack, subTxt);
      const pct = Math.max(0.05, Math.min(1, +p.pct || 0.75));
      upd = (t) => {
        out.textContent = fmt(target * P(t, 1.0, 1.5, 'outCubic'));
        arc.setAttribute('stroke-dashoffset', (1 - pct * P(t, 0.15, 1.8, 'inOutCubic')).toFixed(4));
        dial.style.transform = `scale(${(0.9 + 0.1 * P(t, 0.0, 0.6, 'outBack')).toFixed(4)})`;
        dial.style.opacity = P(t, 0, 0.25).toFixed(3);
      };
    } else if (eff === 'key-phrase-stagger') {
      // Words arrive one after another from below; the key word takes the accent and an underline draws under it.
      const box = row({ maxWidth: (W - 120) + 'px', whiteSpace: 'normal' });
      const words = p.text.split(' ');
      const hi = p.hi >= 0 ? Math.min(p.hi, words.length - 1) : words.length - 1;
      const spans = words.map((w, i) => {
        const s = el('span', { display: 'inline-block', position: 'relative', marginRight: '.2em', whiteSpace: 'pre', color: i === hi ? acc : col }, box, w);
        if (i === hi) el('div', { position: 'absolute', left: '0', bottom: '-.12em', width: '100%', height: (fs * 0.09) + 'px', background: acc, transformOrigin: '0 50%', transform: 'scaleX(0)' }, s);
        return s;
      });
      if (subTxt) el('div', { whiteSpace: 'nowrap', font: `500 ${fs * 0.3}px/1 ${F.mono || fam}`, color: C.muted || col, letterSpacing: '.14em', textTransform: 'uppercase' }, stack, subTxt);
      upd = (t) => {
        spans.forEach((s, i) => {
          const s0 = 0.1 + i * 0.2;
          const a = P(t, s0, 0.55, 'outExpo');
          s.style.opacity = P(t, s0, 0.15).toFixed(3);
          s.style.transform = `translateY(${((1 - a) * 70).toFixed(1)}px)`;
          if (i === hi && s.firstChild && s.lastChild) s.lastChild.style.transform = `scaleX(${P(t, s0 + 0.35, 0.45, 'outCubic').toFixed(4)})`;
        });
      };
    } else if (eff === 'myth-strike') {
      // The claim is struck through in red, it fades back, and the replacement word pops in the accent colour.
      if (subTxt) el('div', { whiteSpace: 'nowrap', font: `500 ${fs * 0.3}px/1 ${F.mono || fam}`, color: bad, letterSpacing: '.18em', textTransform: 'uppercase' }, stack, 'Myth');
      const inner = el('div', { position: 'relative', display: 'inline-block', whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: col, textTransform: 'uppercase', letterSpacing: '.01em' }, stack, p.text);
      const strike = el('div', { position: 'absolute', left: '-.04em', right: '-.04em', top: '52%', height: (fs * 0.1) + 'px', background: bad, transformOrigin: '0 50%', transform: 'scaleX(0)', borderRadius: '4px' }, inner);
      const alt = el('div', { whiteSpace: 'nowrap', font: `400 ${fs * 1.05}px/1 ${fam}`, color: acc, textTransform: 'uppercase', letterSpacing: '.01em', opacity: 0 }, stack, p.alt || 'Fact');
      upd = (t) => {
        strike.style.transform = `scaleX(${P(t, 0.9, 0.5, 'inOutCubic').toFixed(4)})`;
        inner.style.opacity = (1 - 0.55 * P(t, 1.5, 0.4)).toFixed(3);
        inner.style.transform = `translateY(${((1 - P(t, 0.1, 0.6, 'outExpo')) * 30).toFixed(1)}px)`;
        const a = P(t, 1.7, 0.6, 'outBack');
        alt.style.opacity = P(t, 1.7, 0.2).toFixed(3);
        alt.style.transform = `scale(${(0.6 + 0.4 * a).toFixed(4)})`;
      };
    } else if (eff === 'orb-glow-reveal') {
      // Two soft orbs swell behind the words; the words blur in from the glow and settle.
      const big = el('div', { position: 'absolute', left: '50%', top: '50%', width: (W * 0.8) + 'px', height: (W * 0.8) + 'px', marginLeft: (-W * 0.4) + 'px', marginTop: (-W * 0.4) + 'px', borderRadius: '50%',
        background: `radial-gradient(circle, ${acc}9e 0%, ${acc}3d 34%, ${acc}00 70%)`, filter: 'blur(12px)', opacity: 0 }, wrap);
      const big2 = el('div', { position: 'absolute', left: '50%', top: '50%', width: (W * 0.5) + 'px', height: (W * 0.5) + 'px', marginLeft: (-W * 0.25 + W * 0.18) + 'px', marginTop: (-W * 0.25 - W * 0.14) + 'px', borderRadius: '50%',
        background: `radial-gradient(circle, ${col}33 0%, ${col}00 70%)`, filter: 'blur(10px)', opacity: 0 }, wrap);
      stack.style.zIndex = '1';
      const box = row({ whiteSpace: 'normal', maxWidth: (W - 120) + 'px' });
      box.textContent = p.text;
      const sub = subTxt ? el('div', { whiteSpace: 'nowrap', font: `500 ${fs * 0.3}px/1 ${F.mono || fam}`, color: acc, letterSpacing: '.14em', textTransform: 'uppercase' }, stack, subTxt) : null;
      upd = (t) => {
        const a = P(t, 0, 1.1, 'outExpo');
        big.style.opacity = (a * 0.95 * (0.9 + 0.1 * Math.sin(t * 2.2))).toFixed(3);
        big.style.transform = `scale(${(0.35 + 0.65 * a).toFixed(4)})`;
        big2.style.opacity = (P(t, 0.3, 0.8) * 0.9).toFixed(3);
        big2.style.transform = `translate(${(Math.sin(t * 1.3) * 30).toFixed(1)}px, ${(Math.cos(t * 1.1) * 20).toFixed(1)}px)`;
        const b = P(t, 0.3, 0.8, 'outCubic');
        box.style.filter = `blur(${((1 - b) * 14).toFixed(2)}px)`;
        box.style.opacity = P(t, 0.3, 0.3).toFixed(3);
        box.style.transform = `translateY(${((1 - b) * 24).toFixed(1)}px)`;
        if (sub) sub.style.opacity = P(t, 1.1, 0.4).toFixed(3);
      };
    } else if (eff === 'chip-slide') {
      // An accent chip slides in from the left; the headline follows from the right with a motion blur.
      const row2 = el('div', { display: 'flex', alignItems: 'center', gap: (fs * 0.3) + 'px', whiteSpace: 'nowrap' }, stack);
      const chip = el('div', { background: acc, color: C.ink || '#03101A', font: `600 ${fs * 0.34}px/1 ${F.mono || fam}`, padding: `${fs * 0.16}px ${fs * 0.3}px`, borderRadius: (fs * 0.6) + 'px', letterSpacing: '.12em', textTransform: 'uppercase', whiteSpace: 'nowrap' }, row2, subTxt || 'Key point');
      const head = el('div', { whiteSpace: 'nowrap', font: `400 ${fs}px/1.02 ${fam}`, color: col, letterSpacing: '.01em', textTransform: 'uppercase' }, row2, p.text);
      upd = (t) => {
        const a = P(t, 0.1, 0.5, 'outExpo');
        chip.style.opacity = P(t, 0.1, 0.2).toFixed(3);
        chip.style.transform = `translateX(${((1 - a) * -260).toFixed(1)}px)`;
        const b = P(t, 0.4, 0.6, 'outExpo');
        head.style.opacity = P(t, 0.4, 0.2).toFixed(3);
        head.style.transform = `translateX(${((1 - b) * 260).toFixed(1)}px)`;
        head.style.filter = `blur(${((1 - b) * 9).toFixed(2)}px)`;
      };
    } else {
      throw new Error('unknown typo7 effect ' + eff);
    }

    return (t) => { if (haloUpd) haloUpd(t); upd(t); };
  },
};
