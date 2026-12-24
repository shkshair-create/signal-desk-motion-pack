// Batch 6 explainer scenes, vertical 1080x1920, opaque. One file, 23 layouts picked by the prop `kind`:
// definition, steps, timeline-h, cause-effect, pros-cons, comparison-table, process-flow, map-callout,
// bar-chart, line-trend, donut-share, pictogram, quote-source, summary, question-hook, number-reveal,
// ranking-top5, glossary, why-matters, source-bar, intro-title, outro-recap, chapter-divider.
// The prop `look` picks the plain brand look ("plain") or the soft glowing orb look ("orb").
// Every text field is editable in props.json. Example figures are placeholders to replace with sourced ones.
import { P, el, split } from '../../engine/runtime.js';

const DEF = {
  'definition': { title: 'What is it?', term: 'Net zero', def: 'A balance point where the greenhouse gases added to the air are matched by the amount taken back out.', tags: ['CLIMATE', 'TARGET', 'EXAMPLE 2050'] },
  'steps': { title: 'How to apply', items: [{ t: 'Check you qualify', s: 'Read the eligibility list' }, { t: 'Gather your records', s: 'Two years of accounts' }, { t: 'Submit online', s: 'Takes about ten minutes' }, { t: 'Wait for the reply', s: 'Allow 30 days' }] },
  'timeline-h': { title: 'The road ahead', items: [{ t: 'JAN', x: 'Consultation opens' }, { t: 'MAR', x: 'Draft published' }, { t: 'JUN', x: 'Public comment closes' }, { t: 'DEC', x: 'Final rule takes effect' }] },
  'cause-effect': { title: 'Why prices moved', items: [{ k: 'CAUSE', v: 'Fuel costs rose by a fifth' }, { k: 'EFFECT', v: 'Bills went up in March' }, { k: 'RESULT', v: 'Households cut back on use' }] },
  'pros-cons': { title: 'Weighing it up', pros: ['Lower monthly cost', 'Faster to set up', 'Works without a connection'], cons: ['Needs a yearly renewal', 'Limited support hours', 'Fewer add-on options'] },
  'comparison-table': { title: 'Side by side', a: 'Option A', b: 'Option B', rows: [{ k: 'Setup time', a: '1 day', b: '1 week' }, { k: 'Monthly cost', a: 'Low', b: 'Medium' }, { k: 'Support', a: 'yes', b: 'no' }, { k: 'Data export', a: 'yes', b: 'yes' }, { k: 'Long contract', a: 'no', b: 'yes' }] },
  'process-flow': { title: 'From start to finish', items: [{ t: 'Collect', s: 'Gather the facts' }, { t: 'Check', s: 'Confirm each figure' }, { t: 'Publish', s: 'Share the verified version' }, { t: 'Review', s: 'Update if the source changes' }] },
  'map-callout': { title: 'Where it happens', note: 'Stylised map, not to scale', items: [{ n: 'North', v: '1.2M', l: 'Visits in the north' }, { n: 'Coast', v: '840K', l: 'Visits along the coast' }, { n: 'Inland', v: '410K', l: 'Visits inland' }] },
  'bar-chart': { title: 'Monthly sign-ups', unit: 'sign-ups', labels: ['JUL', 'AUG', 'SEP', 'OCT', 'NOV'], values: [120, 180, 150, 260, 310] },
  'line-trend': { title: 'Weekly trend', unit: 'visits (thousands)', labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'], values: [40, 44, 41, 52, 58, 55, 71] },
  'donut-share': { title: 'Completion rate', pct: 64, label: 'Finished the course', rest: 'Did not finish' },
  'pictogram': { title: 'How many people', value: 32, total: 50, label: 'said yes in the survey' },
  'quote-source': { title: 'In their words', quote: 'We will publish the full figures once the review is complete.', source: 'Press office', date: '22 December 2026' },
  'summary': { title: 'Key takeaways', items: ['The rule applies from March', 'Check your dates before you act', 'Keep copies of your records'], takeaway: 'Act early and keep your records.' },
  'question-hook': { title: 'Quick question', q: 'Will your energy bill go up next year?', a: 'Probably not, if you act before March.' },
  'number-reveal': { title: 'The big number', value: '4,200', unit: 'homes connected in the first year', note: 'Compare with the year before.' },
  'ranking-top5': { title: 'Top five this year', unit: 'score', items: [{ l: 'Coastal towns', v: 94 }, { l: 'Market squares', v: 81 }, { l: 'River parks', v: 72 }, { l: 'Hill trails', v: 60 }, { l: 'Old quarters', v: 48 }] },
  'glossary': { title: 'Glossary', term: 'Baseline', type: 'noun · plain English', def: 'The starting point you measure change from.', example: 'If the baseline is 100 and today is 120, the change is 20 percent.' },
  'why-matters': { title: 'Why it matters', items: [{ h: 'Your costs', b: 'Changes can affect what you pay.' }, { h: 'Your rights', b: 'New deadlines may apply to you.' }, { h: 'Your choices', b: 'Early action leaves more options.' }, { h: 'Your records', b: 'Good notes make checks easier.' }] },
  'source-bar': { title: 'What we know', statement: 'The official notice confirms the new date. Details for smaller businesses are still being finalised.', source: 'Official notice', date: 'Published 22 December 2026', disclaimer: 'For information only. Check the notice before you act.' },
  'intro-title': { title: 'The short version', sub: 'Explained in under a minute', kicker: 'SIGNAL DESK EXPLAINER' },
  'outro-recap': { title: 'Before you go', items: ['Check the official source', 'Note the dates that apply to you', 'Ask if anything is unclear'], note: 'Sources are listed with this video.' },
  'chapter-divider': { title: 'How the rules work', num: '02', of: 'Part 2 of 3', sub: 'The three steps that matter' },
};

const hex = (a) => Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');

// Soft glowing orbs that drift slowly behind everything (the "orb" look).
function orbBg(ctx) {
  const { C, W, H, root } = ctx;
  el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', background: `radial-gradient(ellipse 110% 70% at 50% 0%, ${C.bg1} 0%, ${C.bg2} 45%, ${C.bg0} 100%)` }, root);
  const cfg = [[0.15, 0.22, 640, C.accent, 0.55, 0], [0.9, 0.5, 700, C.accent2, 0.42, 1.9], [0.35, 0.9, 560, C.accent, 0.4, 3.7], [0.82, 0.12, 420, C.accent2, 0.35, 5.1]];
  const nodes = cfg.map(([x, y, s, c, a]) => el('div', { position: 'absolute', left: (x * W - s / 2) + 'px', top: (y * H - s / 2) + 'px', width: s + 'px', height: s + 'px', borderRadius: '50%',
    background: `radial-gradient(circle, ${c}${hex(a)} 0%, ${c}${hex(a * 0.35)} 35%, ${c}00 68%)`, filter: 'blur(10px)', mixBlendMode: 'screen' }, root));
  return (t) => nodes.forEach((n, i) => {
    const ph = cfg[i][5];
    n.style.transform = `translate3d(${(Math.sin(t * 0.45 + ph) * 60).toFixed(1)}px,${(Math.cos(t * 0.35 + ph) * 45).toFixed(1)}px,0) scale(${(1 + 0.06 * Math.sin(t * 0.9 + ph)).toFixed(4)})`;
  });
}

export default {
  id: 'explainer-b6', duration: 8, alpha: false, size: [1080, 1920],
  defaults: { kind: 'definition', look: 'plain', date: '24 DECEMBER 2026 • EXPLAINED', seed: 6 },
  build(ctx) {
    const { C, F, W, H, root, P: p, kit } = ctx;
    const k = p.kind || 'definition';
    const d = Object.assign({}, DEF[k] || DEF.definition, p);
    const orb = p.look === 'orb';
    const W2 = W - 160;
    ctx.duration = 8;
    const bg = orb ? orbBg(ctx) : kit.background(ctx, { glow: 0.2 });
    const hd = kit.header(ctx, root, { right: d.date || '', s: 0.1 });
    const body = el('div', { position: 'absolute', left: '80px', top: '400px', width: W2 + 'px', height: '1200px' }, root);
    const title = el('div', { font: `800 84px/1.04 ${F.display}`, color: C.text, letterSpacing: '-.02em' }, body);
    const tw = split(title, d.title || '', 'word');
    const rule = el('div', { position: 'absolute', left: '0', top: '130px', width: '100%', height: '3px', background: C.accent, transformOrigin: '0 50%' }, body);
    const ok = C.ok || C.accent, bad = C.danger || C.accent;

    const card = (par, x, y, w, h, o = {}) => el('div', Object.assign({ position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', boxSizing: 'border-box', borderRadius: '22px',
      background: orb ? `linear-gradient(160deg, ${C.text}22 0%, ${C.text}08 100%)` : C.card,
      border: `2px solid ${orb ? C.text + '2e' : C.lineSoft}`,
      boxShadow: orb ? `0 30px 80px rgba(0,0,0,.38), inset 0 1px 0 ${C.text}40` : '0 24px 60px rgba(0,0,0,.35)',
      backdropFilter: orb ? 'blur(16px)' : 'none' }, o), par);
    // check tick and cross drawn with CSS, in a square of size s
    const glyph = (par, x, y, s, col, kind) => {
      const g = el('div', { position: 'absolute', left: x + 'px', top: y + 'px', width: s + 'px', height: s + 'px', borderRadius: '50%', border: `4px solid ${col}`, boxSizing: 'border-box' }, par);
      if (kind === 'tick') {
        const t1 = el('div', { position: 'absolute', left: (s * 0.33) + 'px', top: (s * 0.2) + 'px', width: (s * 0.26) + 'px', height: (s * 0.45) + 'px', borderRight: `5px solid ${col}`, borderBottom: `5px solid ${col}`, boxSizing: 'border-box' }, g);
        return { g, t1, tick: true };
      }
      const a = el('div', { position: 'absolute', left: (s * 0.2) + 'px', top: (s * 0.46) + 'px', width: (s * 0.56) + 'px', height: '5px', background: col, borderRadius: '3px', transform: 'rotate(45deg)' }, g);
      const b = el('div', { position: 'absolute', left: (s * 0.2) + 'px', top: (s * 0.46) + 'px', width: (s * 0.56) + 'px', height: '5px', background: col, borderRadius: '3px', transform: 'rotate(-45deg)' }, g);
      return { g, a, b, tick: false };
    };
    let upd = () => {};

    if (k === 'definition') {
      const term = el('div', { position: 'absolute', left: '0', top: '210px', width: W2 + 'px', whiteSpace: 'nowrap', font: `800 136px/1 ${F.display}`, color: C.accent, letterSpacing: '-.03em' }, body);
      const tc = split(term, d.term, 'char');
      const cd = card(body, 0, 430, W2, 470);
      el('div', { position: 'absolute', left: '56px', top: '60px', width: (W2 - 112) + 'px', font: `600 62px/1.25 ${F.display}`, color: C.text }, cd, d.def);
      const tags = el('div', { position: 'absolute', left: '0', top: '950px', width: W2 + 'px', display: 'flex', gap: '18px', flexWrap: 'wrap' }, body);
      const tg = (d.tags || []).map(x => el('div', { padding: '14px 28px', borderRadius: '40px', border: `2px solid ${C.accent}`, font: `600 36px ${F.mono}`, color: C.accent, letterSpacing: '.08em' }, tags, x));
      upd = (t) => {
        tc.forEach((c, i) => { const s = 0.2 + i * 0.045; c.style.opacity = P(t, s, 0.3); c.style.transform = `translateY(${((1 - P(t, s, 0.7, 'outBack')) * 60).toFixed(1)}px)`; });
        cd.style.opacity = P(t, 1.4, 0.6); cd.style.transform = `translateY(${((1 - P(t, 1.4, 0.8, 'outExpo')) * 40).toFixed(1)}px)`;
        tg.forEach((g, i) => { const s = 2.2 + i * 0.25; g.style.opacity = P(t, s, 0.3); g.style.transform = `scale(${(0.8 + 0.2 * P(t, s, 0.6, 'outBack')).toFixed(4)})`; });
      };
    } else if (k === 'steps') {
      const rail = el('div', { position: 'absolute', left: '74px', top: '230px', width: '6px', height: '900px', background: C.lineSoft, transformOrigin: '50% 0%' }, body);
      const rows = d.items.map((it, i) => {
        const y = 200 + i * 240;
        const c = card(body, 150, y, W2 - 150, 200);
        const n = el('div', { position: 'absolute', left: '0', top: (y + 25) + 'px', width: '150px', height: '150px', borderRadius: '50%', background: C.accent, color: C.ink, boxSizing: 'border-box', border: `8px solid ${C.bg0}`, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 72px ${F.display}` }, body, String(i + 1));
        el('div', { position: 'absolute', left: '44px', top: '36px', width: (W2 - 240) + 'px', font: `700 56px/1.15 ${F.display}`, color: C.text }, c, it.t);
        el('div', { position: 'absolute', left: '44px', top: '122px', font: `400 34px ${F.mono}`, color: C.muted }, c, it.s || '');
        return { c, n, s: 0.5 + i * 0.6 };
      });
      upd = (t) => {
        rail.style.transform = `scaleY(${P(t, 0.2, 2.6, 'inOutCubic').toFixed(4)})`;
        rows.forEach(r => { r.c.style.opacity = P(t, r.s, 0.5); r.c.style.transform = `translateX(${((1 - P(t, r.s, 0.8, 'outExpo')) * 120).toFixed(1)}px)`; r.n.style.transform = `scale(${P(t, r.s, 0.6, 'outBack').toFixed(4)})`; });
      };
    } else if (k === 'timeline-h') {
      const LY = 520;
      const line = el('div', { position: 'absolute', left: '0', top: (LY - 3) + 'px', width: W2 + 'px', height: '6px', background: C.lineSoft, transformOrigin: '0 50%', borderRadius: '3px' }, body);
      const n = d.items.length;
      const nodes = d.items.map((it, i) => {
        const x = i * (W2 / (n - 1));
        const al = i === 0 ? 'left' : (i === n - 1 ? 'right' : 'center');
        const lx = i === 0 ? 0 : (i === n - 1 ? W2 - 180 : x - 90);
        const dot = el('div', { position: 'absolute', left: (x - 26) + 'px', top: (LY - 26) + 'px', width: '52px', height: '52px', borderRadius: '50%', background: i === n - 1 ? C.accent : C.bg0, border: `6px solid ${C.accent}`, boxSizing: 'border-box' }, body);
        const dt = el('div', { position: 'absolute', left: lx + 'px', top: (LY - 120) + 'px', width: '180px', textAlign: al, font: `800 52px ${F.display}`, color: C.accent, letterSpacing: '.02em' }, body, it.t);
        const tx = el('div', { position: 'absolute', left: lx + 'px', top: (LY + 60) + 'px', width: '180px', textAlign: al, font: `600 34px/1.25 ${F.display}`, color: C.text }, body, it.x);
        return { dot, dt, tx, s: 0.4 + i * 0.7 };
      });
      upd = (t) => {
        line.style.transform = `scaleX(${P(t, 0.2, 2.2, 'inOutCubic').toFixed(4)})`;
        nodes.forEach(o => { o.dot.style.transform = `scale(${P(t, o.s, 0.5, 'outBack').toFixed(4)})`; o.dt.style.opacity = P(t, o.s, 0.5); o.tx.style.opacity = P(t, o.s + 0.2, 0.5); o.tx.style.transform = `translateY(${((1 - P(t, o.s, 0.7, 'outExpo')) * 30).toFixed(1)}px)`; });
      };
    } else if (k === 'cause-effect') {
      const H3 = 260, GAP = 50;
      const boxes = d.items.map((it, i) => {
        const y = 200 + i * (H3 + GAP);
        const c = card(body, 0, y, W2, H3);
        el('div', { position: 'absolute', left: '50px', top: '36px', font: `700 36px ${F.mono}`, color: i === 2 ? ok : C.accent, letterSpacing: '.14em' }, c, it.k);
        el('div', { position: 'absolute', left: '50px', top: '96px', width: (W2 - 100) + 'px', font: `700 56px/1.15 ${F.display}`, color: C.text }, c, it.v);
        return { c, s: 0.3 + i * 0.9 };
      });
      const links = [0, 1].map(i => {
        const y1 = 200 + i * (H3 + GAP) + H3, y2 = y1 + GAP;
        const svg = `<svg width="${W2}" height="${GAP + 10}" viewBox="0 0 ${W2} ${GAP + 10}" style="position:absolute;left:0;top:${y1}px;overflow:visible">`
          + `<path class="ln" d="M460 4 L460 ${GAP - 16}" pathLength="1" fill="none" stroke="${C.accent}" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1"/>`
          + `<polygon class="hd" points="460,${GAP + 8} 440,${GAP - 16} 480,${GAP - 16}" fill="${C.accent}" opacity="0"/></svg>`;
        const node = el('div', { position: 'absolute', left: '0', top: '0', width: W2 + 'px', height: '1200px', pointerEvents: 'none' }, body, svg);
        return { ln: node.querySelector('.ln'), hd: node.querySelector('.hd'), s: 0.3 + (i + 1) * 0.9 - 0.5 };
      });
      upd = (t) => {
        boxes.forEach(b => { b.c.style.opacity = P(t, b.s, 0.5); b.c.style.transform = `translateY(${((1 - P(t, b.s, 0.8, 'outExpo')) * 50).toFixed(1)}px)`; });
        links.forEach(l => { l.ln.setAttribute('stroke-dashoffset', (1 - P(t, l.s, 0.5, 'inOutCubic')).toFixed(4)); l.hd.setAttribute('opacity', P(t, l.s + 0.5, 0.2).toFixed(3)); });
      };
    } else if (k === 'pros-cons') {
      const cw = (W2 - 40) / 2;
      const col = (x, head, col0, items, delay) => {
        const c = card(body, x, 200, cw, 900);
        el('div', { position: 'absolute', left: '40px', top: '40px', font: `800 56px ${F.display}`, color: col0, letterSpacing: '.04em' }, c, head);
        const bar = el('div', { position: 'absolute', left: '40px', top: '124px', width: '80px', height: '6px', background: col0, borderRadius: '3px', transformOrigin: '0 50%' }, c);
        const rows = items.map((txt, i) => {
          const y = 190 + i * 220;
          const g = glyph(c, 40, y, 84, col0, head === 'PROS' ? 'tick' : 'cross');
          const tx = el('div', { position: 'absolute', left: '152px', top: (y + 4) + 'px', width: (cw - 190) + 'px', font: `600 46px/1.22 ${F.display}`, color: C.text }, c, txt);
          return { g, tx, s: delay + i * 0.35 };
        });
        return { c, bar, rows };
      };
      const L = col(0, 'PROS', ok, d.pros, 0.4), R2 = col(cw + 40, 'CONS', bad, d.cons, 1.2);
      upd = (t) => [L, R2].forEach(cc => {
        cc.c.style.opacity = P(t, 0.2, 0.5); cc.bar.style.transform = `scaleX(${P(t, 0.3, 0.8, 'outCubic').toFixed(4)})`;
        cc.rows.forEach(r => {
          const a = P(t, r.s, 0.45, 'outBack');
          r.tx.style.opacity = P(t, r.s, 0.4);
          if (r.g.tick) r.g.t1.style.transform = `rotate(45deg) scale(${a.toFixed(4)})`;
          else { r.g.a.style.transform = `rotate(45deg) scale(${a.toFixed(4)})`; r.g.b.style.transform = `rotate(-45deg) scale(${a.toFixed(4)})`; }
        });
      });
    } else if (k === 'comparison-table') {
      const cA = 330, cB = (W2 - cA) / 2;
      const hl = el('div', { position: 'absolute', left: (cA + cB) + 'px', top: '200px', width: cB + 'px', height: '920px', boxSizing: 'border-box', borderRadius: '22px', background: `${C.accent}1f`, border: `2px solid ${C.accent}` }, body);
      const hA = el('div', { position: 'absolute', left: '0', top: '200px', width: cA + 'px', height: '110px', font: `700 42px ${F.mono}`, color: C.muted, letterSpacing: '.08em', display: 'flex', alignItems: 'center' }, body, 'FEATURE');
      const hB = el('div', { position: 'absolute', left: cA + 'px', top: '200px', width: cB + 'px', height: '110px', font: `800 46px ${F.display}`, color: C.text, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }, body, d.a);
      const hC = el('div', { position: 'absolute', left: (cA + cB) + 'px', top: '200px', width: cB + 'px', height: '110px', font: `800 46px ${F.display}`, color: C.text, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }, body, d.b);
      const rows = d.rows.map((r, i) => {
        const y = 340 + i * 150;
        const line = el('div', { position: 'absolute', left: '0', top: (y + 146) + 'px', width: W2 + 'px', height: '2px', background: C.lineSoft, transformOrigin: '0 50%' }, body);
        const kk = el('div', { position: 'absolute', left: '0', top: y + 'px', width: cA + 'px', height: '140px', font: `600 42px/1.2 ${F.display}`, color: C.text, display: 'flex', alignItems: 'center' }, body, r.k);
        const cells = [r.a, r.b].map((v, j) => {
          const x = cA + j * cB;
          if (v === 'yes' || v === 'no') {
            const g = glyph(body, x + cB / 2 - 40, y + 30, 80, v === 'yes' ? ok : bad, v === 'yes' ? 'tick' : 'cross');
            g.g.style.top = (y + 30) + 'px';
            return { g };
          }
          return { tx: el('div', { position: 'absolute', left: x + 'px', top: y + 'px', width: cB + 'px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 50px ${F.display}`, color: C.text, textAlign: 'center' }, body, v) };
        });
        return { line, kk, cells, s: 0.6 + i * 0.4 };
      });
      upd = (t) => {
        hl.style.opacity = P(t, 0.2, 0.5); hl.style.transform = `scaleY(${P(t, 0.2, 0.8, 'outExpo').toFixed(4)})`;
        hl.style.transformOrigin = '50% 0%';
        hl.style.opacity = P(t, 0.2, 0.5);
        hA.style.opacity = P(t, 0.1, 0.4); hB.style.opacity = P(t, 0.1, 0.4); hC.style.opacity = P(t, 0.1, 0.4);
        rows.forEach(r => {
          r.line.style.transform = `scaleX(${P(t, r.s, 0.8, 'outCubic').toFixed(4)})`;
          r.kk.style.opacity = P(t, r.s, 0.4);
          r.cells.forEach(c => {
            if (c.g) { const a = P(t, r.s + 0.2, 0.45, 'outBack'); if (c.g.tick) c.g.t1.style.transform = `rotate(45deg) scale(${a.toFixed(4)})`; else { c.g.a.style.transform = `rotate(45deg) scale(${a.toFixed(4)})`; c.g.b.style.transform = `rotate(-45deg) scale(${a.toFixed(4)})`; } }
            else c.tx.style.opacity = P(t, r.s + 0.2, 0.4);
          });
        });
      };
    } else if (k === 'process-flow') {
      const nodesPos = d.items.map((_, i) => ({ cx: i % 2 === 0 ? 75 : W2 - 75, cy: 300 + i * 220 }));
      const svg = `<svg width="${W2}" height="1200" viewBox="0 0 ${W2} 1200" style="position:absolute;left:0;top:0;overflow:visible">`
        + nodesPos.slice(0, -1).map((a, i) => { const b = nodesPos[i + 1]; return `<path class="cn" data-i="${i}" d="M${a.cx} ${a.cy + 75} C${a.cx} ${a.cy + 150}, ${b.cx} ${b.cy - 150}, ${b.cx} ${b.cy - 75}" pathLength="1" fill="none" stroke="${C.accent}" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 10px ${C.accent})"/>`; }).join('')
        + `</svg>`;
      const layer = el('div', { position: 'absolute', left: '0', top: '0', width: W2 + 'px', height: '1200px', pointerEvents: 'none' }, body, svg);
      const cns = [...layer.querySelectorAll('.cn')];
      const nodes = d.items.map((it, i) => {
        const pz = nodesPos[i];
        const c = el('div', { position: 'absolute', left: (pz.cx - 75) + 'px', top: (pz.cy - 75) + 'px', width: '150px', height: '150px', borderRadius: '50%', background: i === d.items.length - 1 ? C.accent : C.card, border: `4px solid ${C.accent}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 64px ${F.display}`, color: i === d.items.length - 1 ? C.ink : C.accent }, body, String(i + 1));
        const lx = i % 2 === 0 ? 190 : 0, lw = W2 - 190 - 0;
        const lab = el('div', { position: 'absolute', left: (i % 2 === 0 ? 190 : 0) + 'px', top: (pz.cy - 40) + 'px', width: (i % 2 === 0 ? W2 - 190 : W2 - 190) + 'px', textAlign: i % 2 === 0 ? 'left' : 'right' }, body);
        el('div', { font: `700 56px ${F.display}`, color: C.text }, lab, it.t);
        el('div', { font: `400 34px ${F.mono}`, color: C.muted, marginTop: '8px' }, lab, it.s || '');
        return { c, lab, s: 0.3 + i * 0.7 };
      });
      upd = (t) => {
        cns.forEach((c, i) => c.setAttribute('stroke-dashoffset', (1 - P(t, 0.9 + i * 0.7 + 0.2, 0.6, 'inOutCubic')).toFixed(4)));
        nodes.forEach(n => { n.c.style.transform = `scale(${P(t, n.s, 0.5, 'outBack').toFixed(4)})`; n.lab.style.opacity = P(t, n.s + 0.2, 0.5); });
      };
    } else if (k === 'map-callout') {
      const COLS = 24, ROWS = 13, CELL = 36, OY = 200;
      const pinsAt = [[6, 4], [15, 8], [20, 3]];
      const dots = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const dot = el('div', { position: 'absolute', left: (c * CELL + CELL / 2 - 4) + 'px', top: (OY + r * CELL + CELL / 2 - 4) + 'px', width: '8px', height: '8px', borderRadius: '50%', background: C.muted, opacity: 0 }, body);
        dots.push({ dot, s: 0.1 + (c + r) * 0.04 });
      }
      el('div', { position: 'absolute', left: '0', top: '684px', font: `400 30px ${F.mono}`, color: C.muted, letterSpacing: '.06em' }, body, d.note || '');
      const pins = pinsAt.map(([c, r], i) => {
        const x = c * CELL + CELL / 2, y = OY + r * CELL + CELL / 2;
        const ring = el('div', { position: 'absolute', left: (x - 40) + 'px', top: (y - 40) + 'px', width: '80px', height: '80px', borderRadius: '50%', border: `4px solid ${C.accent}`, boxSizing: 'border-box', opacity: 0 }, body);
        const pin = el('div', { position: 'absolute', left: (x - 30) + 'px', top: (y - 30) + 'px', width: '60px', height: '60px', borderRadius: '50%', background: C.accent, color: C.ink, font: `800 34px ${F.display}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }, body, String(i + 1));
        const it = d.items[i];
        const cd = card(body, 0, 740 + i * 170, W2, 150);
        el('div', { position: 'absolute', left: '40px', top: '28px', width: '150px', height: '94px', borderRadius: '18px', background: C.accent, color: C.ink, font: `800 48px ${F.display}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }, cd, String(i + 1));
        el('div', { position: 'absolute', left: '230px', top: '28px', font: `700 46px ${F.display}`, color: C.text }, cd, `${it.n}: ${it.v}`);
        el('div', { position: 'absolute', left: '230px', top: '92px', font: `400 32px ${F.mono}`, color: C.muted }, cd, it.l);
        return { ring, pin, cd, s: 1.8 + i * 0.9 };
      });
      upd = (t) => {
        dots.forEach(o => { o.dot.style.opacity = P(t, o.s, 0.3) * 0.9; });
        pins.forEach(pn => {
          pn.ring.style.opacity = (1 - P(t, pn.s, 1.2)) * 0.9; pn.ring.style.transform = `scale(${(1 + 1.2 * P(t, pn.s, 1.2, 'outCubic')).toFixed(3)})`;
          pn.pin.style.transform = `scale(${P(t, pn.s, 0.5, 'outBack').toFixed(4)})`;
          pn.cd.style.opacity = P(t, pn.s + 0.2, 0.5); pn.cd.style.transform = `translateY(${((1 - P(t, pn.s + 0.2, 0.8, 'outExpo')) * 50).toFixed(1)}px)`;
        });
      };
    } else if (k === 'bar-chart') {
      const BASE = 1000, MAXH = 620, BW = 120, GAP = (W2 - 80 - 5 * BW) / 4;
      const top = Math.max(...d.values) * 1.12;
      [0.25, 0.5, 0.75, 1].forEach(f => el('div', { position: 'absolute', left: '0', top: (BASE - MAXH * f) + 'px', width: W2 + 'px', height: '2px', background: C.lineSoft }, body));
      const bars = d.values.map((v, i) => {
        const x = i * (BW + GAP);
        const last = i === d.values.length - 1;
        const bar = el('div', { position: 'absolute', left: x + 'px', top: (BASE - MAXH * (v / top)) + 'px', width: BW + 'px', height: (MAXH * (v / top)) + 'px', borderRadius: '18px 18px 6px 6px', transformOrigin: '50% 100%', boxSizing: 'border-box',
          background: last ? `linear-gradient(180deg, ${C.accent}, ${C.accent}88)` : `linear-gradient(180deg, ${C.accent2}cc, ${C.accent2}33)`, boxShadow: last ? `0 0 70px ${C.accent}66` : 'none' }, body);
        const num = el('div', { position: 'absolute', left: (x - 40) + 'px', width: (BW + 80) + 'px', top: (BASE - MAXH * (v / top) - 84) + 'px', textAlign: 'center', font: `800 56px ${F.display}`, color: last ? C.accent : C.text }, body, '0');
        el('div', { position: 'absolute', left: (x - 40) + 'px', width: (BW + 80) + 'px', top: (BASE + 26) + 'px', textAlign: 'center', font: `500 34px ${F.mono}`, color: C.muted }, body, d.labels[i]);
        return { bar, num, v, s: 0.3 + i * 0.25 };
      });
      el('div', { position: 'absolute', left: '0', top: (BASE + 90) + 'px', font: `400 30px ${F.mono}`, color: C.muted }, body, d.unit || '');
      upd = (t) => bars.forEach(b => { b.bar.style.transform = `scaleY(${P(t, b.s, 1.3, 'outBack').toFixed(4)})`; b.num.textContent = Math.round(b.v * P(t, b.s + 0.7, 1.2, 'outExpo')).toLocaleString('en-US'); });
    } else if (k === 'line-trend') {
      const SW = W2, SH = 560, OY = 260, n = d.values.length;
      const mn = 30, mx = 80;
      const X = (i) => i * (SW / (n - 1)), Y = (v) => SH - (v - mn) / (mx - mn) * SH;
      const pts = d.values.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      const area = `0,${SH} ${pts} ${SW},${SH}`;
      const svg = `<svg width="${SW}" height="${SH + 40}" viewBox="0 0 ${SW} ${SH + 40}" style="position:absolute;left:0;top:${OY}px;overflow:visible">`
        + `<defs><linearGradient id="lg6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></linearGradient></defs>`
        + `<polygon class="ar" points="${area}" fill="url(#lg6)" opacity="0"/>`
        + `<polyline class="ln" points="${pts}" pathLength="1" fill="none" stroke="${C.accent}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 12px ${C.accent})"/>`
        + d.values.map((v, i) => `<circle class="dt" cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="13" fill="${C.bg0}" stroke="${C.accent}" stroke-width="6" opacity="0"/>`).join('')
        + d.labels.map((lb, i) => `<text x="${X(i).toFixed(1)}" y="${SH + 40}" text-anchor="${i === 0 ? 'start' : (i === n - 1 ? 'end' : 'middle')}" fill="${C.muted}" font-family="${F.mono}" font-size="30">${lb}</text>`).join('')
        + `</svg>`;
      const layer = el('div', { position: 'absolute', left: '0', top: '0', width: W2 + 'px', height: '1200px', pointerEvents: 'none' }, body, svg);
      const ln = layer.querySelector('.ln'), ar = layer.querySelector('.ar'), dts = [...layer.querySelectorAll('.dt')];
      const big = el('div', { position: 'absolute', left: '0', top: '200px', font: `800 150px/1 ${F.display}`, color: C.accent, letterSpacing: '-.03em' }, body, '0');
      el('div', { position: 'absolute', left: '0', top: '360px', font: `400 32px ${F.mono}`, color: C.muted }, body, d.unit || '');
      upd = (t) => {
        ln.setAttribute('stroke-dashoffset', (1 - P(t, 0.3, 2.2, 'inOutCubic')).toFixed(4));
        ar.setAttribute('opacity', P(t, 1.2, 1.2).toFixed(3));
        dts.forEach((c, i) => { c.setAttribute('opacity', P(t, 0.4 + i * 0.3, 0.3).toFixed(3)); });
        big.textContent = Math.round(d.values[n - 1] * P(t, 2.0, 1.2, 'outExpo'));
      };
    } else if (k === 'donut-share') {
      const R0 = 190, CIRC = 2 * Math.PI * R0;
      const svg = `<svg width="520" height="520" viewBox="0 0 520 520" style="position:absolute;left:200px;top:180px;overflow:visible">`
        + `<circle cx="260" cy="260" r="${R0}" fill="none" stroke="${C.lineSoft}" stroke-width="58"/>`
        + `<circle class="arc" cx="260" cy="260" r="${R0}" fill="none" stroke="${C.accent}" stroke-width="58" stroke-linecap="round" transform="rotate(-90 260 260)" stroke-dasharray="${CIRC.toFixed(2)}" stroke-dashoffset="${CIRC.toFixed(2)}" style="filter:drop-shadow(0 0 18px ${C.accent})"/></svg>`;
      const layer = el('div', { position: 'absolute', left: '0', top: '0', width: W2 + 'px', height: '1200px', pointerEvents: 'none' }, body, svg);
      const arc = layer.querySelector('.arc');
      const num = el('div', { position: 'absolute', left: '200px', top: '400px', width: '520px', textAlign: 'center', font: `800 130px/1 ${F.display}`, color: C.text, letterSpacing: '-.03em' }, body, '0%');
            const lg = card(body, 0, 800, W2, 300);
      const row = (y, col0, txt, v) => {
        el('div', { position: 'absolute', left: '44px', top: y + 'px', width: '36px', height: '36px', borderRadius: '50%', background: col0 }, lg);
        el('div', { position: 'absolute', left: '110px', top: (y - 6) + 'px', font: `600 46px ${F.display}`, color: C.text }, lg, txt);
        return el('div', { position: 'absolute', right: '44px', top: (y - 8) + 'px', font: `800 60px ${F.display}`, color: col0 }, lg, v);
      };
      const v1 = row(50, C.accent, d.label, '0%');
      const v2 = row(190, C.lineSoft, d.rest, '0%');
      upd = (t) => {
        const pr = P(t, 1.0, 1.8, 'inOutCubic');
        arc.setAttribute('stroke-dashoffset', (CIRC * (1 - pr * d.pct / 100)).toFixed(2));
        num.textContent = Math.round(d.pct * pr) + '%';
        v1.textContent = Math.round(d.pct * pr) + '%'; v2.textContent = Math.round((100 - d.pct) * pr) + '%';
        lg.style.opacity = P(t, 1.8, 0.6); lg.style.transform = `translateY(${((1 - P(t, 1.8, 0.8, 'outExpo')) * 40).toFixed(1)}px)`;
      };
    } else if (k === 'pictogram') {
      const COLS = 10, ROWS = 5, CW = 92;
      const icons = [];
      for (let i = 0; i < COLS * ROWS; i++) {
        const x = (i % COLS) * CW + 14, y = 220 + Math.floor(i / COLS) * 150;
        const base = el('div', { position: 'absolute', left: x + 'px', top: y + 'px', width: '64px', height: '120px' }, body);
        const hd1 = el('div', { position: 'absolute', left: '17px', top: '0', width: '30px', height: '30px', borderRadius: '50%', background: C.lineSoft }, base);
        el('div', { position: 'absolute', left: '4px', top: '38px', width: '56px', height: '76px', borderRadius: '28px 28px 10px 10px', background: C.lineSoft }, base);
        const on = el('div', { position: 'absolute', left: '0', top: '0', width: '64px', height: '120px', opacity: 0 }, base);
        el('div', { position: 'absolute', left: '17px', top: '0', width: '30px', height: '30px', borderRadius: '50%', background: C.accent }, on);
        el('div', { position: 'absolute', left: '4px', top: '38px', width: '56px', height: '76px', borderRadius: '28px 28px 10px 10px', background: C.accent }, on);
        icons.push({ on, s: 0.6 + i * 0.035 });
      }
      const big = el('div', { position: 'absolute', left: '0', top: '1000px', font: `800 150px/1 ${F.display}`, color: C.accent, letterSpacing: '-.03em' }, body, '0');
      el('div', { position: 'absolute', left: '330px', top: '1030px', font: `600 46px/1.25 ${F.display}`, color: C.text, width: '580px' }, body, `of every ${d.total} ${d.label}`);
      upd = (t) => { icons.forEach(c => { c.on.style.opacity = P(t, c.s, 0.25); }); big.textContent = Math.round(d.value * P(t, 1.0, 1.4, 'outExpo')); };
    } else if (k === 'quote-source') {
      const mark = el('div', { position: 'absolute', left: '-6px', top: '150px', font: `800 280px/1 ${F.display}`, color: C.accent }, body, '“');
      const q = el('div', { position: 'absolute', left: '0', top: '320px', width: W2 + 'px', font: `600 80px/1.22 ${F.display}`, color: C.text }, body);
      const qw = split(q, d.quote, 'word');
      const sb = card(body, 0, 1000, W2, 170);
      const sbar = el('div', { position: 'absolute', left: '0', top: '0', width: '12px', height: '100%', background: C.accent, borderRadius: '6px 0 0 6px', transformOrigin: '50% 0%' }, sb);
      el('div', { position: 'absolute', left: '52px', top: '32px', font: `700 50px ${F.display}`, color: C.text }, sb, d.source);
      el('div', { position: 'absolute', left: '52px', top: '102px', font: `400 32px ${F.mono}`, color: C.muted }, sb, d.date);
      const tick2 = glyph(sb, W2 - 130, 45, 80, ok, 'tick');
      upd = (t) => {
        mark.style.opacity = P(t, 0.3, 0.6); mark.style.transform = `translateY(${((1 - P(t, 0.3, 0.8, 'outExpo')) * 40).toFixed(1)}px)`;
        qw.forEach((w, i) => { const s = 0.6 + i * 0.07; w.style.opacity = P(t, s, 0.3); w.style.transform = `translateY(${((1 - P(t, s, 0.6, 'outCubic')) * 30).toFixed(1)}px)`; });
        sb.style.opacity = P(t, 2.8, 0.5); sbar.style.transform = `scaleY(${P(t, 2.8, 0.8, 'outCubic').toFixed(4)})`;
        tick2.t1.style.transform = `rotate(45deg) scale(${P(t, 3.4, 0.45, 'outBack').toFixed(4)})`;
      };
    } else if (k === 'summary') {
      const rows = d.items.map((txt, i) => {
        const y = 210 + i * 200;
        const num = el('div', { position: 'absolute', left: '0', top: y + 'px', font: `700 60px ${F.mono}`, color: C.accent, letterSpacing: '.04em' }, body, '0' + (i + 1));
        const tx = el('div', { position: 'absolute', left: '150px', top: (y + 4) + 'px', width: (W2 - 150) + 'px', font: `600 56px/1.22 ${F.display}`, color: C.text }, body, txt);
        return { num, tx, s: 0.4 + i * 0.7 };
      });
      const cd = card(body, 0, 840, W2, 300);
      const sw = el('div', { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', background: `${C.accent}33`, transformOrigin: '0 50%', borderRadius: '22px' }, cd);
      el('div', { position: 'absolute', left: '50px', top: '38px', font: `700 34px ${F.mono}`, color: C.accent, letterSpacing: '.14em' }, cd, 'THE TAKEAWAY');
      el('div', { position: 'absolute', left: '50px', top: '96px', width: (W2 - 100) + 'px', font: `800 70px/1.14 ${F.display}`, color: C.text }, cd, d.takeaway);
      upd = (t) => {
        rows.forEach(r => { r.tx.style.opacity = P(t, r.s, 0.5); r.tx.style.transform = `translateX(${((1 - P(t, r.s, 0.8, 'outExpo')) * 60).toFixed(1)}px)`; r.num.style.opacity = P(t, r.s, 0.4); });
        cd.style.opacity = P(t, 3.0, 0.5); sw.style.transform = `scaleX(${P(t, 3.2, 0.9, 'outCubic').toFixed(4)})`;
      };
    } else if (k === 'question-hook') {
      el('div', { position: 'absolute', left: '-20px', top: '170px', font: `800 420px/1 ${F.display}`, color: `${C.accent}33` }, body, '?');
      const q = el('div', { position: 'absolute', left: '0', top: '260px', width: W2 + 'px', font: `800 110px/1.08 ${F.display}`, color: C.text, letterSpacing: '-.02em' }, body);
      const qw = split(q, d.q, 'word');
      const lab = el('div', { position: 'absolute', left: '0', top: '820px', font: `700 36px ${F.mono}`, color: C.accent, letterSpacing: '.14em' }, body, 'SHORT ANSWER');
      const ab = el('div', { position: 'absolute', left: '0', top: '870px', width: '12px', height: '300px', background: C.accent, transformOrigin: '50% 0%' }, body);
      const an = el('div', { position: 'absolute', left: '44px', top: '870px', width: (W2 - 44) + 'px', font: `600 70px/1.25 ${F.display}`, color: C.text }, body);
      const aw = split(an, d.a, 'word');
      upd = (t) => {
        qw.forEach((w, i) => { const s = 0.2 + i * 0.09; w.style.opacity = P(t, s, 0.3); w.style.transform = `translateY(${((1 - P(t, s, 0.6, 'outBack')) * 50).toFixed(1)}px)`; });
        lab.style.opacity = P(t, 2.4, 0.4);
        ab.style.transform = `scaleY(${P(t, 2.6, 1.0, 'outCubic').toFixed(4)})`;
        aw.forEach((w, i) => { const s = 2.8 + i * 0.07; w.style.opacity = P(t, s, 0.3); w.style.transform = `translateY(${((1 - P(t, s, 0.6, 'outCubic')) * 26).toFixed(1)}px)`; });
      };
    } else if (k === 'number-reveal') {
      const n0 = parseFloat(String(d.value).replace(/[^0-9.]/g, '')) || 0;
      const cx = W2 / 2, cy = 560;
      const rings = [0, 1, 2].map(() => el('div', { position: 'absolute', left: (cx - 200) + 'px', top: (cy - 200) + 'px', width: '400px', height: '400px', borderRadius: '50%', border: `4px solid ${C.accent}`, boxSizing: 'border-box', opacity: 0 }, body));
      const big = el('div', { position: 'absolute', left: '0', top: (cy - 150) + 'px', width: W2 + 'px', textAlign: 'center', font: `800 240px/1 ${F.display}`, color: C.accent, letterSpacing: '-.04em', textShadow: orb ? `0 0 80px ${C.accent}88` : 'none' }, body, '0');
      el('div', { position: 'absolute', left: '0', top: (cy + 140) + 'px', width: W2 + 'px', textAlign: 'center', font: `600 56px/1.2 ${F.display}`, color: C.text }, body, d.unit);
      const nt = card(body, 0, 960, W2, 180);
      el('div', { position: 'absolute', left: '44px', top: '50px', width: (W2 - 88) + 'px', font: `500 40px/1.3 ${F.mono}`, color: C.muted }, nt, d.note);
      upd = (t) => {
        rings.forEach((r, i) => { const s = 0.2 + i * 0.5; const e = P(t, s, 1.8, 'outCubic'); r.style.opacity = (1 - e) * 0.7; r.style.transform = `scale(${(0.6 + e * 1.6).toFixed(3)})`; });
        big.textContent = Math.round(n0 * P(t, 1.0, 1.8, 'outExpo')).toLocaleString('en-US');
        nt.style.opacity = P(t, 2.8, 0.6); nt.style.transform = `translateY(${((1 - P(t, 2.8, 0.8, 'outExpo')) * 40).toFixed(1)}px)`;
      };
    } else if (k === 'ranking-top5') {
      const mx = Math.max(...d.items.map(i => i.v)) || 1;
      const rows = d.items.map((it, i) => {
        const y = 200 + i * 190;
        const c = card(body, 0, y, W2, 165);
        el('div', { position: 'absolute', left: '34px', top: '30px', font: `800 70px ${F.display}`, color: i === 0 ? C.accent : C.muted }, c, String(i + 1));
        el('div', { position: 'absolute', left: '150px', top: '28px', font: `700 46px ${F.display}`, color: C.text }, c, it.l);
        el('div', { position: 'absolute', right: '34px', top: '24px', font: `800 56px ${F.display}`, color: i === 0 ? C.accent : C.text }, c, it.v + '');
        const track = el('div', { position: 'absolute', left: '150px', top: '112px', width: (W2 - 190) + 'px', height: '22px', borderRadius: '11px', background: C.lineSoft }, c);
        const fill = el('div', { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', borderRadius: '11px', background: i === 0 ? C.accent : C.accent2, transformOrigin: '0 50%' }, track);
        return { c, fill, v: it.v / mx, s: 0.3 + i * 0.3 };
      });
      upd = (t) => rows.forEach(r => { r.c.style.opacity = P(t, r.s, 0.4); r.c.style.transform = `translateX(${((1 - P(t, r.s, 0.8, 'outExpo')) * 100).toFixed(1)}px)`; r.fill.style.transform = `scaleX(${(r.v * P(t, r.s + 0.3, 1.2, 'outCubic')).toFixed(4)})`; });
    } else if (k === 'glossary') {
      const pill = el('div', { position: 'absolute', left: '0', top: '230px', padding: '12px 26px', borderRadius: '30px', background: C.accent, color: C.ink, font: `800 34px ${F.mono}`, letterSpacing: '.12em' }, body, 'GLOSSARY');
      const term = el('div', { position: 'absolute', left: '0', top: '320px', font: `800 150px/1 ${F.display}`, color: C.text, letterSpacing: '-.03em' }, body, d.term);
      el('div', { position: 'absolute', left: '0', top: '500px', font: `400 36px ${F.mono}`, color: C.accent }, body, d.type);
      const cd = card(body, 0, 610, W2, 320);
      el('div', { position: 'absolute', left: '50px', top: '50px', width: (W2 - 100) + 'px', font: `600 58px/1.3 ${F.display}`, color: C.text }, cd, d.def);
      const ex = card(body, 0, 980, W2, 260);
      const exb = el('div', { position: 'absolute', left: '0', top: '0', width: '12px', height: '100%', background: C.accent2, borderRadius: '6px 0 0 6px', transformOrigin: '50% 0%' }, ex);
      el('div', { position: 'absolute', left: '50px', top: '38px', font: `700 34px ${F.mono}`, color: C.accent2, letterSpacing: '.12em' }, ex, 'EXAMPLE');
      el('div', { position: 'absolute', left: '50px', top: '96px', width: (W2 - 100) + 'px', font: `500 50px/1.3 ${F.display}`, color: C.text }, ex, d.example);
      upd = (t) => {
        pill.style.opacity = P(t, 0.1, 0.4); term.style.opacity = P(t, 0.3, 0.4); term.style.transform = `translateY(${((1 - P(t, 0.3, 0.8, 'outExpo')) * 40).toFixed(1)}px)`;
        cd.style.opacity = P(t, 1.2, 0.6); cd.style.transform = `translateY(${((1 - P(t, 1.2, 0.8, 'outExpo')) * 40).toFixed(1)}px)`;
        ex.style.opacity = P(t, 2.6, 0.6); exb.style.transform = `scaleY(${P(t, 2.6, 0.9, 'outCubic').toFixed(4)})`;
      };
    } else if (k === 'why-matters') {
      const tw3 = (W2 - 30) / 2;
      const tiles = d.items.map((it, i) => {
        const x = (i % 2) * (tw3 + 30), y = 210 + Math.floor(i / 2) * 470;
        const c = card(body, x, y, tw3, 430);
        el('div', { position: 'absolute', left: '40px', top: '44px', font: `800 60px ${F.mono}`, color: C.accent, letterSpacing: '.04em' }, c, '0' + (i + 1));
        el('div', { position: 'absolute', left: '40px', top: '150px', width: (tw3 - 80) + 'px', font: `800 62px/1.1 ${F.display}`, color: C.text }, c, it.h);
        el('div', { position: 'absolute', left: '40px', top: '290px', width: (tw3 - 80) + 'px', font: `500 38px/1.3 ${F.display}`, color: C.muted }, c, it.b);
        return { c, s: 0.3 + i * 0.35 };
      });
      upd = (t) => tiles.forEach(x => { x.c.style.opacity = P(t, x.s, 0.5); x.c.style.transform = `scale(${(0.9 + 0.1 * P(t, x.s, 0.8, 'outBack')).toFixed(4)})`; });
    } else if (k === 'source-bar') {
      const st = el('div', { position: 'absolute', left: '0', top: '230px', width: W2 + 'px', font: `600 76px/1.25 ${F.display}`, color: C.text, letterSpacing: '-.01em' }, body, d.statement);
      const sw2 = split(st, d.statement, 'word');
      const band = el('div', { position: 'absolute', left: '0', top: '1590px', width: W + 'px', height: '330px', background: C.card, boxSizing: 'border-box', padding: '48px 80px', borderTop: `3px solid ${C.accent}` }, root);
      el('div', { font: `700 32px ${F.mono}`, color: C.accent, letterSpacing: '.14em' }, band, 'SOURCE');
      el('div', { font: `800 56px ${F.display}`, color: C.text, marginTop: '12px' }, band, d.source);
      el('div', { font: `400 32px ${F.mono}`, color: C.muted, marginTop: '8px' }, band, d.date);
      el('div', { font: `500 30px/1.3 ${F.mono}`, color: C.muted, marginTop: '26px', opacity: 0.85 }, band, d.disclaimer);
      upd = (t) => {
        sw2.forEach((w, i) => { const s = 0.3 + i * 0.05; w.style.opacity = P(t, s, 0.3); w.style.transform = `translateY(${((1 - P(t, s, 0.6, 'outCubic')) * 22).toFixed(1)}px)`; });
        band.style.transform = `translateY(${((1 - P(t, 2.2, 0.9, 'outExpo')) * 160).toFixed(1)}px)`;
      };
    } else if (k === 'intro-title') {
      const kick = el('div', { position: 'absolute', left: '0', top: '420px', font: `700 40px ${F.mono}`, color: C.accent, letterSpacing: '.18em' }, body, d.kicker);
      const ti = el('div', { position: 'absolute', left: '0', top: '500px', width: W2 + 'px', font: `800 150px/0.98 ${F.display}`, color: C.text, letterSpacing: '-.035em' }, body);
      const tiw = split(ti, d.title, 'word');
      const rl = el('div', { position: 'absolute', left: '0', top: '900px', width: '100%', height: '6px', background: C.accent, transformOrigin: '0 50%' }, body);
      const sub = el('div', { position: 'absolute', left: '0', top: '940px', font: `500 50px ${F.display}`, color: C.muted }, body, d.sub);
      const ring = [0, 1].map(() => el('div', { position: 'absolute', left: (W2 / 2 - 260) + 'px', top: '1040px', width: '520px', height: '520px', borderRadius: '50%', border: `3px solid ${C.accent}`, boxSizing: 'border-box', opacity: 0 }, body));
      upd = (t) => {
        kick.style.opacity = P(t, 0.1, 0.4);
        tiw.forEach((w, i) => { const s = 0.2 + i * 0.12; w.style.opacity = P(t, s, 0.3); w.style.transform = `translateY(${((1 - P(t, s, 0.7, 'outExpo')) * 80).toFixed(1)}px)`; });
        rl.style.transform = `scaleX(${P(t, 0.9, 0.9, 'outExpo').toFixed(4)})`;
        sub.style.opacity = P(t, 1.3, 0.6);
        ring.forEach((r, i) => { const e = P(t, 1.6 + i * 0.6, 1.8, 'outCubic'); r.style.opacity = (1 - e) * 0.8; r.style.transform = `scale(${(0.5 + e).toFixed(3)})`; });
        title.style.opacity = 0;
      };
      title.style.display = 'none';
    } else if (k === 'outro-recap') {
      const rows = d.items.map((txt, i) => {
        const y = 230 + i * 230;
        const c = card(body, 0, y, W2, 190);
        const g = glyph(c, 40, 50, 90, ok, 'tick');
        el('div', { position: 'absolute', left: '170px', top: '50px', width: (W2 - 210) + 'px', font: `700 54px/1.2 ${F.display}`, color: C.text }, c, txt);
        return { c, g, s: 0.4 + i * 0.6 };
      });
      const note = el('div', { position: 'absolute', left: '0', top: '1000px', width: W2 + 'px', font: `400 36px/1.4 ${F.mono}`, color: C.muted }, body, d.note);
      upd = (t) => {
        rows.forEach(r => { r.c.style.opacity = P(t, r.s, 0.5); r.c.style.transform = `translateX(${((1 - P(t, r.s, 0.8, 'outExpo')) * 120).toFixed(1)}px)`; r.g.t1.style.transform = `rotate(45deg) scale(${P(t, r.s + 0.3, 0.45, 'outBack').toFixed(4)})`; });
        note.style.opacity = P(t, 3.2, 0.6);
      };
    } else if (k === 'chapter-divider') {
      const num = el('div', { position: 'absolute', left: '0', top: '150px', width: W2 + 'px', font: `800 420px/1 ${F.display}`, color: 'transparent', WebkitTextStroke: `4px ${C.accent}`, letterSpacing: '-.04em' }, body, d.num);
      const of = el('div', { position: 'absolute', left: '0', top: '620px', font: `700 40px ${F.mono}`, color: C.accent, letterSpacing: '.16em' }, body, d.of);
      const ti = el('div', { position: 'absolute', left: '0', top: '690px', width: W2 + 'px', font: `800 110px/1.02 ${F.display}`, color: C.text, letterSpacing: '-.02em' }, body);
      const tw4 = split(ti, d.title, 'word');
      title.style.display = 'none';
      const sub = el('div', { position: 'absolute', left: '0', top: '960px', font: `500 46px ${F.display}`, color: C.muted }, body, d.sub || '');
      const dots = [0, 1, 2].map(i => el('div', { position: 'absolute', left: (i * 60) + 'px', top: '1080px', width: i === 0 ? '90px' : '26px', height: '26px', borderRadius: '13px', background: i === 0 ? C.accent : C.lineSoft, transformOrigin: '0 50%' }, body));
      upd = (t) => {
        num.style.opacity = P(t, 0.1, 0.8); num.style.transform = `translateY(${((1 - P(t, 0.1, 1.0, 'outExpo')) * 120).toFixed(1)}px)`;
        of.style.opacity = P(t, 0.6, 0.5);
        tw4.forEach((w, i) => { const s = 0.8 + i * 0.1; w.style.opacity = P(t, s, 0.3); w.style.transform = `translateY(${((1 - P(t, s, 0.7, 'outBack')) * 60).toFixed(1)}px)`; });
        sub.style.opacity = P(t, 1.6, 0.6);
        dots.forEach((dd, i) => { dd.style.transform = `scaleX(${P(t, 2.0 + i * 0.2, 0.6, 'outBack').toFixed(4)})`; });
      };
    } else {
      throw new Error('unknown explainer kind ' + k);
    }
    const usesTitle = !(k === 'intro-title' || k === 'chapter-divider');
    if (!usesTitle) rule.style.display = 'none';
    return (t) => {
      bg(t); hd(t);
      rule.style.transform = `scaleX(${P(t, 0.1, 0.9, 'outExpo')})`;
      if (usesTitle) tw.forEach((w, i) => { const s = 0.15 + i * 0.07; w.style.opacity = P(t, s, 0.3); w.style.transform = `translate3d(0,${((1 - P(t, s, 0.7, 'outBack')) * 50).toFixed(1)}px,0)`; });
      upd(t);
    };
  },
};
