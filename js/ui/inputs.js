/* PARVOZ — javob kiritish qismlari: maydon, klaviatura, tanlash, tekislik, son o'qi, tartiblash */
(function () {
  'use strict';
  const KM = window.KM, { L, clamp, rd, X } = KM, H = KM.VH;
  const coarse = () => window.matchMedia && matchMedia('(pointer: coarse)').matches;
  KM.coarse = coarse;
  const SY = { '<': '<', '<=': '\\le', '>': '>', '>=': '\\ge' };

  /* matnga kursor joyida qo'shish; '|' — kursor o'rni */
  function ins(inp, s) {
    const a = inp.selectionStart === null ? inp.value.length : inp.selectionStart, b = inp.selectionEnd === null ? a : inp.selectionEnd; const sel = inp.value.slice(a, b);
    if (s === 'del') { const p = a === b ? Math.max(0, a - 1) : a; inp.value = inp.value.slice(0, p) + inp.value.slice(b); inp.setSelectionRange(p, p); }
    else { const k = s.indexOf('|'); let t = k < 0 ? s : s.slice(0, k) + sel + s.slice(k + 1); inp.value = inp.value.slice(0, a) + t + inp.value.slice(b); const c = a + (k < 0 ? t.length : k + sel.length); inp.setSelectionRange(c, c); }
    inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus({ preventScroll: true });
  }
  KM.insAt = ins;
  const KEY = { '-': ['−', '-'], '/': ['÷/', '/'], frac: ['~\\frac{a}{b}~', '/'], mix: ['~1\\tfrac{1}{2}~', ' '], sqrt: ['~\\sqrt{\\,}~', '√(|)'], cbrt: ['~\\sqrt[3]{\\,}~', '∛(|)'], pi: ['π', 'π'], sq: ['~x^2~', '^2'], pow: ['~x^{n}~', '^'], '(': ['(', '('], ')': [')', ')'], '+': ['+', '+'], '*': ['·', '*'], abs: ['~|x|~', 'abs(|)'], log: ['log', 'log(|)'], ln: ['ln', 'ln(|)'], e: ['~e~', 'e'], '.': [',', '.'], '=': ['=', '='] };
  /* qaysi maxsus tugmalar kerak */
  function extras(q, a) {
    const src = (a.parts ? a.parts.map((p) => p.src).join(' ') : a.src || '') + ' ' + (q.m || '') + ' ' + (q.q ? q.q.en : ''); const P = KM.genPlanet ? KM.genPlanet(q.id) : 1; const k = [];
    const vars = a.t === 'expr' ? a.vars : [];
    vars.forEach((v) => k.push(['v', v]));
    if (a.t === 'expr' || /sqrt|pi|log|\be\b/.test(a.src || '')) k.push('(', ')');
    if (a.t === 'expr' && (/\^/.test(src) || P >= 5)) k.push('sq', 'pow'); if (a.t === 'expr') k.push('+');
    if (/sqrt\(|\\sqrt|quad|ildiz/.test(src) && (P >= 4 || a.t === 'expr')) k.push('sqrt'); if (/cbrt|sqrt\[3\]/.test(src)) k.push('cbrt');
    if ((/\bpi\b|\\pi/.test(src) || /circ|cyl|cone|sphere|solid|arc|rad/.test(q.id)) && P >= 4) k.push('pi'); if (/\\ln|ln\(/.test(src)) k.push('ln'); if (/\\log|log/.test(a.src || '')) k.push('log'); if (/\bexp\b|e\^/.test(src)) k.push('e');
    return k;
  }
  /* klaviatura: sensorli ekranda to'liq, kompyuterda faqat maxsus belgilar */
  function pad(q, a, get) {
    const ex = extras(q, a), touch = coarse(); const list = touch ? ['7', '8', '9', ...(a.t === 'expr' ? ['+'] : ['mix']), 'del', '4', '5', '6', '-', '/', '1', '2', '3', '0', '.'].concat(ex.filter((k) => k !== '+')) : ex.concat(ex.length ? ['/'] : []);
    if (!list.length) return null; const d = document.createElement('div'); d.className = 'pad' + (touch ? '' : ' few');
    list.forEach((k) => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; let lab, s; if (k === 'del') { lab = '⌫'; s = 'del'; b.className = 'del'; b.setAttribute('aria-label', KM.tt(L("O'chirish", 'Delete'))); } else if (Array.isArray(k)) { lab = `~${k[1]}~`; s = k[1]; b.className = 'fnk'; } else if (/^\d$/.test(k)) lab = s = k; else { [lab, s] = k === '/' ? ['~\\frac{a}{b}~', '/'] : KEY[k]; if (k === '.') lab = KM.lang === 'uz' ? ',' : '.'; b.className = /^[-+/*]$/.test(k) ? 'op' : 'fnk'; }
      b.innerHTML = KM.fmt(lab); b.addEventListener('pointerdown', (e) => { e.preventDefault(); const i = get(); if (i && !i.disabled) { ins(i, s); KM.au && KM.au('key'); } }); d.append(b); });
    return d;
  }
  const preview = (v) => { v = String(v || '').trim(); if (!v || /^-?\d+$/.test(v)) return ''; try { const s = v.replace(/^\$/, ''); return KM.tex(X.tx(X.parse(/^-?\d{1,3}([ ,]\d{3})+(\.\d+)?$/.test(s) ? s.replace(/[ ,]/g, '') : s))); } catch (e) { return ''; } };

  /* KM.input(q, host, {val, change, submit}) -> {get, set, focus, lock(res), key(e)} */
  KM.input = (q, host, o) => {
    const a = q.a, box = document.createElement('div'); box.className = 'ans ans-' + a.t; host.append(box); let locked = false; const ch = (v) => { if (!locked) o.change(v); };
    const field = (v, on, cls, lab) => { const w = document.createElement('span'); w.className = 'inw'; const i = document.createElement('input'); i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'off'); i.setAttribute('autocorrect', 'off'); i.inputMode = coarse() ? 'none' : 'text'; i.value = v || ''; i.setAttribute('aria-label', KM.tt(lab || L('Javob', 'Answer'))); i.addEventListener('input', () => on(i.value)); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); o.submit(); } }); w.append(i); return [w, i, cls]; };
    const T = (s) => { const d = document.createElement('span'); d.innerHTML = s; return d; };

    if (a.t === 'num' || a.t === 'expr') {
      let v = o.val || ''; const row = document.createElement('div'); row.className = 'flds'; const f = document.createElement('label'); f.className = 'fld' + (a.t === 'expr' ? ' wide' : ''); const pre = a.pre ? (a.t === 'expr' ? a.pre : a.pre + ' =') : ''; if (pre) f.append(T(KM.tex(pre.replace(/=\s*$/, '= ')))); const pv = document.createElement('div'); pv.className = 'prev'; const up = () => { pv.innerHTML = preview(v); };
      const [w, i] = field(v, (x) => { v = x; up(); ch(v); }); f.append(w); const suf = a.pct ? '%' : a.deg || a.suf === '^\\circ' ? KM.tex('{}^\\circ') : a.suf ? KM.tex(a.suf) : ''; if (suf) f.append(T(suf)); if (a.unit) f.append(T(KM.fmt(a.unit))); row.append(f); box.append(row, pv); up(); const p = pad(q, a, () => i); if (p) box.append(p);
      return { get: () => v, focus: () => i.focus({ preventScroll: true }), lock() { locked = true; i.disabled = true; p && p.remove(); }, set(x) { v = i.value = x; up(); }, typed: 1 };
    }
    if (a.t === 'multi') {
      const v = (o.val || []).slice(); while (v.length < a.parts.length) v.push(''); const row = document.createElement('div'); row.className = 'flds'; const ins2 = [], pv = document.createElement('div'); pv.className = 'prev'; let last = 0; const pair = a.pair; const up = () => { const P = v.map(preview); pv.innerHTML = P.some(Boolean) ? P.filter(Boolean).join('<span>&ensp;</span>') : ''; };
      if (pair) row.append(T('(')); a.parts.forEach((q1, k) => { const f = document.createElement('label'); f.className = 'fld ' + (a.wide ? '' : 'mid'); const lab = pair ? '' : q1.nm ? KM.fmt(q1.nm) : q1.lab ? KM.tex(q1.lab + ' =') : ''; if (lab) f.append(T(lab)); const [w, i] = field(v[k], (x) => { v[k] = x; up(); ch(v.slice()); }, '', q1.nm || L(`${k + 1}-javob`, `Answer ${k + 1}`)); if (pair && q1.lab) i.placeholder = q1.lab; i.addEventListener('focus', () => { last = k; }); i.addEventListener('keydown', (e) => { if (e.key === 'Enter' && k < a.parts.length - 1 && !v[k + 1]) { e.stopImmediatePropagation(); e.preventDefault(); ins2[k + 1].focus(); } }, true); f.append(w); if (q1.suf) f.append(T(KM.tex(q1.suf.startsWith('^') ? '{}' + q1.suf : q1.suf))); ins2.push(i); if (k && a.sep) row.append(T(KM.tex(a.sep))); else if (k && pair) row.append(T(',')); row.append(f); }); if (pair) row.append(T(')'));
      box.append(row, pv); up(); const p = pad(q, a, () => ins2[last]); if (p) box.append(p);
      return { get: () => v.slice(), focus: () => ins2[0].focus({ preventScroll: true }), lock() { locked = true; ins2.forEach((i) => { i.disabled = true; }); p && p.remove(); }, typed: 1 };
    }
    if (a.t === 'choice') {
      let v = o.val == null ? null : o.val; const w = document.createElement('div'); w.className = 'opts'; box.append(w); const bs = a.opts.map((x, k) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<i>${k + 1}</i><span>${KM.fmt(x)}</span>`; b.setAttribute('aria-pressed', v === k); b.onclick = () => { if (locked) return; v = k; bs.forEach((c, j) => c.setAttribute('aria-pressed', j === k)); ch(v); if (o.quick) o.submit(); }; w.append(b); return b; });
      return { get: () => v, focus() { }, lock(show) { locked = true; bs.forEach((b, j) => { b.disabled = true; if (show && j === a.i) b.classList.add('ok'); else if (show && j === v) b.classList.add('no'); }); }, strike(k) { bs[k].classList.add('no'); bs[k].disabled = true; bs[k].setAttribute('aria-pressed', false); v = null; }, key(e) { const k = +e.key - 1; if (k >= 0 && k < bs.length && !bs[k].disabled) { bs[k].click(); return true; } return false; } };
    }
    if (a.t === 'ineq') {
      const v = (o.val || ['', '']).slice(); const row = document.createElement('div'); row.className = 'flds'; const s = document.createElement('span'); s.className = 'syms'; const bs = Object.keys(SY).map((k) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = KM.tex(SY[k]); b.setAttribute('aria-label', k); b.setAttribute('aria-pressed', v[0] === k); b.onclick = () => { if (locked) return; v[0] = k; bs.forEach((c, j) => c.setAttribute('aria-pressed', Object.keys(SY)[j] === k)); ch(v.slice()); i.focus({ preventScroll: true }); }; s.append(b); return b; }); const pv = document.createElement('div'); pv.className = 'prev'; const up = () => { pv.innerHTML = preview(v[1]); };
      const f = document.createElement('label'); f.className = 'fld mid'; const [w, i] = field(v[1], (x) => { v[1] = x; up(); ch(v.slice()); }); f.append(w); row.append(T(KM.tex(a.x)), s, f); box.append(row, pv); up(); const p = pad(q, a, () => i); if (p) box.append(p);
      return { get: () => v.slice(), focus: () => i.focus({ preventScroll: true }), lock() { locked = true; i.disabled = true; bs.forEach((b) => { b.disabled = true; }); p && p.remove(); }, typed: 1 };
    }
    if (a.t === 'pt' || a.t === 'line') {
      const ln = a.t === 'line'; let v = o.val ? JSON.parse(JSON.stringify(o.val)) : ln ? [[0, 0], [2, 0]] : null; const N = ln ? 8 : 8; const P = KM.plane([-N, N, -N, N], { w: 460, sq: 1 }); const h = document.createElement('div'); h.className = 'viz'; box.append(h); let good = null; const id = 'ln' + Math.random().toString(36).slice(2, 7);
      const lineOf = (p, s, c) => { if (p[0] === s[0]) return H.line(P.X(p[0]), 0, P.X(p[0]), P.HH, c); const k = (s[1] - p[1]) / (s[0] - p[0]); return H.line(P.X(-N), P.Y(p[1] + k * (-N - p[0])), P.X(N), P.Y(p[1] + k * (N - p[0])), c); };
      const g = H.svg(h, P.W, P.HH, () => { let t = P.grid() + `<clipPath id="${id}"><rect x="${P.p}" y="${P.p}" width="${P.W - 2 * P.p}" height="${P.HH - 2 * P.p}"/></clipPath>`; if (ln) { t += `<g clip-path="url(#${id})">${good ? lineOf([0, a.b], [1, a.b + a.m], 'cv ok') : ''}${lineOf(v[0], v[1], 'cv')}</g>`; v.forEach((p) => { t += H.circ(P.X(p[0]), P.Y(p[1]), 17, 'halo') + H.circ(P.X(p[0]), P.Y(p[1]), 9, 'dot grab'); }); } else { if (good) t += H.circ(P.X(a.x), P.Y(a.y), 13, 'ring'); if (v) t += H.line(P.X(v[0]), P.Y(v[1]), P.X(v[0]), P.Y(0), 'dash') + H.line(P.X(v[0]), P.Y(v[1]), P.X(0), P.Y(v[1]), 'dash') + H.circ(P.X(v[0]), P.Y(v[1]), 17, 'halo') + H.circ(P.X(v[0]), P.Y(v[1]), 9, 'dot grab'); } return t; }, L('Koordinata tekisligi', 'Coordinate plane'));
      const cp = H.cap(h); const say = () => cp(ln ? `~(${v[0]})~, ~(${v[1]})~`.replace(/(-?\d+),(-?\d+)/g, '$1, $2') : v ? `~(${v[0]}, ${v[1]})~` : L('Tekislikda kerakli joyni bos.', 'Tap the right spot on the grid.')); let sel = 0; const sn = (p) => [clamp(Math.round(P.ix(p.x)), -N, N), clamp(Math.round(P.iy(p.y)), -N, N)]; const put = (p) => { if (ln) { if (v[1 - sel][0] === p[0] && v[1 - sel][1] === p[1]) return; v[sel] = p; } else v = p; say(); ch(JSON.parse(JSON.stringify(v))); };
      H.drag(g, (p, st) => { if (locked) return false; if (ln && st) { const d = v.map((z) => Math.hypot(P.X(z[0]) - p.x, P.Y(z[1]) - p.y)); sel = d[0] <= d[1] ? 0 : 1; } put(sn(p)); }, (dx, dy) => { if (locked) return; const c = ln ? v[sel] : v || [0, 0]; put([clamp(c[0] + dx, -N, N), clamp(c[1] + dy, -N, N)]); }); g.s.addEventListener('keydown', (e) => { if (e.key !== ' ' || locked) return; e.preventDefault(); if (ln) sel = 1 - sel; else if (!v) { put([0, 0]); g.r(); } }); say(); if (ln && !o.val) ch(v);
      return { get: () => v, focus() { }, lock(show) { locked = true; good = show; g.r(); } };
    }
    if (a.t === 'nl') {
      const start = clamp(0, a.min, a.max); let v = o.val == null || o.val === '' ? null : o.val; const h = document.createElement('div'); h.className = 'viz'; box.append(h); const W = 580, y = 62, n = Math.round((a.max - a.min) / a.step), Xx = (t) => 28 + ((t - a.min) / (a.max - a.min)) * (W - 56); let good = false; const dp = a.step < 1 ? (String(a.step).split('.')[1] || '').length : 0; const lab = (t) => H.m(rd(t, 6)); const ends = dp ? n : 0;
      const ship = (x) => `<g transform="translate(${rd(x, 1)} ${y - 26}) rotate(180)" class="shp"><path d="M0 -16 L10 6 L10 14 L-10 14 L-10 6 Z" fill="var(--cab)" stroke="#17242f" stroke-width="2"/><circle cy="4" r="4" fill="#17384d"/></g>`;
      const g = H.svg(h, W, 104, () => { let t = H.line(8, y, W - 8, y, 'ax'); for (let i = 0; i <= n; i++) { const q1 = a.min + i * a.step, big = ends ? i === 0 || i === n : n <= 12 || Math.abs(rd(q1 / a.step)) % 2 === 0 || rd(q1) === 0; t += H.line(Xx(q1), y - (big ? 9 : 5), Xx(q1), y + (big ? 9 : 5), 'ax') + (big ? H.tx(Xx(q1), y + 28, lab(q1), rd(q1) === 0 ? 't b' : 't') : ''); } if (good) t += H.circ(Xx(a.v), y, 11, 'ring'); if (v !== null) t += H.circ(Xx(v), y, 6, 'dot') + ship(Xx(v)); return t; }, L("Son o'qi", 'Number line'));
      if (v === null) { const c = H.cap(h); c(L("O'qdagi kerakli joyni bos.", 'Tap the right place on the line.')); } const put = (t) => { v = rd(clamp(a.min + Math.round((t - a.min) / a.step) * a.step, a.min, a.max), 6); const c = h.querySelector('.vcap'); if (c) c.remove(); ch(v); };
      H.drag(g, (p) => { if (locked) return false; put(a.min + ((p.x - 28) / (W - 56)) * (a.max - a.min)); }, (dx, dy) => { if (!locked) put((v === null ? start : v) + (dx || dy) * a.step); }); g.s.addEventListener('keydown', (e) => { if (e.key === ' ' && !locked) { e.preventDefault(); if (v === null) { put(start); g.r(); } } });
      return { get: () => v, focus: () => g.s.focus({ preventScroll: true }), lock(show) { locked = true; good = show; g.r(); } };
    }
    if (a.t === 'bits') { let v = o.val || 0; const h = document.createElement('div'); h.className = 'viz'; box.append(h); KM.lamps(h, a.n, v, (x) => { v = x; ch(v); }); ch(v); return { get: () => v, focus() { }, lock() { locked = true; h.querySelectorAll('button').forEach((b) => { b.disabled = true; }); } }; }
    if (a.t === 'shade') {
      const st = new Set(o.val && o.val.set ? o.val.set : []); const w = document.createElement('div'); w.className = 'cells'; box.append(w); const bs = []; const val = () => (st.size ? { n: st.size, d: a.d, set: Array.from(st) } : null);
      for (let k = 0; k < a.d; k++) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', st.has(k)); b.setAttribute('aria-label', KM.tt(L(`${k + 1}-bo'lak`, `Piece ${k + 1}`))); b.onclick = () => { if (locked) return; if (st.has(k)) st.delete(k); else st.add(k); b.setAttribute('aria-pressed', st.has(k)); KM.au && KM.au('tick'); ch(val()); }; w.append(b); bs.push(b); }
      return { get: val, focus() { }, lock() { locked = true; bs.forEach((b) => { b.disabled = true; }); } };
    }
    if (a.t === 'order') {
      let v = (o.val && o.val.seq ? o.val.seq : Array.isArray(o.val) ? o.val : []).slice(); const n = a.items.length; const w = document.createElement('div'); w.className = 'ord'; box.append(w); const val = () => (v.length === n ? v.slice() : null); const dr = (f) => { w.innerHTML = '<div class="slots"></div><div class="pool"></div>'; const [s, p] = w.children; const mk = (k, to, on) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = KM.fmt(a.items[k]); b.disabled = locked; b.onclick = on; to.append(b); return b; }; if (!v.length) s.innerHTML = `<span class="mut sm">${KM.fmt(L('Eng kichigidan boshlab bos.', 'Tap them, smallest first.'))}</span>`; v.forEach((k, i) => { if (i) { const t = document.createElement('span'); t.className = 'lt'; t.textContent = '<'; s.append(t); } mk(k, s, () => { v = v.filter((z) => z !== k); dr(1); ch({ seq: v.slice() }); }); }); a.items.forEach((_, k) => { if (!v.includes(k)) mk(k, p, () => { v.push(k); KM.au && KM.au('tick'); dr(1); ch({ seq: v.slice() }); }); }); if (f) { const b = p.querySelector('button') || s.querySelector('button'); b && b.focus({ preventScroll: true }); } }; dr();
      return { get: val, focus() { }, lock() { locked = true; dr(); } };
    }
    return { get: () => null, focus() { }, lock() { } };
  };
})();
