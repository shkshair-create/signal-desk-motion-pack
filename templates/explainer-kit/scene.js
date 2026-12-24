// Batch 4 explainer scenes, vertical 1080x1920, opaque. One file; the prop `kind` picks the layout:
// quote-card, two-stat, timeline-steps, checklist, myth-fact, key-facts-grid, source-stack,
// question-answer, poll-bars, before-after. Every text field is editable in props.json.
import { P, el, split } from '../../engine/runtime.js';

const DEF = {
  'quote-card': { title: 'In their words', quote: 'We will publish the full figures once the review is complete.', by: 'Press office, 22 December 2026' },
  'two-stat': { title: 'Then and now', sub: 'Same measure, two periods', a: { value: '1.2M', label: 'Users last year' }, b: { value: '2.4M', label: 'Users this year' } },
  'timeline-steps': { title: 'How it unfolded', items: [{ t: 'MONDAY', x: 'Notice published' }, { t: 'WEDNESDAY', x: 'Comment period opened' }, { t: 'FRIDAY', x: 'Final decision due' }] },
  'checklist': { title: 'Before you act', items: ['Read the official notice', 'Check the dates that apply to you', 'Keep a copy of your records'] },
  'myth-fact': { title: 'Myth or fact', myth: 'Everyone must pay a new fee.', fact: 'Only businesses over the size limit pay.' },
  'key-facts-grid': { title: 'Key facts', items: [{ v: '3', l: 'Steps to apply' }, { v: '30', l: 'Days to respond' }, { v: '2', l: 'Official sources' }, { v: '0', l: 'Fees to file' }] },
  'source-stack': { title: 'Where this comes from', items: [{ n: 'Official notice', d: 'Published by the department' }, { n: 'Board minutes', d: 'Public meeting record' }, { n: 'Press release', d: 'Issued the same week' }] },
  'question-answer': { title: 'Does it apply to me?', answer: 'It applies if your site passed the size limit last year.' },
  'poll-bars': { title: 'What readers said', items: [{ l: 'Yes', v: 58 }, { l: 'No', v: 27 }, { l: 'Not sure', v: 15 }] },
  'before-after': { title: 'What changed', before: 'Apply by post', after: 'Apply online in minutes' },
};

export default {
  id: 'explainer-kit', duration: 8, alpha: false, size: [1080, 1920],
  defaults: { kind: 'quote-card', date: '23 DECEMBER 2026 • EXPLAINED', seed: 4 },
  build(ctx) {
    const { C, F, W, H, root, P: p, kit } = ctx;
    const d = Object.assign({}, DEF[p.kind] || DEF['quote-card'], p);
    ctx.duration = 8;
    const bg = kit.background(ctx, { glow: 0.2 });
    const hd = kit.header(ctx, root, { right: d.date || '', s: 0.1 });
    const body = el('div', { position: 'absolute', left: '80px', top: '440px', width: (W - 160) + 'px', height: '1150px' }, root);
    const title = el('div', { font: `800 96px/1.04 ${F.display}`, color: C.text, letterSpacing: '-.02em' }, body);
    const tw = split(title, d.title || '', 'word');
    const rule = el('div', { position: 'absolute', left: '0', top: '150px', width: '100%', height: '3px', background: C.accent, transformOrigin: '0 50%' }, body);
    const W2 = W - 160;
    let upd = () => {};
    const k = p.kind || 'quote-card';

    if (k === 'quote-card') {
      const mark = el('div', { position: 'absolute', left: '-10px', top: '130px', font: `800 320px/1 ${F.display}`, color: C.accent }, body, '“');
      const q = el('div', { position: 'absolute', left: '0', top: '300px', width: W2 + 'px', font: `600 84px/1.2 ${F.display}`, color: C.text }, body);
      const qw = split(q, d.quote, 'word');
      const by = el('div', { position: 'absolute', left: '0', top: '900px', font: `500 44px ${F.mono}`, color: C.muted, letterSpacing: '.04em' }, body, d.by || '');
      upd = (t) => {
        mark.style.opacity = P(t, 0.4, 0.6); mark.style.transform = `translateY(${(1 - P(t, 0.4, 0.8, 'outExpo')) * 40}px)`;
        qw.forEach((w, i) => { const s = 0.6 + i * 0.07; w.style.opacity = P(t, s, 0.3); w.style.transform = `translateY(${(1 - P(t, s, 0.6, 'outCubic')) * 30}px)`; });
        by.style.opacity = P(t, 3.2, 0.6);
      };
    } else if (k === 'two-stat') {
      // Batch 5 rebuild: a real two-bar chart with count-up labels, an animated arrow with a percent pill,
      // and a glass takeaway card. Layout is in body coordinates (body = 920 x 1200 at 80, 400).
      body.style.top = '400px'; body.style.height = '1200px';
      const BASE = 960, MAXH = 580, BW = 280, XC = [200, 720];
      const parse = (s) => {
        const txt = String(s.value);
        return { n: parseFloat(txt.replace(/[^0-9.]/g, '')) || 0, dec: (txt.split('.')[1] || '').replace(/[^0-9]/g, '').length, suf: txt.replace(/[0-9.]/g, ''), label: s.label || '' };
      };
      const V = [parse(d.a), parse(d.b)];
      const top = Math.max(V[0].n, V[1].n, 1);
      const pct = V[0].n > 0 ? Math.round(((V[1].n - V[0].n) / V[0].n) * 1000) / 10 : 0;
      const up = pct >= 0, absPct = Math.abs(pct);
      el('div', { position: 'absolute', left: '0', top: '176px', font: `500 40px ${F.mono}`, color: C.muted, letterSpacing: '.04em' }, body, d.sub || 'Same measure, two periods');
      // soft floor glow and baseline
      el('div', { position: 'absolute', left: '0', top: (BASE - 2) + 'px', width: W2 + 'px', height: '4px', background: C.lineSoft }, body);
      el('div', { position: 'absolute', left: '60px', top: BASE + 'px', width: '280px', height: '120px', background: `radial-gradient(ellipse at 50% 0%, ${C.accent}33, transparent 70%)` }, body);
      const cols = V.map((v, i) => {
        const x = XC[i];
        const bar = el('div', { position: 'absolute', left: (x - BW / 2) + 'px', top: (BASE - MAXH) + 'px', width: BW + 'px', height: MAXH + 'px', transformOrigin: '50% 100%' }, body);
        el('div', { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: '22px 22px 6px 6px',
          background: i ? `linear-gradient(180deg, ${C.accent} 0%, ${C.accent}cc 45%, ${C.accent}44 100%)` : `linear-gradient(180deg, ${C.muted}99 0%, ${C.card} 100%)`,
          border: `2px solid ${i ? C.accent : C.lineSoft}`,
          boxShadow: i ? `0 0 90px ${C.accent}66, 0 30px 60px rgba(0,0,0,.35), inset 0 3px 0 rgba(255,255,255,.4)` : `0 30px 60px rgba(0,0,0,.3), inset 0 3px 0 rgba(255,255,255,.12)` }, bar);
        const num = el('div', { position: 'absolute', left: (x - 200) + 'px', width: '400px', top: (BASE - MAXH - 128) + 'px', textAlign: 'center', font: `800 116px/1 ${F.display}`, color: i ? C.accent : C.text, letterSpacing: '-.03em', textShadow: i ? `0 0 50px ${C.accent}88` : 'none' }, body, '0');
        const lab = el('div', { position: 'absolute', left: (x - 165) + 'px', width: '330px', top: (BASE + 34) + 'px', textAlign: 'center', font: `600 42px/1.2 ${F.display}`, color: i ? C.text : C.muted }, body, v.label);
        return { bar, num, lab, v, s: 0.7 + i * 0.35 };
      });
      // arrow from the first bar's top to the second bar's top, with a percent pill on it
      const x1 = XC[0] + 170, y1 = BASE - MAXH * (V[0].n / top) - 30;
      const x2 = XC[1] - 170, y2 = BASE - MAXH * (V[1].n / top) - 30;
      const ang = Math.atan2(y2 - y1, x2 - x1), hl = 26, hw = 14;
      const hx = x2, hy = y2;
      const bx = hx - hl * Math.cos(ang), by = hy - hl * Math.sin(ang);
      const p1 = [bx - hw * Math.sin(ang), by + hw * Math.cos(ang)], p2 = [bx + hw * Math.sin(ang), by - hw * Math.cos(ang)];
      const svgArrow = `<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="1200" viewBox="0 0 ${W2} 1200" style="position:absolute;left:0;top:0;overflow:visible">`
        + `<path class="ln" d="M${x1} ${y1} L${x2 - hl * 0.6 * Math.cos(ang)} ${y2 - hl * 0.6 * Math.sin(ang)}" pathLength="1" fill="none" stroke="${C.ok || C.accent}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 12px ${C.ok || C.accent})"/>`
        + `<polygon class="hd" points="${hx},${hy} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}" fill="${C.ok || C.accent}" opacity="0"/></svg>`;
      const arrowEl = el('div', { position: 'absolute', left: '0', top: '0', width: W2 + 'px', height: '1200px', pointerEvents: 'none' }, body, svgArrow);
      const ln = arrowEl.querySelector('.ln'), hd2 = arrowEl.querySelector('.hd');
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const pill = el('div', { position: 'absolute', left: (mx - 130) + 'px', top: (my - 46) + 'px', width: '260px', height: '92px', borderRadius: '46px', background: C.ok || C.accent, color: C.ink, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 52px ${F.display}`, boxShadow: `0 0 60px ${(C.ok || C.accent)}88, 0 18px 40px rgba(0,0,0,.35)` }, body, `${up ? '+' : '−'}${absPct}%`);
      const card = el('div', { position: 'absolute', left: '0', top: '1062px', width: W2 + 'px', height: '150px', boxSizing: 'border-box', padding: '28px 40px', borderRadius: '24px', background: `${C.card}`, border: `2px solid ${C.lineSoft}`, boxShadow: '0 24px 60px rgba(0,0,0,.35)' }, body);
      el('div', { font: `500 32px ${F.mono}`, color: C.muted, letterSpacing: '.12em' }, card, 'THE TAKEAWAY');
      el('div', { font: `700 50px/1.2 ${F.display}`, color: C.text, marginTop: '16px' }, card, d.note || (absPct ? `${up ? 'Up' : 'Down'} ${absPct}% overall` : 'No change overall'));
      upd = (t) => {
        cols.forEach(c => {
          const s = c.s;
          c.bar.style.transform = `scaleY(${(V[cols.indexOf(c)].n / top * P(t, s, 1.4, 'outBack')).toFixed(4)})`;
          const v = c.v.n * P(t, s, 1.6, 'outExpo');
          c.num.textContent = v.toFixed(c.v.dec) + c.v.suf;
          c.lab.style.opacity = P(t, s + 0.3, 0.5);
        });
        const pr = P(t, 2.0, 0.9, 'inOutCubic');
        ln.setAttribute('stroke-dashoffset', (1 - pr).toFixed(4));
        hd2.setAttribute('opacity', P(t, 2.85, 0.2).toFixed(3));
        pill.style.opacity = P(t, 2.9, 0.3); pill.style.transform = `scale(${(0.6 + 0.4 * P(t, 2.9, 0.6, 'outBack')).toFixed(4)})`;
        card.style.opacity = P(t, 3.5, 0.6); card.style.transform = `translateY(${((1 - P(t, 3.5, 0.8, 'outExpo')) * 40).toFixed(1)}px)`;
      };
    } else if (k === 'timeline-steps') {
      const line = el('div', { position: 'absolute', left: '26px', top: '40px', width: '4px', height: '900px', background: C.lineSoft, transformOrigin: '50% 0%' }, body);
      const steps = d.items.map((it, i) => {
        const y = 40 + i * 300;
        const dot = el('div', { position: 'absolute', left: '0px', top: (y + 4) + 'px', width: '56px', height: '56px', borderRadius: '50%', background: C.accent, boxSizing: 'border-box', border: `8px solid ${C.bg0}` }, body);
        const row = el('div', { position: 'absolute', left: '100px', top: y + 'px', width: (W2 - 100) + 'px' }, body);
        const tt = el('div', { font: `700 40px ${F.mono}`, color: C.accent, letterSpacing: '.08em' }, row, it.t);
        const xx = el('div', { font: `600 66px/1.15 ${F.display}`, color: C.text, marginTop: '14px' }, row, it.x);
        return { dot, row, s: 0.6 + i * 1.1 };
      });
      upd = (t) => { line.style.transform = `scaleY(${P(t, 0.4, 3.0, 'inOutCubic')})`; steps.forEach(s => { s.dot.style.transform = `scale(${P(t, s.s, 0.5, 'outBack')})`; s.row.style.opacity = P(t, s.s, 0.5); s.row.style.transform = `translateX(${(1 - P(t, s.s, 0.7, 'outExpo')) * 60}px)`; }); };
    } else if (k === 'checklist') {
      const rows = d.items.map((txt, i) => {
        const y = 300 + i * 220;
        const box = el('div', { position: 'absolute', left: '0', top: (y + 10) + 'px', width: '84px', height: '84px', border: `6px solid ${C.accent}`, boxSizing: 'border-box', borderRadius: '12px' }, body);
        const tick = el('div', { position: 'absolute', left: '26px', top: (y + 6) + 'px', width: '26px', height: '48px', borderRight: `10px solid ${C.ok || C.accent}`, borderBottom: `10px solid ${C.ok || C.accent}`, transform: 'rotate(45deg) scale(0)', transformOrigin: '50% 50%', boxSizing: 'border-box' }, body);
        const t2 = el('div', { position: 'absolute', left: '130px', top: y + 'px', width: (W2 - 130) + 'px', font: `600 60px/1.2 ${F.display}`, color: C.text }, body, txt);
        return { tick, t2, s: 0.7 + i * 1.2 };
      });
      upd = (t) => rows.forEach(r => { r.tick.style.transform = `rotate(45deg) scale(${P(t, r.s, 0.45, 'outBack')})`; r.t2.style.opacity = P(t, r.s - 0.2, 0.4); });
    } else if (k === 'myth-fact') {
      const mk = (y, label, col, text) => {
        const pn = el('div', { position: 'absolute', left: '0', top: y + 'px', width: W2 + 'px', height: '420px', background: C.card, borderRadius: '18px', boxSizing: 'border-box', padding: '50px 56px' }, body);
        el('div', { font: `700 40px ${F.mono}`, color: col, letterSpacing: '.12em' }, pn, label);
        const tx = el('div', { position: 'relative', font: `600 62px/1.2 ${F.display}`, color: C.text, marginTop: '26px' }, pn, text);
        return { pn, tx };
      };
      const my = mk(200, 'MYTH', C.danger || C.accent, d.myth);
      const strike = el('div', { position: 'absolute', left: '0', top: '50%', width: '100%', height: '8px', background: C.danger || C.accent, transformOrigin: '0 50%' }, my.tx);
      const fa = mk(700, 'FACT', C.ok || C.accent, d.fact);
      upd = (t) => {
        my.pn.style.opacity = P(t, 0.4, 0.5); strike.style.transform = `scaleX(${P(t, 1.8, 0.8, 'outCubic')})`;
        fa.pn.style.opacity = P(t, 3.2, 0.6); fa.pn.style.transform = `translateY(${(1 - P(t, 3.2, 0.7, 'outExpo')) * 60}px)`;
      };
    } else if (k === 'key-facts-grid') {
      const tw2 = (W2 - 30) / 2;
      const tiles = d.items.map((it, i) => {
        const x = (i % 2) * (tw2 + 30), y = Math.floor(i / 2) * 470;
        const tile = el('div', { position: 'absolute', left: x + 'px', top: y + 'px', width: tw2 + 'px', height: '430px', background: C.card, borderRadius: '18px', boxSizing: 'border-box', padding: '40px 36px' }, body);
        el('div', { font: `800 150px/1 ${F.display}`, color: C.accent }, tile, it.v);
        el('div', { font: `500 42px/1.25 ${F.display}`, color: C.text, marginTop: '18px' }, tile, it.l);
        return { tile, s: 0.5 + i * 0.5 };
      });
      upd = (t) => tiles.forEach(x => { x.tile.style.opacity = P(t, x.s, 0.4); x.tile.style.transform = `scale(${0.8 + 0.2 * P(t, x.s, 0.7, 'outBack')})`; });
    } else if (k === 'source-stack') {
      const rows = d.items.map((it, i) => {
        const y = i * 260;
        const c = el('div', { position: 'absolute', left: '0', top: y + 'px', width: W2 + 'px', height: '220px', background: C.card, borderRadius: '16px', boxSizing: 'border-box', padding: '36px 56px 36px 60px', borderLeft: `12px solid ${C.accent}` }, body);
        el('div', { font: `700 56px/1.1 ${F.display}`, color: C.text }, c, it.n);
        el('div', { font: `500 36px ${F.mono}`, color: C.muted, marginTop: '16px' }, c, it.d);
        return { c, s: 0.5 + i * 0.9 };
      });
      upd = (t) => rows.forEach(r => { r.c.style.opacity = P(t, r.s, 0.5); r.c.style.transform = `translateX(${(1 - P(t, r.s, 0.8, 'outExpo')) * 160}px)`; });
    } else if (k === 'question-answer') {
      const bar = el('div', { position: 'absolute', left: '0', top: '200px', width: '12px', height: '520px', background: C.accent, transformOrigin: '50% 0%' }, body);
      const ans = el('div', { position: 'absolute', left: '50px', top: '200px', width: (W2 - 50) + 'px', font: `600 88px/1.18 ${F.display}`, color: C.text }, body);
      const aw = split(ans, d.answer, 'word');
      upd = (t) => { bar.style.transform = `scaleY(${P(t, 0.5, 1.0, 'outCubic')})`; aw.forEach((w, i) => { const s = 1.0 + i * 0.08; w.style.opacity = P(t, s, 0.3); w.style.transform = `translateY(${(1 - P(t, s, 0.6, 'outCubic')) * 26}px)`; }); };
    } else if (k === 'poll-bars') {
      const mx = Math.max(...d.items.map(i => i.v)) || 1;
      const rows = d.items.map((it, i) => {
        const y = i * 280;
        const lab = el('div', { position: 'absolute', left: '0', top: y + 'px', font: `600 52px ${F.display}`, color: C.text }, body, it.l);
        const track = el('div', { position: 'absolute', left: '0', top: (y + 90) + 'px', width: W2 + 'px', height: '96px', background: C.card, borderRadius: '14px' }, body);
        const fill = el('div', { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', background: i === 0 ? C.accent : C.lineSoft, borderRadius: '14px', transformOrigin: '0 50%' }, track);
        const val = el('div', { position: 'absolute', right: '0', top: (y - 6) + 'px', font: `800 80px ${F.display}`, color: C.accent }, body, it.v + '%');
        return { fill, val, v: it.v / mx, s: 0.5 + i * 0.4 };
      });
      upd = (t) => rows.forEach(r => { r.fill.style.transform = `scaleX(${(r.v * P(t, r.s, 1.2, 'outCubic')).toFixed(4)})`; });
    } else if (k === 'before-after') {
      const bx = (y, label, text, col, bgc) => {
        const b = el('div', { position: 'absolute', left: '0', top: y + 'px', width: W2 + 'px', height: '560px', background: bgc, borderRadius: '20px', boxSizing: 'border-box', padding: '56px' }, body);
        el('div', { font: `700 40px ${F.mono}`, color: col, letterSpacing: '.12em' }, b, label);
        el('div', { font: `700 104px/1.08 ${F.display}`, color: C.text, marginTop: '30px' }, b, text);
        return b;
      };
      const before = bx(160, 'BEFORE', d.before, C.muted, C.card);
      const after = bx(800, 'AFTER', d.after, C.ok || C.accent, C.card);
      after.style.clipPath = 'inset(0 0 100% 0)';
      upd = (t) => { after.style.clipPath = `inset(0 0 ${((1 - P(t, 2.2, 1.2, 'inOutCubic')) * 100).toFixed(2)}% 0)`; before.style.opacity = 1 - 0.5 * P(t, 2.2, 0.8); };
    } else {
      throw new Error('unknown explainer kind ' + k);
    }
    return (t) => {
      bg(t); hd(t);
      rule.style.transform = `scaleX(${P(t, 0.1, 0.9, 'outExpo')})`;
      tw.forEach((w, i) => { const s = 0.15 + i * 0.07; w.style.opacity = P(t, s, 0.3); w.style.transform = `translate3d(0,${(1 - P(t, s, 0.7, 'outBack')) * 50}px,0)`; });
      upd(t);
    };
  },
};
