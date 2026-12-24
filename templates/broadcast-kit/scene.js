// Batch 5 broadcast kit, vertical 1080x1920. One file; the prop `kind` picks the layout:
// bar-count, rank-bars, donut-share, line-trend, compare-rows, stat-glass, list-stagger,
// headline-orb, quote-orb (opaque, 8 s) and lower-third-glass (transparent, 6 s).
// Real animated charts: bars grow with overshoot and count up to their value; the donut
// draws each segment in turn; the line draws itself and its points pop in. Every text field
// is editable in props.json (defaults below are used when a field is missing).
import { P, el, split } from '../../engine/runtime.js';

const DEF = {
  'bar-count': { title: 'Monthly sign-ups', sub: 'Last four months', items: [{ l: 'SEP', v: 1200 }, { l: 'OCT', v: 1850 }, { l: 'NOV', v: 2300 }, { l: 'DEC', v: 3100 }], note: 'Up 158% since September' },
  'rank-bars': { title: 'Where the money went', sub: 'Share of the budget, by area', items: [{ l: 'Roads', v: 42, s: '%' }, { l: 'Schools', v: 27, s: '%' }, { l: 'Health', v: 18, s: '%' }, { l: 'Parks', v: 13, s: '%' }] },
  'donut-share': { title: 'Who responded', sub: 'Replies to the consultation', items: [{ l: 'Support', v: 58 }, { l: 'Oppose', v: 27 }, { l: 'Unsure', v: 15 }] },
  'line-trend': { title: 'Prices over the year', sub: 'Average monthly figure', points: [{ l: 'JAN', v: 40 }, { l: 'MAR', v: 46 }, { l: 'MAY', v: 44 }, { l: 'JUL', v: 52 }, { l: 'SEP', v: 58 }, { l: 'DEC', v: 63 }] },
  'compare-rows': { title: 'Before and after', sub: 'Three measures, one year apart', rows: [{ l: 'Average wait', a: 14, b: 9, u: ' days' }, { l: 'Applications', a: 820, b: 1190 }, { l: 'Errors logged', a: 48, b: 12 }] },
  'stat-glass': { title: 'The headline number', value: 73, suf: '%', label: 'of households reached', note: 'Source: the department survey' },
  'list-stagger': { title: 'Three things to know', items: ['The deadline is 31 January', 'You can apply online', 'Keep your receipts'] },
  'headline-orb': { title: 'The rules change next month', kicker: 'WHAT TO KNOW' },
  'quote-orb': { quote: 'We will publish the full figures once the review is complete.', by: 'Press office, 22 December 2026' },
  'lower-third-glass': { name: 'Amara Okafor', role: 'Reporter, Signal Desk' },
};

const fmt = (n, dec = 0) => Number(n).toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const dpOf = (n) => (String(n).split('.')[1] || '').length;

export default {
  id: 'broadcast-kit', duration: 8, alpha: true, size: [1080, 1920],
  defaults: { kind: 'bar-count', seed: 5 },
  build(ctx) {
    const { C, F, W, H, root, P: p, kit } = ctx;
    const k = p.kind || 'bar-count';
    const d = Object.assign({}, DEF[k] || DEF['bar-count'], p);
    const alphaKind = k === 'lower-third-glass';
    ctx.duration = alphaKind ? 6 : 8;
    const W2 = W - 160;
    let bgUpd = () => {};
    let upd = () => {};
    const ac = C.accent, ok = C.ok || C.accent, tx = C.text, mu = C.muted, card = C.card, ln = C.lineSoft;
    const glass = (parent, box, extra = {}) => el('div', Object.assign({ position: 'absolute', boxSizing: 'border-box', borderRadius: '28px', background: `linear-gradient(160deg, ${card}f2 0%, ${card}b3 100%)`, border: `2px solid ${ln}`, boxShadow: '0 30px 70px rgba(0,0,0,.38), inset 0 2px 0 rgba(255,255,255,.10)' }, box, extra), parent);

    if (!alphaKind) {
      bgUpd = kit.background(ctx, { glow: k === 'headline-orb' || k === 'quote-orb' ? 0.32 : 0.18 });
      if (k !== 'headline-orb' && k !== 'quote-orb') kit.header(ctx, root, { right: p.date || '23 DECEMBER 2026 • EXPLAINED', s: 0.1 });
    }
    const body = el('div', { position: 'absolute', left: '80px', top: alphaKind ? '0px' : '440px', width: W2 + 'px', height: alphaKind ? H + 'px' : '1200px' }, root);

    // Shared title block (opaque layouts): word reveal and an accent rule.
    const titleBlock = () => {
      if (alphaKind) return [];
      const title = el('div', { position: 'absolute', left: '0', top: '0', width: W2 + 'px', font: `800 ${Math.min(96, Math.floor(920 / (((d.title||"").length) * 0.54)))}px/1.04 ${F.display}`, color: tx, letterSpacing: '-.02em', whiteSpace: 'nowrap' }, body);
      const tw = split(title, d.title || '', 'word');
      const rule = el('div', { position: 'absolute', left: '0', top: '150px', width: W2 + 'px', height: '3px', background: ac, transformOrigin: '0 50%' }, body);
      const sub = el('div', { position: 'absolute', left: '0', top: '176px', font: `500 40px ${F.mono}`, color: mu, letterSpacing: '.04em' }, body, d.sub || '');
      return [(t) => {
        tw.forEach((w, i) => { const s = 0.1 + i * 0.08; w.style.opacity = P(t, s, 0.35); w.style.transform = `translateY(${(1 - P(t, s, 0.6, 'outCubic')) * 36}px)`; });
        rule.style.transform = `scaleX(${P(t, 0.5, 0.8, 'outExpo')})`;
        sub.style.opacity = P(t, 0.8, 0.5);
      }];
    };
    const tBlocks = k === 'headline-orb' || k === 'quote-orb' || alphaKind ? [] : titleBlock();
    const note = (txt, top, s = 4.6) => {
      const c = glass(body, { left: '0', top: top + 'px', width: W2 + 'px', height: '150px', padding: '28px 40px' });
      el('div', { font: `500 30px ${F.mono}`, color: mu, letterSpacing: '.12em' }, c, 'THE TAKEAWAY');
      el('div', { font: `700 50px/1.2 ${F.display}`, color: tx, marginTop: '14px' }, c, txt);
      return (t) => { c.style.opacity = P(t, s, 0.6); c.style.transform = `translateY(${((1 - P(t, s, 0.8, 'outExpo')) * 40).toFixed(1)}px)`; };
    };

    if (k === 'bar-count') {
      const items = d.items, n = items.length, max = Math.max(...items.map(i => i.v), 1);
      const slot = W2 / n, bw = Math.min(190, slot * 0.6), base = 920, MAXH = 520;
      for (let g = 1; g <= 3; g++) el('div', { position: 'absolute', left: '0', top: (base - MAXH * g / 3) + 'px', width: W2 + 'px', height: '2px', background: ln, opacity: 0.6 }, body);
      const bars = items.map((it, i) => {
        const cx = slot * i + slot / 2;
        const hot = i === n - 1;
        const bar = el('div', { position: 'absolute', left: (cx - bw / 2) + 'px', top: (base - MAXH * it.v / max) + 'px', width: bw + 'px', height: (MAXH * it.v / max) + 'px', transformOrigin: '50% 100%', boxSizing: 'border-box', borderRadius: '20px 20px 6px 6px',
          background: hot ? `linear-gradient(180deg, ${ac} 0%, ${ac}bb 60%, ${ac}40 100%)` : `linear-gradient(180deg, ${mu}aa 0%, ${card} 100%)`, border: `2px solid ${hot ? ac : ln}`, boxShadow: hot ? `0 0 80px ${ac}66` : 'none' }, body);
        const val = el('div', { position: 'absolute', left: (cx - slot / 2) + 'px', width: slot + 'px', top: (base - MAXH * it.v / max - 96) + 'px', textAlign: 'center', font: `800 ${n > 3 ? 74 : 88}px/1 ${F.display}`, color: hot ? ac : tx, letterSpacing: '-.03em' }, body, '0');
        const lab = el('div', { position: 'absolute', left: (cx - slot / 2) + 'px', width: slot + 'px', top: (base + 26) + 'px', textAlign: 'center', font: `600 36px ${F.mono}`, color: hot ? tx : mu, letterSpacing: '.06em' }, body, it.l);
        return { bar, val, lab, it, s: 0.5 + i * 0.28, hot };
      });
      const nt = note(d.note || `Up ${Math.round((items[n - 1].v / items[0].v - 1) * 100)}% since ${items[0].l}`, 1000);
      upd = (t) => {
        bars.forEach(b => {
          b.bar.style.transform = `scaleY(${P(t, b.s, 1.2, 'outBack').toFixed(4)})`;
          b.val.textContent = fmt(b.it.v * P(t, b.s + 0.7, 1.5, 'outExpo'));
          b.lab.style.opacity = P(t, b.s + 0.2, 0.5);
        });
        nt(t);
      };
    } else if (k === 'rank-bars') {
      const items = d.items, max = Math.max(...items.map(i => i.v), 1);
      const rows = items.map((it, i) => {
        const y = 260 + i * 180;
        const lab = el('div', { position: 'absolute', left: '0', top: y + 'px', font: `600 56px ${F.display}`, color: i === 0 ? tx : mu }, body, it.l);
        const val = el('div', { position: 'absolute', right: '0', top: y + 'px', width: '260px', textAlign: 'right', font: `800 66px/1 ${F.display}`, color: i === 0 ? ac : tx }, body, '0');
        const track = el('div', { position: 'absolute', left: '0', top: (y + 100) + 'px', width: W2 + 'px', height: '40px', borderRadius: '20px', background: `${ln}88` }, body);
        const fill = el('div', { position: 'absolute', left: '0', top: '0', width: (W2 * it.v / max) + 'px', height: '100%', borderRadius: '20px', background: `linear-gradient(90deg, ${ac}66, ${ac})`, boxShadow: `0 0 40px ${ac}66`, transformOrigin: '0 50%', transform: 'scaleX(0)' }, track);
        return { lab, val, fill, it, s: 0.4 + i * 0.22 };
      });
      const nt = note(`${items[0].l} takes the largest share`, 1010);
      upd = (t) => {
        rows.forEach(r => {
          const pr = P(t, r.s, 1.4, 'outExpo');
          r.fill.style.transform = `scaleX(${pr.toFixed(4)})`;
          r.val.textContent = fmt(r.it.v * P(t, r.s + 0.7, 1.4, 'outExpo')) + (r.it.s || '');
          r.lab.style.opacity = P(t, r.s, 0.4);
        });
        nt(t);
      };
    } else if (k === 'donut-share') {
      const items = d.items, total = items.reduce((a, b) => a + b.v, 0) || 1;
      const R = 250, SW = 84, Cc = 2 * Math.PI * R;
      const cx = 460, cy = 300;
      let cum = 0;
      const colors = [ac, ok, mu];
      const segs = items.map((it, i) => {
        const frac = it.v / total, off = cum; cum += frac;
        return { frac, off, col: colors[i % colors.length], it, s: 0.4 + i * 0.5 };
      });
      const svg = `<svg width="${W2}" height="640" viewBox="0 0 ${W2} 640" style="position:absolute;left:0;top:0;overflow:visible">`
        + `<circle cx="${cx}" cy="${cy + 20}" r="${R}" fill="none" stroke="${ln}88" stroke-width="${SW}"/>`
        + segs.map((s, i) => `<circle class="sg" data-i="${i}" cx="${cx}" cy="${cy + 20}" r="${R}" fill="none" stroke="${s.col}" stroke-width="${SW}" stroke-dasharray="0 ${Cc.toFixed(2)}" stroke-dashoffset="${(-s.off * Cc).toFixed(2)}" transform="rotate(-90 ${cx} ${cy + 20})" style="filter:drop-shadow(0 0 16px ${s.col}66)"/>`).join('')
        + '</svg>';
      const ringWrap = el('div', { position: 'absolute', left: '0', top: '260px', width: W2 + 'px', height: '640px' }, body, svg);
      const sgs = [...ringWrap.querySelectorAll('.sg')];
      const big = el('div', { position: 'absolute', left: (cx - 200) + 'px', width: '400px', top: (cy + 20 - 80 + 260) + 'px', textAlign: 'center', font: `800 110px/1 ${F.display}`, color: tx, letterSpacing: '-.03em' }, body, '0%');
      const bigLab = el('div', { position: 'absolute', left: (cx - 200) + 'px', width: '400px', top: (cy + 20 + 50 + 260) + 'px', textAlign: 'center', font: `500 34px ${F.mono}`, color: mu, letterSpacing: '.06em' }, body, (items[0].l || '').toUpperCase());
      const legend = segs.map((s, i) => {
        const y = 960 + i * 110;
        const row = el('div', { position: 'absolute', left: '0', top: y + 'px', width: W2 + 'px', height: '90px', display: 'flex', alignItems: 'center', gap: '28px', font: `600 50px ${F.display}`, color: tx }, body);
        el('div', { width: '34px', height: '34px', borderRadius: '50%', background: s.col, boxShadow: `0 0 30px ${s.col}` }, row);
        el('div', { flex: '1' }, row, s.it.l);
        const v = el('div', { font: `800 60px ${F.display}`, color: s.col }, row, '0%');
        return { row, v, s, pc: Math.round(s.frac * 100) };
      });
      upd = (t) => {
        segs.forEach((s, i) => {
          const pr = P(t, s.s, 1.2, 'outCubic');
          sgs[i].setAttribute('stroke-dasharray', `${(s.frac * Cc * pr).toFixed(2)} ${Cc.toFixed(2)}`);
        });
        const lead = segs[0];
        big.textContent = Math.round(lead.frac * 100 * P(t, 1.0, 1.4, 'outExpo')) + '%';
        bigLab.textContent = (lead.it.l || '').toUpperCase();
        legend.forEach(l => { l.row.style.opacity = P(t, l.s.s + 0.3, 0.5); l.row.style.transform = `translateX(${((1 - P(t, l.s.s + 0.3, 0.7, 'outExpo')) * 50).toFixed(1)}px)`; l.v.textContent = Math.round(l.pc * P(t, l.s.s + 0.4, 1.1, 'outExpo')) + '%'; });
      };
    } else if (k === 'line-trend') {
      const pts = d.points, n = pts.length;
      const mn = Math.min(...pts.map(q => q.v)) * 0.9, mx = Math.max(...pts.map(q => q.v)) * 1.05;
      const LH = 640, LT = 300;
      const xy = pts.map((q, i) => [i * (W2 / (n - 1)), LH - (q.v - mn) / (mx - mn) * LH]);
      const path = xy.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
      const area = `${path} L${W2} ${LH} L0 ${LH} Z`;
      const svg = `<svg width="${W2}" height="${LH + 20}" viewBox="0 0 ${W2} ${LH + 20}" style="position:absolute;left:0;top:${LT}px;overflow:visible">`
        + `<defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${ac}" stop-opacity=".45"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></linearGradient></defs>`
        + [0, 1, 2, 3].map(g => `<line x1="0" x2="${W2}" y1="${LH * g / 3}" y2="${LH * g / 3}" stroke="${ln}" stroke-width="2" opacity=".6"/>`).join('')
        + `<path class="ar" d="${area}" fill="url(#lg)" opacity="0"/>`
        + `<path class="ln" d="${path}" pathLength="1" fill="none" stroke="${ac}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 16px ${ac})"/>`
        + '</svg>';
      const lw = el('div', { position: 'absolute', left: '0', top: '0', width: W2 + 'px', height: '1200px' }, body, svg);
      const lnEl = lw.querySelector('.ln'), arEl = lw.querySelector('.ar');
      const dots = xy.map((q, i) => {
        const dot = el('div', { position: 'absolute', left: (q[0] - 22) + 'px', top: (LT + q[1] - 22) + 'px', width: '44px', height: '44px', borderRadius: '50%', background: i === n - 1 ? ac : C.bg0, border: `6px solid ${ac}`, boxSizing: 'border-box', boxShadow: `0 0 30px ${ac}88` }, body);
        const lab = el('div', { position: 'absolute', left: (q[0] - 100) + 'px', width: '200px', top: (LT + LH + 50) + 'px', textAlign: 'center', font: `600 36px ${F.mono}`, color: i === n - 1 ? tx : mu, letterSpacing: '.06em' }, body, pts[i].l);
        return { dot, lab, s: 0.5 + i * 0.3 };
      });
      const last = el('div', { position: 'absolute', left: '0', top: '236px', width: '400px', textAlign: 'left', font: `800 150px/1 ${F.display}`, color: ac, letterSpacing: '-.03em' }, body, '0');
      const nt = note(`Up ${Math.round((pts[n - 1].v / pts[0].v - 1) * 100)}% over the year`, 1040, 3.8);
      upd = (t) => {
        lnEl.setAttribute('stroke-dasharray', '1 1');
        lnEl.setAttribute('stroke-dashoffset', (1 - P(t, 0.4, 2.4, 'inOutCubic')).toFixed(4));
        arEl.setAttribute('opacity', P(t, 1.6, 1.2).toFixed(3));
        dots.forEach(dd => { dd.dot.style.transform = `scale(${P(t, dd.s, 0.6, 'overshoot').toFixed(4)})`; dd.lab.style.opacity = P(t, dd.s, 0.4); });
        last.textContent = fmt(pts[n - 1].v * P(t, 2.2, 1.2, 'outExpo'));
        nt(t);
      };
    } else if (k === 'compare-rows') {
      const rows = d.rows.map((r, i) => {
        const y = 280 + i * 260;
        const c = glass(body, { left: '0', top: y + 'px', width: W2 + 'px', height: '220px', padding: '26px 40px' });
        el('div', { position: 'absolute', left: '40px', top: '26px', font: `600 44px ${F.display}`, color: mu }, c, r.l);
        const up = r.b >= r.a;
        const pc = r.a ? Math.round((r.b / r.a - 1) * 1000) / 10 : 0;
        const a = el('div', { position: 'absolute', left: '40px', top: '98px', font: `700 76px/1 ${F.display}`, color: mu }, c, fmt(r.a) + (r.u || ''));
        const arrow = el('div', { position: 'absolute', left: '360px', top: '108px', width: '150px', height: '6px', background: ac, borderRadius: '3px', transformOrigin: '0 50%', transform: 'scaleX(0)' }, c);
        el('div', { position: 'absolute', left: '496px', top: '86px', width: '0', height: '0', borderLeft: `26px solid ${ac}`, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', opacity: '0' }, c);
        const b = el('div', { position: 'absolute', left: '560px', top: '98px', font: `800 84px/1 ${F.display}`, color: tx }, c, '0');
        const pill = el('div', { position: 'absolute', right: '40px', top: '26px', padding: '10px 26px', borderRadius: '40px', background: up ? ok : ac, color: C.ink, font: `800 40px ${F.display}`, opacity: '0', transform: 'scale(.6)' }, c, `${up ? '+' : '−'}${Math.abs(pc)}%`);
        return { c, b, arrow, pill, r, s: 0.4 + i * 0.7, a, pc, up };
      });
      upd = (t) => {
        rows.forEach(rw => {
          rw.c.style.opacity = P(t, rw.s, 0.5); rw.c.style.transform = `translateY(${((1 - P(t, rw.s, 0.8, 'outExpo')) * 40).toFixed(1)}px)`;
          rw.arrow.style.transform = `scaleX(${P(t, rw.s + 0.5, 0.6, 'inOutCubic').toFixed(4)})`;
          rw.b.textContent = fmt(rw.r.b * P(t, rw.s + 0.9, 1.1, 'outExpo')) + (rw.r.u || '');
          rw.pill.style.opacity = P(t, rw.s + 1.6, 0.3);
          rw.pill.style.transform = `scale(${(0.6 + 0.4 * P(t, rw.s + 1.6, 0.6, 'outBack')).toFixed(4)})`;
        });
      };
    } else if (k === 'stat-glass') {
      const big = glass(body, { left: '0', top: '300px', width: W2 + 'px', height: '760px', padding: '60px 40px', textAlign: 'center' });
      const dp = dpOf(d.value);
      const ringR = 230, rc = 2 * Math.PI * ringR;
      const ring = `<svg width="${W2}" height="760" viewBox="0 0 ${W2} 760" style="position:absolute;left:0;top:0"><circle cx="${W2 / 2}" cy="380" r="${ringR}" fill="none" stroke="${ln}" stroke-width="22"/><circle class="rg" cx="${W2 / 2}" cy="380" r="${ringR}" fill="none" stroke="${ac}" stroke-width="22" stroke-linecap="round" stroke-dasharray="0 ${rc.toFixed(1)}" transform="rotate(-90 ${W2 / 2} 380)" style="filter:drop-shadow(0 0 18px ${ac})"/></svg>`;
      const rw2 = el('div', { position: 'absolute', left: '0', top: '0', width: W2 + 'px', height: '760px', pointerEvents: 'none' }, big, ring);
      const rg = rw2.querySelector('.rg');
      const val = el('div', { position: 'absolute', left: '0', top: '230px', width: W2 + 'px', font: `800 230px/1 ${F.display}`, color: tx, letterSpacing: '-.04em' }, big, '0');
      const suf = el('span', { font: `800 120px ${F.display}`, color: ac, marginLeft: '8px' }, val, d.suf || '');
      const lbl = el('div', { position: 'absolute', left: '0', top: '520px', width: W2 + 'px', font: `600 54px/1.2 ${F.display}`, color: tx }, big, d.label || '');
      const share = Math.min(1, (d.value || 0) / (d.suf === '%' ? 100 : Math.max(d.value, 1)));
      const nt = note(d.note || '', 1140, 4.0);
      upd = (t) => {
        const v = Number(d.value) * P(t, 0.3, 1.6, 'outExpo');
        val.firstChild.nodeValue = fmt(v, dp);
        rg.setAttribute('stroke-dasharray', `${(rc * share * P(t, 0.3, 1.8, 'outCubic')).toFixed(2)} ${rc.toFixed(1)}`);
        lbl.style.opacity = P(t, 1.2, 0.6);
        big.style.opacity = P(t, 0.1, 0.4); big.style.transform = `scale(${(0.96 + 0.04 * P(t, 0.1, 0.8, 'outCubic')).toFixed(4)})`;
        nt(t);
      };
      void suf;
    } else if (k === 'list-stagger') {
      const rows = d.items.map((txt, i) => {
        const y = 300 + i * 230;
        const r = glass(body, { left: '0', top: y + 'px', width: W2 + 'px', height: '185px', padding: '0 40px', display: 'flex', alignItems: 'center', gap: '36px' });
        el('div', { font: `800 66px ${F.mono}`, color: ac, width: '90px' }, r, String(i + 1).padStart(2, '0'));
        el('div', { flex: '1', font: `600 56px/1.15 ${F.display}`, color: tx }, r, txt);
        const chk = el('div', { width: '64px', height: '64px', borderRadius: '50%', background: ok, boxShadow: `0 0 36px ${ok}88`, color: C.ink, font: `800 44px/64px ${F.display}`, textAlign: 'center' }, r, '✓');
        return { r, chk, s: 0.5 + i * 0.6 };
      });
      upd = (t) => {
        rows.forEach(rw => { rw.r.style.opacity = P(t, rw.s, 0.5); rw.r.style.transform = `translateX(${((1 - P(t, rw.s, 0.8, 'outExpo')) * 160).toFixed(1)}px)`; rw.chk.style.transform = `scale(${P(t, rw.s + 0.5, 0.5, 'overshoot').toFixed(4)})`; });
      };
    } else if (k === 'headline-orb' || k === 'quote-orb') {
      // Soft orbs drift behind the type; words resolve from blur.
      const orbs = [0, 1, 2, 3].map(i => el('div', { position: 'absolute', left: (120 + i * 230) + 'px', top: (420 + (i % 2) * 700) + 'px', width: (520 + i * 60) + 'px', height: (520 + i * 60) + 'px', borderRadius: '50%', background: `radial-gradient(circle, ${[ac, ok, tx, ac][i]}${i === 2 ? '44' : '77'} 0%, transparent 68%)`, filter: 'blur(14px)', mixBlendMode: 'screen' }, root));
      if (k === 'headline-orb') {
        const kick = el('div', { position: 'absolute', left: '80px', top: '700px', font: `600 40px ${F.mono}`, color: ac, letterSpacing: '.14em' }, root, d.kicker || '');
        const hb = el('div', { position: 'absolute', left: '80px', top: '790px', width: W2 + 'px', font: `800 150px/1.02 ${F.display}`, color: tx, letterSpacing: '-.035em' }, root);
        const hw = split(hb, d.title || '', 'word');
        upd = (t) => {
          orbs.forEach((o, i) => { o.style.transform = `translate3d(${(Math.sin(t * 0.6 + i) * 60).toFixed(1)}px,${(Math.cos(t * 0.5 + i * 1.3) * 50).toFixed(1)}px,0) scale(${(1 + 0.06 * Math.sin(t + i)).toFixed(3)})`; o.style.opacity = P(t, 0.1 + i * 0.1, 1.0); });
          kick.style.opacity = P(t, 0.2, 0.5);
          hw.forEach((w, i) => { const s = 0.4 + i * 0.12; const pr = P(t, s, 0.7, 'outCubic'); w.style.opacity = pr; w.style.filter = `blur(${((1 - pr) * 14).toFixed(2)}px)`; w.style.transform = `translateY(${((1 - P(t, s, 0.9, 'overshoot')) * 60).toFixed(1)}px)`; });
        };
      } else {
        const mark = el('div', { position: 'absolute', left: '60px', top: '380px', font: `800 340px/1 ${F.display}`, color: ac }, root, '“');
        const qb = el('div', { position: 'absolute', left: '80px', top: '640px', width: W2 + 'px', font: `600 96px/1.16 ${F.display}`, color: tx, letterSpacing: '-.02em' }, root);
        const qw = split(qb, d.quote || '', 'word');
        const by = el('div', { position: 'absolute', left: '80px', top: '1330px', font: `500 42px ${F.mono}`, color: mu, letterSpacing: '.04em' }, root, d.by || '');
        upd = (t) => {
          orbs.forEach((o, i) => { o.style.transform = `translate3d(${(Math.sin(t * 0.6 + i) * 60).toFixed(1)}px,${(Math.cos(t * 0.5 + i * 1.3) * 50).toFixed(1)}px,0) scale(${(1 + 0.06 * Math.sin(t + i)).toFixed(3)})`; o.style.opacity = P(t, 0.1 + i * 0.1, 1.0); });
          mark.style.opacity = P(t, 0.3, 0.6); mark.style.transform = `translateY(${((1 - P(t, 0.3, 0.9, 'outExpo')) * 50).toFixed(1)}px)`;
          qw.forEach((w, i) => { const s = 0.6 + i * 0.09; const pr = P(t, s, 0.6, 'outCubic'); w.style.opacity = pr; w.style.filter = `blur(${((1 - pr) * 10).toFixed(2)}px)`; w.style.transform = `translateY(${((1 - P(t, s, 0.8, 'overshoot')) * 30).toFixed(1)}px)`; });
          by.style.opacity = P(t, 3.6, 0.7);
        };
      }
    } else if (k === 'lower-third-glass') {
      // Transparent layer: a glass bar sweeps in at the lower third and holds.
      const BY = 1420, BH = 230;
      const bar = el('div', { position: 'absolute', left: '80px', top: BY + 'px', width: W2 + 'px', height: BH + 'px', borderRadius: '24px', background: `linear-gradient(90deg, ${card}f5 0%, ${card}d9 70%, ${card}99 100%)`, border: `2px solid ${ln}`, boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(0,0,0,.45)', transformOrigin: '0 50%', overflow: 'hidden' }, root);
      const tick = el('div', { position: 'absolute', left: '0', top: '0', width: '14px', height: '100%', background: ac, transformOrigin: '50% 0%' }, bar);
      const nm = el('div', { position: 'absolute', left: '60px', top: '40px', font: `800 84px/1 ${F.display}`, color: tx, letterSpacing: '-.02em' }, bar, d.name || '');
      const rl = el('div', { position: 'absolute', left: '60px', top: '150px', font: `600 40px ${F.mono}`, color: ac, letterSpacing: '.06em' }, bar, (d.role || '').toUpperCase());
      upd = (t) => {
        bar.style.transform = `scaleX(${P(t, 0.1, 0.7, 'outExpo').toFixed(4)})`;
        tick.style.transform = `scaleY(${P(t, 0.4, 0.5, 'outCubic').toFixed(4)})`;
        nm.style.opacity = P(t, 0.6, 0.4); nm.style.transform = `translateX(${((1 - P(t, 0.6, 0.7, 'outExpo')) * -60).toFixed(1)}px)`;
        rl.style.opacity = P(t, 0.8, 0.4); rl.style.transform = `translateX(${((1 - P(t, 0.8, 0.7, 'outExpo')) * -60).toFixed(1)}px)`;
      };
    }

    return (t) => { bgUpd(t); tBlocks.forEach(f => f(t)); upd(t); };
  },
};
