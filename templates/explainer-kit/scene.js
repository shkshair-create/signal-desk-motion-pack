// Batch 4 explainer scenes, vertical 1080x1920, opaque. One file; the prop `kind` picks the layout:
// quote-card, two-stat, timeline-steps, checklist, myth-fact, key-facts-grid, source-stack,
// question-answer, poll-bars, before-after. Every text field is editable in props.json.
import { P, el, split } from '../../engine/runtime.js';

const DEF = {
  'quote-card': { title: 'In their words', quote: 'We will publish the full figures once the review is complete.', by: 'Press office, 22 December 2026' },
  'two-stat': { title: 'Then and now', a: { value: '1.2M', label: 'Users last year' }, b: { value: '2.4M', label: 'Users this year' } },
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
      const cols = [d.a, d.b].map((s, i) => {
        const x = i * (W2 / 2 + 20); const cw = W2 / 2 - 20;
        const box = el('div', { position: 'absolute', left: x + 'px', top: '260px', width: cw + 'px' }, body);
        const num = el('div', { font: `800 150px/1 ${F.display}`, color: i ? C.accent : C.muted, letterSpacing: '-.03em' }, box, '0');
        const lab = el('div', { font: `500 42px/1.25 ${F.display}`, color: C.muted, marginTop: '24px' }, box, s.label);
        const bar = el('div', { position: 'absolute', left: '0', top: '620px', width: cw + 'px', height: '520px', background: C.card, borderRadius: '10px' }, box);
        const fill = el('div', { position: 'absolute', left: '0', bottom: '0', width: '100%', height: '100%', background: i ? C.accent : C.lineSoft, transformOrigin: '50% 100%', borderRadius: '10px' }, bar);
        const num0 = parseFloat(String(s.value).replace(/[^0-9.]/g, '')) || 0; const dec = (String(s.value).split('.')[1] || '').replace(/[^0-9]/g, '').length; const suf = String(s.value).replace(/[0-9.]/g, '');
        const top = Math.max(parseFloat(d.a.value) || 1, parseFloat(d.b.value) || 1);
        return { num, fill, num0, dec, suf, ratio: num0 / top, i };
      });
      upd = (t) => cols.forEach(c => {
        const v = c.num0 * P(t, 0.5, 1.6, 'outExpo'); c.num.textContent = v.toFixed(c.dec) + c.suf;
        c.fill.style.transform = `scaleY(${(c.ratio * P(t, 0.5, 1.2, 'outCubic')).toFixed(4)})`;
      });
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
