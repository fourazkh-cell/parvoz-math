/* PARVOZ — javob turlari va ularni tekshirish */
(function () {
  'use strict';
  const KM = window.KM, L = KM.L, X = KM.X;
  const srcOf = (v) => (typeof v === 'object' ? KM.fsrc(v) : typeof v === 'number' ? String(KM.rd(v)) : v);
  const texOf = (v) => (typeof v === 'object' ? KM.ft(v) : typeof v === 'number' ? KM.n(v) : X.tx(X.parse(v)));

  /* ---------- quruvchilar (generatorlar ishlatadi) ---------- */
  const A = {
    /* son: v — son, kasr {n,d} yoki "3*sqrt(2)" kabi ifoda */
    num: (v, o = {}) => Object.assign({ t: 'num', src: srcOf(v), tex: o.tex || texOf(v), v: X.val(srcOf(v)) }, o),
    /* algebraik ifoda. form: 'sum' (qavssiz, ixcham) | 'fac' (ko'paytuvchilar) | 'any' */
    expr: (src, o = {}) => Object.assign({ t: 'expr', src, tex: o.tex || X.tx(X.parse(src)), form: 'any', vars: Array.from(X.varsOf(X.parse(src))) }, o),
    /* bir nechta son: parts [[yorliq, qiymat]], any: tartib muhim emas */
    multi: (parts, o = {}) => Object.assign({ t: 'multi', parts: parts.map(([lab, v, po]) => Object.assign({ lab, src: srcOf(v), tex: texOf(v), v: X.val(srcOf(v)) }, po || {})) }, o),
    /* tanlash: to'g'ri javob + noto'g'rilari; takrorlar olib tashlanadi */
    choice: (r, right, wrong, o = {}) => {
      const key = (x) => (typeof x === 'object' ? x.en : String(x)).replace(/\s+/g, '');
      const seen = new Set([key(right)]); const w = [];
      for (const x of wrong) { const k = key(x); if (!seen.has(k)) { seen.add(k); w.push(x); } }
      const pick = o.keep ? w : r.shuffle(w).slice(0, o.max || 3);
      const opts = o.fixed ? o.fixed : r.shuffle([right].concat(pick));
      return { t: 'choice', opts, i: opts.findIndex((x) => key(x) === key(right)) };
    },
    ineq: (sym, v, o = {}) => Object.assign({ t: 'ineq', sym, src: srcOf(v), tex: texOf(v), v: X.val(srcOf(v)), x: 'x' }, o),
    pt: (x, y) => ({ t: 'pt', x, y }),
    nl: (v, min, max, step, o = {}) => Object.assign({ t: 'nl', v: KM.fval(v), src: srcOf(v), min, max, step }, o),
    bits: (v, n) => ({ t: 'bits', v, n }),
    shade: (n, d) => ({ t: 'shade', n, d }),
    /* items: [[tex/L, qiymat]] — kichikdan kattaga */
    order: (r, items) => {
      const good = items.slice().sort((a, b) => a[1] - b[1]);
      let mix; do { mix = r.shuffle(items); } while (mix.every((x, i) => x[1] === good[i][1]));
      return { t: 'order', items: mix.map((x) => x[0]), vals: mix.map((x) => x[1]) };
    },
    line: (m, b) => ({ t: 'line', m: KM.fval(m), b: KM.fval(b), src: [srcOf(m), srcOf(b)] }),
  };
  KM.A = A;

  /* ---------- to'g'ri javobning ko'rinishi ---------- */
  A.show = (a) => {
    const S = { '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' };
    switch (a.t) {
      case 'num': return `~${a.tex}${a.suf || ''}~` + (a.unit ? ' ' + KM.t(a.unit) : '');
      case 'expr': return `~${a.pre || ''}${a.tex}~`;
      case 'multi': { const T = (p) => p.tex + (p.suf || ''); if (a.sep && a.parts.length === 2) return `~${T(a.parts[0])} ${a.sep} ${T(a.parts[1])}~`; return a.parts.map((p) => (p.nm ? `${KM.t(p.nm)}: ~${T(p)}~` : `~${p.lab ? p.lab + ' = ' : ''}${T(p)}~`)).join(', '); }
      case 'choice': return KM.t(a.opts[a.i]);
      case 'ineq': return `~${a.x} ${S[a.sym]} ${a.tex}~`;
      case 'pt': return `~(${a.x}, ${a.y})~`;
      case 'nl': return `~${texOf(a.src)}~`;
      case 'bits': return `~\\mathtt{${a.v.toString(2).padStart(a.n, '0')}}~`;
      case 'shade': return `~\\frac{${a.n}}{${a.d}}~`;
      case 'order': return a.items.map((x, i) => [x, a.vals[i]]).sort((p, q) => p[1] - q[1]).map((p) => KM.t(p[0])).join(' < ');
      case 'line': return `~y = ${KM.t(a.tex || '')}~`;
    }
    return '';
  };

  const M = {
    empty: L("Avval javobni kirit.", 'Enter an answer first.'),
    parse: L("Yozuvni tushunmadim. Qavs va belgilarni tekshirib ko'r.", "I can't read that. Check the brackets and symbols."),
    simp: L("Qiymati to'g'ri! Endi kasrni oxirigacha qisqartir.", 'The value is right! Now reduce the fraction fully.'),
    rad: L("Qiymati to'g'ri! Endi ildizni soddalashtir: ostidan to'liq kvadratni chiqar.", 'The value is right! Now simplify the root: pull out the perfect square.'),
    radd: L("Qiymati to'g'ri! Endi maxrajdagi ildizdan qutul.", 'The value is right! Now clear the root from the denominator.'),
    exact: L("Yaqin, lekin bu taxminiy qiymat. Aniq javobni yoz (masalan, ~\\sqrt{2}~, ~\\pi~ yoki kasr bilan).", 'Close, but that is a rounded value. Give the exact answer (with ~\\sqrt{2}~, ~\\pi~ or a fraction).'),
    calc: L("To'g'ri yo'ldasan! Endi oxirigacha hisoblab, bitta son yoz.", "You're on the right track! Now finish the calculation and write one number."),
    sum: L("Teng ifoda! Endi qavslarni ochib, o'xshash hadlarni birlashtir.", 'Equal! Now expand the brackets and combine like terms.'),
    fac: L("Teng ifoda! Lekin javob oxirigacha ko'paytuvchilarga ajratilgan bo'lsin.", 'Equal! But the answer must be fully factored.'),
    red: L("Teng ifoda! Endi umumiy ko'paytuvchini oxirigacha qisqartir.", 'Equal! Now cancel the common factors completely.'),
    pow: L("Teng ifoda! Endi uni so'ralgan ko'rinishga keltir.", 'Equal! Now put it in the form asked for.'),
    neg: L("Ishorani tekshir: son to'g'ri, lekin ishorasi teskari.", 'Check the sign: the number is right but the sign is flipped.'),
  };
  KM.AM = M;
  const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  KM.near = near;

  /* foydalanuvchi yozgan sonni o'qish: 0,5 ; 1,000 ; 1 000 ; 1 1/2 ; $5 ; 20% */
  function readNum(raw) {
    let s = String(raw).trim().replace(/^\$/, '').replace(/(so['’ʻʼ]?m|usd)$/i, '').trim();
    const out = [];
    const thou = /^-?\d{1,3}([ ,_\u202f\u00a0]\d{3})+(\.\d+)?$/;
    if (thou.test(s)) out.push(X.parse(s.replace(/[ ,_\u202f\u00a0]/g, '')));
    try { out.push(X.parse(s)); } catch (e) { if (!out.length) throw e; }
    return out;
  }
  const plainNum = (ast) => { /* bitta tayyor sonmi (hisoblash qolmagan)? */
    let a = X.strip(ast); if (a.t === 'neg') a = X.strip(a.a);
    if (a.t === 'n' || a.t === 'mix' || a.t === 'pi') return true;
    if (a.t === 'pct') return plainNum(a.a);
    const int = (x) => { x = X.strip(x); if (x.t === 'neg') x = X.strip(x.a); return x.t === 'n'; };
    return a.t === '/' && int(a.a) && int(a.b);
  };
  function fracState(ast) { /* qisqarmagan kasrmi? */
    let a = X.strip(ast); if (a.t === 'neg') a = X.strip(a.a);
    if (a.t === 'mix') return KM.gcd(a.n, a.d) === 1 && a.n < a.d;
    if (a.t === '/') { const x = X.ratOf(a.a), y = X.ratOf(a.b); if (x && y && x.d === 1 && y.d === 1) return KM.gcd(x.n, y.n) === 1 && Math.abs(y.n) !== 1; }
    return true;
  }
  const radBad = (ast) => X.some(ast, (n) => {
    if (n.t !== 'f' || (n.n !== 'sqrt' && n.n !== 'cbrt')) return false;
    const v = X.ratOf(n.a); if (!v) return false; if (v.d !== 1) return true;
    if (n.n === 'cbrt') { for (let k = 2; k * k * k <= Math.abs(v.n); k++) if (v.n % (k * k * k) === 0) return true; return false; }
    return KM.sqParts(Math.abs(v.n))[0] > 1 || v.n === 1;
  });
  const radDen = (ast) => X.some(ast, (n) => n.t === '/' && X.some(n.b, (m) => m.t === 'f' && m.n === 'sqrt'));
  const radCount = (ast) => { let c = 0; X.some(ast, (n) => { if (n.t === 'f' && n.n === 'sqrt') c++; return false; }); return c; };

  function oneNum(a, raw) {
    if (!String(raw || '').trim()) return { ok: false, soft: true, msg: M.empty };
    let asts; try { asts = readNum(raw); } catch (e) { return { ok: false, soft: true, msg: M.parse }; }
    let best = null;
    for (const ast of asts) {
      const v = X.ev(ast, {});
      if (!isFinite(v)) { best = best || { ok: false, soft: X.varsOf(ast).size > 0, msg: X.varsOf(ast).size ? M.parse : null, v }; continue; }
      const tol = a.dp !== undefined ? 0.6 * Math.pow(10, -a.dp) + 1e-9 : a.tol;
      let hit = tol !== undefined ? Math.abs(v - a.v) <= tol : near(v, a.v);
      if (!hit && a.pct && ast.t === 'pct' && near(v * 100, a.v)) hit = true;
      if (!hit && a.deg && ast.t === 'deg' && near((v * 180) / Math.PI, a.v)) hit = true;
      if (hit) {
        const irr = /sqrt|pi|cbrt|ln|log/.test(a.src);
        if (!irr && !a.raw && !plainNum(ast)) return { ok: false, soft: true, msg: M.calc };
        if (a.simp && !fracState(ast)) return { ok: false, soft: true, msg: M.simp };
        if (/sqrt|cbrt/.test(a.src)) {
          if (radBad(ast) || radCount(ast) > radCount(X.parse(a.src))) return { ok: false, soft: true, msg: M.rad };
          if (radDen(ast)) return { ok: false, soft: true, msg: M.radd };
        }
        return { ok: true };
      }
      const irr = /sqrt|pi|cbrt|ln|log/.test(a.src) || (a.exact && !near(v, a.v));
      if (tol === undefined && irr && Math.abs(v - a.v) < 0.006 * Math.max(1, Math.abs(a.v))) best = { ok: false, soft: true, msg: M.exact, v };
      else if (!best || best.v === undefined) best = { ok: false, v };
    }
    return best || { ok: false };
  }
  KM.oneNum = oneNum;

  /* ikki ifoda tengmi: bir nechta tasodifiy nuqtada */
  function sameExpr(p, q, vars) {
    const pa = X.polyOf(p), pb = X.polyOf(q);
    if (pa && pb) { const ks = new Set(Object.keys(pa).concat(Object.keys(pb))); for (const k of ks) { const u = pa[k] || KM.F(0), v = pb[k] || KM.F(0); if (u.n !== v.n || u.d !== v.d) return false; } return true; }
    const r = KM.rng(77); let good = 0;
    for (let i = 0; i < 60 && good < 8; i++) {
      const env = {}; vars.forEach((v) => { env[v] = (i % 3 === 2 ? -1 : 1) * (0.3 + r.f() * [1.2, 3, 1.2, 14, 3][i % 5]); });
      const u = X.ev(p, env), v = X.ev(q, env);
      if (!isFinite(u) && !isFinite(v)) continue;
      if (!isFinite(u) || !isFinite(v)) { return false; }
      if (Math.abs(u - v) > 1e-7 * Math.max(1, Math.abs(u), Math.abs(v))) return false;
      good++;
    }
    return good >= 3;
  }
  KM.sameExpr = sameExpr;

  const content = (p) => { const ks = Object.keys(p); if (!ks.length) return 1; let g = 0, d = 1; ks.forEach((k) => { g = KM.gcd(g, p[k].n); d = KM.lcm(d, p[k].d); }); return g / d; };
  const isConst = (n) => X.varsOf(n).size === 0;
  function facState(ast) { /* {k: o'zgaruvchili ko'paytuvchilar soni, clean: har birining umumiy soni 1} */
    const fs = X.factors(ast); let k = 0, clean = true;
    fs.forEach((f) => { if (isConst(f.node)) return; k += f.pow; const p = X.polyOf(f.node); if (p && Math.abs(content(p) - 1) > 1e-9) clean = false; });
    return { k, clean };
  }
  function oneExpr(a, raw) {
    if (!String(raw || '').trim()) return { ok: false, soft: true, msg: M.empty };
    let s = String(raw).replace(/^\s*(y|f\(x\)|g\(x\)|f\^?-1\(x\)|[a-z])\s*=\s*/i, (m, v) => (a.vars.includes(v) ? m : ''));
    let ast; try { ast = X.parse(s); } catch (e) { return { ok: false, soft: true, msg: M.parse }; }
    const want = X.parse(a.src);
    const vars = Array.from(new Set(a.vars.concat(Array.from(X.varsOf(ast)))));
    if (!sameExpr(ast, want, vars)) return { ok: false, ast };
    if (a.form === 'sum') {
      const bad = X.some(ast, (n) => (n.t === '*' && (X.terms(n.a) > 1 || X.terms(n.b) > 1)) || (n.t === '^' && !isConst(n.a) && X.strip(n.a).t !== 'v') || (n.t === '/' && !isConst(n.b)) || (n.t === '*' && !isConst(n.a) && !isConst(n.b) && dupVar(n)));
      if (bad || X.terms(ast) > X.terms(want)) return { ok: false, soft: true, msg: M.sum };
    }
    if (a.form === 'fac') {
      const u = facState(ast), w = facState(want);
      if (X.terms(ast) > 1 || u.k < w.k || !u.clean) return { ok: false, soft: true, msg: M.fac };
    }
    if (a.form === 'red') { /* qisqartirilgan ratsional ifoda: maxraj va suratning darajasi ortiq bo'lmasin */
      const deg = (n) => { let m = 0; const go = (x) => { x = X.strip(x); if (x.t === '/') { go(x.a); go(x.b); return; } const p = X.polyOf(x); if (p) { Object.keys(p).forEach((k) => { let s = 0; k.replace(/[a-z](\d+)/gi, (_, e) => { s += +e; }); m = Math.max(m, s); }); } else { if (x.a) go(x.a); if (x.b) go(x.b); } }; go(n); return m; };
      if (deg(ast) > deg(want) || cnt(ast, '/') > cnt(want, '/') + 1) return { ok: false, soft: true, msg: M.red };
      const f1 = ast.t === '/' || X.strip(ast).t === '/' ? X.strip(ast) : null;
      if (f1) { const p = X.polyOf(f1.a), q = X.polyOf(f1.b); if (p && q) { const c1 = content(p), c2 = content(q); if (Number.isInteger(c1) && Number.isInteger(c2) && KM.gcd(c1, c2) > 1) return { ok: false, soft: true, msg: M.red }; } }
    }
    if (a.form === 'pow') { /* bitta daraja ko'rinishi: x^n ; manfiy daraja yoki ortiq amal qolmasin */
      const ops = (x) => cnt(x, '^') + cnt(x, '*') + cnt(x, '/') + cnt(x, 'f') + cnt(x, 'neg');
      const badExp = X.some(ast, (x) => x.t === '^' && (!plainNum(x.b) || (a.pos && X.ev(x.b, {}) < 0)));
      if (badExp || ops(ast) > ops(want) + (a.slack || 0)) return { ok: false, soft: true, msg: M.pow };
    }
    if (a.form === 'rad') { if (radBad(ast)) return { ok: false, soft: true, msg: M.rad }; }
    return { ok: true };
  }
  const cnt = (ast, t) => { let c = 0; X.some(ast, (n) => { if (n.t === t) c++; return false; }); return c; };
  const dupVar = (n) => { const seen = {}; let dup = false; const go = (x) => { x = X.strip(x); if (x.t === '*') { go(x.a); go(x.b); } else if (x.t === 'v') { dup = dup || seen[x.n]; seen[x.n] = 1; } else if (x.t === '^' && X.strip(x.a).t === 'v') { const v = X.strip(x.a).n; dup = dup || seen[v]; seen[v] = 1; } }; go(n); return dup; };

  /* xatolar ro'yxatidan mos izohni topish */
  function errMsg(q, a, inp) {
    if (!q.e) return null;
    for (const [src, msg] of q.e) {
      if (a.t === 'num' || a.t === 'nl') { const v = typeof inp === 'number' ? inp : readVal(inp); if (v !== null && near(v, X.val(srcOf(src)))) return msg; }
      else if (a.t === 'expr') { try { const p = X.parse(String(inp)); const w = X.parse(srcOf(src)); if (sameExpr(p, w, Array.from(new Set([...X.varsOf(p), ...X.varsOf(w)])))) return msg; } catch (e) { /* o'qilmadi */ } }
      else if (a.t === 'choice') { if (KM.t(a.opts[inp]) === KM.t(src)) return msg; }
      else if (a.t === 'multi') { const vs = inp.map(readVal); const ws = String(src).split(';').map((s) => X.val(s)); if (vs.length === ws.length && (vs.every((v, i) => v !== null && near(v, ws[i])) || (a.any && sameSet(vs, ws)))) return msg; }
      else if (a.t === 'ineq') { const v = readVal(inp[1]); const [sy, w] = String(src).split(' '); if (inp[0] === sy && v !== null && near(v, X.val(w))) return msg; }
      else if (a.t === 'pt') { const [x, y] = String(src).split(';').map(Number); if (inp && inp[0] === x && inp[1] === y) return msg; }
    }
    return null;
  }
  const readVal = (s) => { try { const v = X.ev(readNum(s)[0], {}); return isFinite(v) ? v : null; } catch (e) { return null; } };
  const sameSet = (u, w) => { const a = u.slice().sort((p, q) => p - q), b = w.slice().sort((p, q) => p - q); return a.length === b.length && a.every((x, i) => x !== null && near(x, b[i])); };

  /* asosiy: savol + kiritilgan javob -> {ok, soft, msg} */
  KM.check = (q, inp) => {
    const a = q.a; let r;
    switch (a.t) {
      case 'num': r = oneNum(a, inp); if (!r.ok && !r.soft && r.v !== undefined && a.v !== 0 && near(r.v, -a.v)) r.msg = M.neg; break;
      case 'expr': r = oneExpr(a, inp); break;
      case 'multi': {
        const v = inp || [];
        if (v.length < a.parts.length || v.some((s) => !String(s || '').trim())) return { ok: false, soft: true, msg: M.empty };
        const perms = a.any ? (v.length === 2 ? [[0, 1], [1, 0]] : v.length === 3 ? [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] : [v.map((_, i) => i)]) : [v.map((_, i) => i)];
        r = { ok: false };
        for (const p of perms) {
          const rs = p.map((j, i) => oneNum(a.parts[i], v[j]));
          if (rs.every((x) => x.ok)) { r = { ok: true }; break; }
          if (rs.every((x) => x.ok || x.soft)) { r = rs.find((x) => !x.ok); }
        }
        break;
      }
      case 'choice': if (inp == null) return { ok: false, soft: true, msg: M.empty }; r = { ok: inp === a.i }; break;
      case 'ineq': {
        if (!inp || !inp[0] || !String(inp[1] || '').trim()) return { ok: false, soft: true, msg: M.empty };
        const n = oneNum(a, inp[1]); if (n.soft) return n; r = { ok: n.ok && inp[0] === a.sym };
        if (n.ok && !r.ok) r.msg = inp[0][0] !== a.sym[0]
          ? L("Son to'g'ri. Endi belgining yo'nalishini tekshir: manfiy songa bo'lganda u aylanadi.", 'The number is right. Check the direction: dividing by a negative flips the sign.')
          : L("Son va yo'nalish to'g'ri. Chegaraning o'zi kiradimi? ~<~ va ~\\le~ farqini tekshir.", 'Number and direction are right. Is the endpoint included? Check ~<~ versus ~\\le~.');
        break;
      }
      case 'pt': if (!inp) return { ok: false, soft: true, msg: M.empty }; r = { ok: inp[0] === a.x && inp[1] === a.y };
        if (!r.ok && inp[0] === a.y && inp[1] === a.x) r.msg = L("Koordinatalar almashib qoldi: avval ~x~ (yon tomonga), keyin ~y~ (tepaga).", 'The coordinates are swapped: first ~x~ (sideways), then ~y~ (up).'); break;
      case 'nl': if (inp == null || inp === '') return { ok: false, soft: true, msg: M.empty }; r = { ok: near(inp, a.v) }; break;
      case 'bits': if (inp == null) return { ok: false, soft: true, msg: M.empty }; r = { ok: inp === a.v }; break;
      case 'shade': if (inp == null) return { ok: false, soft: true, msg: M.empty }; r = { ok: inp.d ? inp.n * a.d === a.n * inp.d : inp === a.n }; break;
      case 'order': if (!inp) return { ok: false, soft: true, msg: M.empty }; r = { ok: inp.every((k, i) => i === 0 || a.vals[inp[i - 1]] <= a.vals[k]) }; break;
      case 'line': {
        if (!inp) return { ok: false, soft: true, msg: M.empty };
        const [p, s] = inp; if (p[0] === s[0]) { r = { ok: false }; break; }
        const m = (s[1] - p[1]) / (s[0] - p[0]); const b = p[1] - m * p[0]; r = { ok: near(m, a.m) && near(b, a.b) };
        if (!r.ok) r.msg = near(b, a.b) ? L("~y~ o'qini to'g'ri nuqtada kesdi. Endi qiyalikni tekshir.", 'It crosses the ~y~-axis at the right spot. Now check the slope.')
          : near(m, a.m) ? L("Qiyalik to'g'ri. Endi ~y~ o'qini kesgan nuqtani tekshir.", 'The slope is right. Now check where it crosses the ~y~-axis.') : null;
        break;
      }
    }
    if (!r.ok && !r.soft) { const m = errMsg(q, a, inp); if (m) r.msg = m; }
    return r;
  };

  /* sinov va demo uchun: to'g'ri javobni foydalanuvchi yozadigan ko'rinishda berish */
  KM.solve = (q) => {
    const a = q.a;
    switch (a.t) {
      case 'num': return a.dp !== undefined ? String(KM.rd(a.v, a.dp)) : a.src;
      case 'expr': return a.src;
      case 'multi': return a.parts.map((p) => p.src);
      case 'choice': return a.i;
      case 'ineq': return [a.sym, a.src];
      case 'pt': return [a.x, a.y];
      case 'nl': case 'bits': return a.v;
      case 'shade': return a.n;
      case 'order': return a.vals.map((v, i) => i).sort((i, j) => a.vals[i] - a.vals[j]);
      case 'line': return [[0, a.b], [1, a.m + a.b]];
    }
  };

  /* ---------- generatorlar va darslar ro'yxati ---------- */
  KM.gens = {}; KM.lessons = []; KM.byId = {}; KM.planets = [];
  KM.G = (id, fn, meta) => { if (KM.gens[id]) throw new Error('dup gen ' + id); KM.gens[id] = { id, fn, meta: meta || {} }; };
  KM.make = (id, seed, lv) => {
    const g = KM.gens[id]; if (!g) throw new Error('no gen ' + id);
    const q = g.fn(KM.rng(KM.hash(id + ':' + seed + ':' + lv)), lv);
    q.id = id; q.seed = seed; q.lv = lv;
    return q;
  };
  /* savolning "barmoq izi": bir testda takror chiqmasligi uchun */
  KM.qkey = (q) => q.id + '|' + (q.q ? q.q.en : '') + '|' + (q.m || '') + '|' + (q.v ? JSON.stringify(q.v) : '') + (q.a.t === 'order' ? q.a.vals.slice().sort().join() : q.a.t === 'choice' ? q.a.opts.map((o) => (typeof o === 'object' ? o.en : o)).sort().join() : '');
  KM.fresh = (id, lv, seen) => {
    let q; for (let i = 0; i < 60; i++) { q = KM.make(id, KM.newSeed(), lv); if (!seen || !seen.has(KM.qkey(q))) break; }
    if (seen) seen.add(KM.qkey(q));
    return q;
  };
  KM.lesson = (id, o) => {
    const l = Object.assign({ id, planet: KM.curPlanet }, o); KM.lessons.push(l); KM.byId[id] = l;
    KM.planets.find((p) => p.n === l.planet).lessons.push(l);
  };
  KM.planet = (n, o) => { KM.curPlanet = n; KM.planets.push(Object.assign({ n, lessons: [] }, o)); };
})();
