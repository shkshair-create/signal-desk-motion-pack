// Batch 7 explainer scenes, opaque. Five new layouts picked by the prop `kind`:
// faq, data-table, connector-flow, venn-overlap, layers-stack.
// Every batch 6 layout (templates/explainer-b6) is reused unchanged, so its count-up fix carries over.
// The prop `look` picks the plain brand look ("plain") or the soft glowing orb look ("orb").
// Portrait 1080x1920 draws the layout as designed. Landscape (1920x1080) and square (1080x1080) draw the
// same 1080x1920 layout as a centred card, scaled to fit, on a full-frame background.
// Every text field is editable through props. Example figures are placeholders to replace with sourced ones.
import { P, el, split } from '../../engine/runtime.js';
import b6 from '../explainer-b6/scene.js';

const NEW = {
  'faq': { title: 'Quick answers', items: [
    { q: 'Who can apply?', a: 'Anyone who has lived in the area for at least two years and has records to show it.' },
    { q: 'Is there a fee?', a: 'No. Submitting the form is free, and a review costs nothing.' },
    { q: 'When will I hear back?', a: 'Most replies arrive within 30 days. Complex cases can take longer.' },
    { q: 'Where can I get help?', a: 'The official helpline and the local advice centre both answer these questions.' }] },
  'data-table': { title: 'Key numbers', head: ['Year', 'Target', 'Result'],
    rows: [['2021', '40', '34'], ['2022', '42', '41'], ['2023', '45', '47'], ['2024', '48', '44'], ['2025', '50', '53']],
    note: 'Example figures. Replace with sourced numbers before publishing.' },
  'connector-flow': { title: 'Start to finish', steps: [
    { t: 'Check', s: 'Confirm you qualify' }, { t: 'Gather', s: 'Collect the records' },
    { t: 'Submit', s: 'Send the form online' }, { t: 'Receive', s: 'Wait for the decision' }] },
  'venn-overlap': { title: 'The overlap', a: { name: 'Renters', only: 'Deposit rules' }, b: { name: 'Owners', only: 'Mortgage help' },
    both: 'Shared rights', note: 'Example labels. Replace with facts you can source.' },
  'layers-stack': { title: 'The layers', layers: [
    { t: 'Top', s: 'What people see' }, { t: 'Middle', s: 'How it is run' }, { t: 'Base', s: 'The rules that apply' }, { t: 'Ground', s: 'The data behind it' }] },
};

// Full-frame orb background, the same soft glowing look as the batch 6 orb layouts.
function orbBg(c) {
  const { W, H, root, C } = c;
  el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', background: `radial-gradient(ellipse 110% 70% at 50% 0%, ${C.bg1} 0%, ${C.bg2} 45%, ${C.bg0} 100%)` }, root);
  const cfg = [[0.15, 0.22, 0.6, C.accent, 0.55, 0], [0.9, 0.5, 0.65, C.accent2, 0.42, 1.9], [0.35, 0.9, 0.52, C.accent, 0.4, 3.7], [0.82, 0.12, 0.4, C.accent2, 0.35, 5.1]];
  const hx = (a) => Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
  const nodes = cfg.map(([x, y, sc, col, a]) => { const s = Math.max(W, H) * sc; return el('div', { position: 'absolute', left: (x * W - s / 2) + 'px', top: (y * H - s / 2) + 'px', width: s + 'px', height: s + 'px', borderRadius: '50%',
    background: `radial-gradient(circle, ${col}${hx(a)} 0%, ${col}${hx(a * 0.35)} 35%, ${col}00 68%)`, filter: 'blur(10px)', mixBlendMode: 'screen' }, root); });
  return (t) => nodes.forEach((n, i) => { const ph = cfg[i][5]; n.style.transform = `translate3d(${(Math.sin(t * 0.45 + ph) * 60).toFixed(1)}px,${(Math.cos(t * 0.35 + ph) * 45).toFixed(1)}px,0)`; });
}

function plainBg(c) {
  const { W, H, root, C } = c;
  el('div', { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', background: `radial-gradient(ellipse 90% 80% at 50% 40%, ${C.bg1} 0%, ${C.bg0} 80%)` }, root);
  return () => {};
}

// Title, rule and the body box, in the 1080x1920 layout coordinates (same spot as batch 6).
function titleBlock(c, d) {
  const { C, F, root } = c;
  const body = el('div', { position: 'absolute', left: '80px', top: '400px', width: '920px', height: '1200px' }, root);
  const title = el('div', { font: `800 84px/1.04 ${F.display}`, color: C.text, letterSpacing: '-.02em' }, body);
  const tw = split(title, d.title || '', 'word');
  const rule = el('div', { position: 'absolute', left: '0', top: '130px', width: '100%', height: '3px', background: C.accent, transformOrigin: '0 50%' }, body);
  return { body, tw, rule };
}

function panel(c, orb, x, y, w, h, extra = {}) {
  const { C, root } = c;
  return el('div', Object.assign({ position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', boxSizing: 'border-box', borderRadius: '22px',
    background: orb ? `linear-gradient(160deg, ${C.text}22 0%, ${C.text}08 100%)` : C.card,
    border: `2px solid ${orb ? C.text + '2e' : C.lineSoft}` }, extra), root);
}

function buildNew(c, k, d, orb) {
  const { C, F, root, kit } = c;
  const bg = orb ? orbBg(c) : kit.background(c, { glow: 0.2 });
  const hd = kit.header(c, root, { right: d.date || '', s: 0.1 });
  const { tw, rule } = titleBlock(c, d);
  let upd = () => {};

  if (k === 'faq') {
    const items = d.items.map((it, i) => {
      const y = 560 + i * 270;
      const card = panel(c, orb, 80, y, 920, 250);
      el('div', { position: 'absolute', left: '32px', top: '34px', width: '64px', height: '64px', borderRadius: '50%', background: C.accent, color: C.bg0,
        font: `800 36px/64px ${F.display}`, textAlign: 'center' }, card, 'Q');
      el('div', { position: 'absolute', left: '124px', top: '36px', width: '760px', font: `800 46px/1.15 ${F.display}`, color: C.text }, card, it.q);
      const ans = el('div', { position: 'absolute', left: '124px', top: '116px', width: '760px', font: `500 34px/1.35 ${F.display}`, color: C.muted }, card, it.a);
      return { card, ans, s: 0.5 + i * 0.5 };
    });
    upd = (t) => items.forEach(r => {
      r.card.style.opacity = P(t, r.s, 0.4);
      r.card.style.transform = `translateY(${((1 - P(t, r.s, 0.7, 'outBack')) * 60).toFixed(1)}px)`;
      r.ans.style.opacity = P(t, r.s + 0.6, 0.5);
    });
  } else if (k === 'data-table') {
    const TW = 920, colW = TW / 3, HY = 560, RH = 110;
    el('div', { position: 'absolute', left: '80px', top: HY + 'px', width: TW + 'px', height: '70px', boxSizing: 'border-box', borderBottom: `2px solid ${C.accent}`, display: 'flex' }, root);
    d.head.forEach((h, c2) => el('div', { position: 'absolute', left: (80 + c2 * colW + 30) + 'px', top: (HY + 18) + 'px', width: colW + 'px', font: `600 28px ${F.mono}`, color: C.muted, textTransform: 'uppercase', letterSpacing: '.08em' }, root, h));
    const rows = d.rows.map((r, ri) => {
      const y = HY + 90 + ri * RH;
      const rowEl = el('div', { position: 'absolute', left: '80px', top: y + 'px', width: TW + 'px', height: (RH - 14) + 'px', boxSizing: 'border-box', borderRadius: '16px',
        background: orb ? `linear-gradient(90deg, ${C.text}1c, ${C.text}06)` : C.card, border: `2px solid ${orb ? C.text + '26' : C.lineSoft}` }, root);
      const cells = r.map((v, ci) => el('div', { position: 'absolute', left: (80 + ci * colW + 30) + 'px', top: (y + 20) + 'px', width: (colW - 40) + 'px', font: `800 50px ${F.display}`, color: ci === 2 && ri === d.rows.length - 1 ? C.accent : C.text }, root, v));
      const hl = ri === d.rows.length - 1 ? el('div', { position: 'absolute', left: (80 + 2 * colW + 8) + 'px', top: (y + 8) + 'px', width: (colW - 16) + 'px', height: (RH - 30) + 'px', borderRadius: '12px', background: C.accent, opacity: 0.18, transformOrigin: '0 50%' }, root) : null;
      return { rowEl, cells, hl, s: 0.6 + ri * 0.45 };
    });
    const note = el('div', { position: 'absolute', left: '80px', top: (HY + 90 + d.rows.length * RH + 40) + 'px', width: TW + 'px', font: `400 32px/1.35 ${F.mono}`, color: C.muted }, root, d.note || '');
    upd = (t) => {
      rows.forEach(r => {
        r.rowEl.style.opacity = P(t, r.s, 0.4);
        r.rowEl.style.transform = `translateX(${((1 - P(t, r.s, 0.7, 'outExpo')) * -60).toFixed(1)}px)`;
        r.cells.forEach(cl => { cl.style.opacity = P(t, r.s + 0.1, 0.4); });
        if (r.hl) r.hl.style.transform = `scaleX(${P(t, 3.4, 0.7, 'outExpo').toFixed(4)})`;
      });
      note.style.opacity = P(t, 3.6, 0.6);
    };
  } else if (k === 'connector-flow') {
    const cx = [320, 760, 320, 760], ys = [600, 880, 1160, 1440], NW = 440, NH = 170;
    let svg = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">`;
    for (let i = 0; i < 3; i++) {
      const x1 = cx[i], y1 = ys[i] + NH, x2 = cx[i + 1], y2 = ys[i + 1], ym = (y1 + y2) / 2;
      svg += `<path d="M${x1} ${y1} C${x1} ${ym} ${x2} ${ym} ${x2} ${y2}" fill="none" stroke="${C.accent}" stroke-width="6" stroke-linecap="round"/>`;
    }
    for (let i = 0; i < 3; i++) svg += `<circle r="12" fill="${C.accent}" opacity="0"/>`;
    const layer = el('div', { position: 'absolute', left: '0', top: '0', width: '1080px', height: '1920px', pointerEvents: 'none' }, root, svg);
    const paths = [...layer.querySelectorAll('path')], dots = [...layer.querySelectorAll('circle')];
    const lens = paths.map(p => p.getTotalLength());
    paths.forEach((p, i) => { p.setAttribute('stroke-dasharray', lens[i]); p.setAttribute('stroke-dashoffset', lens[i]); });
    const nodes = d.steps.slice(0, 4).map((st, i) => {
      const x = cx[i] - NW / 2, y = ys[i];
      const nd = panel(c, orb, x, y, NW, NH);
      el('div', { position: 'absolute', left: '28px', top: '50px', width: '60px', height: '60px', borderRadius: '50%', background: C.accent, color: C.bg0,
        font: `800 30px/60px ${F.display}`, textAlign: 'center' }, nd, String(i + 1));
      el('div', { position: 'absolute', left: '110px', top: '26px', width: '300px', font: `800 46px/1.1 ${F.display}`, color: C.text }, nd, st.t);
      el('div', { position: 'absolute', left: '110px', top: '98px', width: '300px', whiteSpace: 'nowrap', font: `500 23px/1.25 ${F.mono}`, color: C.muted }, nd, st.s);
      return { nd, s: 0.3 + i * 0.9 };
    });
    upd = (t) => {
      nodes.forEach(n => { n.nd.style.opacity = P(t, n.s, 0.4); n.nd.style.transform = `scale(${(0.9 + 0.1 * P(t, n.s, 0.7, 'outBack')).toFixed(4)})`; });
      paths.forEach((p, i) => {
        const s = 0.3 + i * 0.9 + 0.5;
        const pr = P(t, s, 0.7, 'inOutCubic');
        p.setAttribute('stroke-dashoffset', (lens[i] * (1 - pr)).toFixed(2));
        const pt = p.getPointAtLength(Math.max(0.001, lens[i] * pr));
        dots[i].setAttribute('cx', pt.x.toFixed(2)); dots[i].setAttribute('cy', pt.y.toFixed(2));
        dots[i].setAttribute('opacity', (P(t, s, 0.2) * (1 - P(t, s + 0.9, 0.4))).toFixed(3));
      });
    };
  } else if (k === 'venn-overlap') {
    const R = 230, ya = 1000, xa = 400, xb = 680;
    const circ = (x, col) => el('div', { position: 'absolute', left: (x - R) + 'px', top: (ya - R) + 'px', width: (2 * R) + 'px', height: (2 * R) + 'px', borderRadius: '50%', boxSizing: 'border-box',
      background: `radial-gradient(circle, ${col}55 0%, ${col}22 70%, ${col}10 100%)`, border: `3px solid ${col}cc`, mixBlendMode: 'screen' }, root);
    const A = circ(xa, C.accent), B = circ(xb, C.accent2);
    const nameA = el('div', { position: 'absolute', left: (xa - 200) + 'px', top: '640px', width: '400px', textAlign: 'center', font: `800 52px ${F.display}`, color: C.text }, root, d.a.name);
    const nameB = el('div', { position: 'absolute', left: (xb - 200) + 'px', top: '640px', width: '400px', textAlign: 'center', font: `800 52px ${F.display}`, color: C.text }, root, d.b.name);
    const onlyA = el('div', { position: 'absolute', left: (xa - R / 2 - 40) + 'px', top: (ya - 60) + 'px', width: '200px', textAlign: 'center', font: `600 36px/1.2 ${F.display}`, color: C.text }, root, d.a.only);
    const onlyB = el('div', { position: 'absolute', left: (xb + R / 2 - 160) + 'px', top: (ya - 60) + 'px', width: '200px', textAlign: 'center', font: `600 36px/1.2 ${F.display}`, color: C.text }, root, d.b.only);
    const both = el('div', { position: 'absolute', left: (540 - 90) + 'px', top: (ya - 60) + 'px', width: '180px', textAlign: 'center', font: `800 38px/1.15 ${F.display}`, color: C.accent }, root, d.both);
    const note = el('div', { position: 'absolute', left: '80px', top: '1380px', width: '920px', font: `400 32px/1.35 ${F.mono}`, color: C.muted }, root, d.note || '');
    upd = (t) => {
      A.style.opacity = P(t, 0.3, 0.5); A.style.transform = `scale(${(0.6 + 0.4 * P(t, 0.3, 1.0, 'outBack')).toFixed(4)})`;
      B.style.opacity = P(t, 0.8, 0.5); B.style.transform = `scale(${(0.6 + 0.4 * P(t, 0.8, 1.0, 'outBack')).toFixed(4)})`;
      [nameA, nameB].forEach((e, i) => { e.style.opacity = P(t, 1.5 + i * 0.2, 0.5); });
      [onlyA, onlyB, both].forEach((e, i) => { e.style.opacity = P(t, 2.2 + i * 0.25, 0.5); });
      note.style.opacity = P(t, 3.2, 0.6);
    };
  } else if (k === 'layers-stack') {
    const LX = 140, LW = 800, LH = 200;
    const spine = el('div', { position: 'absolute', left: '100px', top: '540px', width: '4px', height: (4 * 250 - 50 + LH - 200) + 'px', background: C.accent, transformOrigin: '50% 0' }, root);
    const layers = d.layers.slice(0, 4).map((ly, i) => {
      const y = 540 + i * 250;
      const box = panel(c, orb, LX, y, LW, LH, i === 0 ? { border: `3px solid ${C.accent}` } : {});
      el('div', { position: 'absolute', left: '40px', top: '38px', width: '720px', font: `800 46px/1.1 ${F.display}`, color: C.text }, box, ly.t);
      el('div', { position: 'absolute', left: '40px', top: '108px', width: '720px', font: `500 30px/1.25 ${F.mono}`, color: C.muted }, box, ly.s);
      return { box, s: 0.3 + i * 0.5 };
    });
    upd = (t) => {
      spine.style.transform = `scaleY(${P(t, 0.2, 2.2, 'inOutCubic').toFixed(4)})`;
      layers.forEach(l => {
        l.box.style.opacity = P(t, l.s, 0.4);
        l.box.style.transform = `translateY(${((1 - P(t, l.s, 0.8, 'outBack')) * -90).toFixed(1)}px)`;
      });
    };
  }

  return (t) => { bg(t); hd(t); rule.style.transform = `scaleX(${P(t, 0.1, 0.9, 'outExpo')})`;
    tw.forEach((w, i) => { const s = 0.15 + i * 0.07; w.style.opacity = P(t, s, 0.3); w.style.transform = `translate3d(0,${((1 - P(t, s, 0.7, 'outBack')) * 50).toFixed(1)}px,0)`; });
    upd(t); };
}

export default {
  id: 'explainer-b7', duration: 8, alpha: false, size: [1080, 1920],
  defaults: { kind: 'definition', look: 'plain', date: '24 DECEMBER 2026 • EXPLAINED', seed: 7 },
  build(ctx) {
    const k = ctx.P.kind || 'definition';
    const orb = ctx.P.look === 'orb';
    const framed = ctx.W !== 1080 || ctx.H !== 1920;
    let outer = null;
    let c = ctx;
    if (framed) {
      outer = orb ? orbBg(ctx) : plainBg(ctx);
      const s = Math.min(ctx.W / 1080, ctx.H / 1920);
      const card = el('div', { position: 'absolute', left: ((ctx.W - 1080 * s) / 2) + 'px', top: ((ctx.H - 1920 * s) / 2) + 'px', width: '1080px', height: '1920px',
        transform: `scale(${s})`, transformOrigin: '0 0', overflow: 'hidden', borderRadius: '44px', boxShadow: `0 0 0 4px ${ctx.C.text}1f, 0 40px 120px #00000080` }, ctx.root);
      c = Object.assign({}, ctx, { W: 1080, H: 1920, root: card });
    }
    const inner = NEW[k] ? buildNew(c, k, Object.assign({}, NEW[k], ctx.P), orb) : b6.build(c);
    if (!outer) return inner;
    return (t) => { outer(t); inner(t); };
  },
};
