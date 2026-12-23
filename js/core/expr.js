/* PARVOZ — ifoda tahlilchisi: matn -> daraxt -> son / TeX / ko'phad */
(function () {
  'use strict';
  const KM = window.KM;
  const FN = ['arcsin', 'arccos', 'arctan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'abs', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'log', 'ln', 'exp'];
  const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };

  function tokenize(s) {
    s = s.replace(/[−–—]/g, '-').replace(/[·×∙⋅•]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^').replace(/∞/g, 'inf');
    const T = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { T.push({ k: 'sp' }); i++; continue; }
      let m = /^(\d+([.,]\d+)?|[.,]\d+)/.exec(s.slice(i));
      if (m) { T.push({ k: 'n', raw: m[0].replace(',', '.'), v: parseFloat(m[0].replace(',', '.')) }); i += m[0].length; continue; }
      if (SUP[c] !== undefined) { let v = ''; while (i < s.length && SUP[s[i]] !== undefined) v += SUP[s[i++]]; T.push({ k: '^' }, { k: 'n', raw: v, v: +v }); continue; }
      if (c === 'π') { T.push({ k: 'pi' }); i++; continue; }
      if (c === '√') { T.push({ k: 'fn', n: 'sqrt', sym: true }); i++; continue; }
      if (c === '∛') { T.push({ k: 'fn', n: 'cbrt', sym: true }); i++; continue; }
      if (/[a-zA-Z]/.test(c)) {
        const w = /^[a-zA-Z]+/.exec(s.slice(i))[0]; const lw = w.toLowerCase();
        const f = FN.find((n) => lw.startsWith(n));
        if (f) { T.push({ k: 'fn', n: f.replace(/^arc/, 'a') }); i += f.length; continue; }
        if (lw.startsWith('pi')) { T.push({ k: 'pi' }); i += 2; continue; }
        T.push({ k: 'v', n: c }); i++; continue;
      }
      if ('+-*/^()|%°=,;'.includes(c)) { T.push({ k: c }); i++; continue; }
      if (c === ':') { T.push({ k: '/' }); i++; continue; }
      throw new Error('char ' + c);
    }
    /* aralash son: "1 1/2" */
    const O = [];
    for (let j = 0; j < T.length; j++) {
      const a = T[j];
      if (a.k === 'n' && T[j + 1] && T[j + 1].k === 'sp') {
        let q = j + 1; while (T[q] && T[q].k === 'sp') q++;
        if (T[q] && T[q].k === 'n' && T[q + 1] && T[q + 1].k === '/' && T[q + 2] && T[q + 2].k === 'n' && Number.isInteger(a.v) && Number.isInteger(T[q].v) && Number.isInteger(T[q + 2].v)) {
          O.push({ k: 'mix', w: a.v, n: T[q].v, d: T[q + 2].v }); j = q + 2; continue;
        }
        if (T[q] && T[q].k === 'n') throw new Error('two numbers');
      }
      if (a.k !== 'sp') O.push(a);
    }
    return O;
  }

  function parse(str) {
    const T = tokenize(String(str)); let p = 0;
    if (!T.length) throw new Error('empty');
    let bars = 0;
    const pk = () => (T[p] ? T[p].k : null);
    const eat = (k) => { if (pk() !== k) throw new Error('expected ' + k); return T[p++]; };
    const expr = () => {
      let a = term();
      while (pk() === '+' || pk() === '-') { const o = T[p++].k; a = { t: o, a, b: term() }; }
      return a;
    };
    const starts = () => { const k = pk(); return k === 'n' || k === 'mix' || k === 'v' || k === 'pi' || k === 'fn' || k === '(' || (k === '|' && bars === 0); };
    const term = () => {
      let a = unary();
      for (;;) {
        if (pk() === '*' || pk() === '/') { const o = T[p++].k; a = { t: o, a, b: unary() }; }
        else if (starts()) { a = { t: '*', a, b: power(), imp: true }; }
        else return a;
      }
    };
    const unary = () => {
      if (pk() === '-') { p++; return { t: 'neg', a: unary() }; }
      if (pk() === '+') { p++; return unary(); }
      return power();
    };
    const power = () => {
      let a = post();
      if (pk() === '^') { p++; a = { t: '^', a, b: unary() }; }
      return a;
    };
    const post = () => {
      let a = prim();
      while (pk() === '%' || pk() === '°') { const k = T[p++].k; a = k === '%' ? { t: 'pct', a } : { t: 'deg', a }; }
      return a;
    };
    const prim = () => {
      const k = pk();
      if (k === 'n') { const x = T[p++]; return { t: 'n', v: x.v, raw: x.raw }; }
      if (k === 'mix') { const x = T[p++]; return { t: 'mix', w: x.w, n: x.n, d: x.d }; }
      if (k === 'v') return { t: 'v', n: T[p++].n };
      if (k === 'pi') { p++; return { t: 'pi' }; }
      if (k === '(') { p++; const a = expr(); if (pk() === ')') p++; else if (pk() !== null) throw new Error(')'); return { t: 'par', a }; }
      if (k === '|') { p++; bars++; const a = expr(); eat('|'); bars--; return { t: 'f', n: 'abs', a }; }
      if (k === 'fn') {
        const f = T[p++]; let base = null, pw = null;
        if (f.n === 'log' && pk() === 'n' && T[p + 1] && T[p + 1].k === '(') base = { t: 'n', v: T[p++].v };
        if (pk() === '^') { p++; pw = unaryPow(); }
        let a;
        if (pk() === '(') { p++; a = expr(); if (pk() === ')') p++; else if (pk() !== null) throw new Error(')'); }
        else if (f.sym) a = prim();
        else { a = post(); while (!f.sym && (pk() === 'v' || pk() === 'pi')) a = { t: '*', a, b: power(), imp: true }; }
        let node = { t: 'f', n: f.n, a, base };
        if (pw) node = { t: '^', a: node, b: pw };
        return node;
      }
      throw new Error('unexpected ' + k);
    };
    const unaryPow = () => (pk() === '-' ? (p++, { t: 'neg', a: prim() }) : prim());
    const r = expr();
    if (p < T.length) throw new Error('extra ' + pk());
    return r;
  }

  const strip = (a) => { while (a.t === 'par') a = a.a; return a; };
  function ratOf(a) { /* aniq kasr yoki null */
    a = strip(a); const F = KM.F;
    switch (a.t) {
      case 'n': { const s = a.raw || String(a.v); const i = s.indexOf('.'); if (i < 0) return F(a.v); const d = s.length - i - 1; if (d > 9) return null; return F(Math.round(a.v * Math.pow(10, d)), Math.pow(10, d)); }
      case 'mix': return a.d ? F(a.w * a.d + a.n, a.d) : null;
      case 'neg': { const x = ratOf(a.a); return x && F(-x.n, x.d); }
      case 'pct': { const x = ratOf(a.a); return x && F(x.n, x.d * 100); }
      case '+': case '-': case '*': case '/': {
        const x = ratOf(a.a), y = ratOf(a.b); if (!x || !y) return null;
        if (a.t === '/' && y.n === 0) return null;
        return a.t === '+' ? KM.fadd(x, y) : a.t === '-' ? KM.fsub(x, y) : a.t === '*' ? KM.fmul(x, y) : KM.fdiv(x, y);
      }
      case '^': { const x = ratOf(a.a), y = ratOf(a.b); if (!x || !y || y.d !== 1 || Math.abs(y.n) > 40) return null; if (y.n < 0 && x.n === 0) return null; const k = Math.abs(y.n); const n = Math.pow(x.n, k), d = Math.pow(x.d, k); if (Math.abs(n) > 9e15 || d > 9e15) return null; return y.n < 0 ? F(d, n) : F(n, d); }
      default: return null;
    }
  }

  function ev(a, env) {
    switch (a.t) {
      case 'n': return a.v;
      case 'mix': return a.w + a.n / a.d;
      case 'v': { if (a.n === 'e' && !(env && 'e' in env)) return Math.E; const v = env && env[a.n]; return v === undefined ? NaN : v; }
      case 'pi': return Math.PI;
      case 'par': return ev(a.a, env);
      case '+': return ev(a.a, env) + ev(a.b, env);
      case '-': return ev(a.a, env) - ev(a.b, env);
      case '*': return ev(a.a, env) * ev(a.b, env);
      case '/': { const d = ev(a.b, env); return d === 0 ? NaN : ev(a.a, env) / d; }
      case 'neg': return -ev(a.a, env);
      case 'pct': return ev(a.a, env) / 100;
      case 'deg': return (ev(a.a, env) * Math.PI) / 180;
      case '^': {
        const x = ev(a.a, env), y = ev(a.b, env);
        if (x < 0 && !Number.isInteger(y)) { const q = ratOf(a.b); if (q && q.d % 2 === 1) return (q.n % 2 ? -1 : 1) * Math.pow(-x, y); return NaN; }
        if (x === 0 && y <= 0) return y === 0 ? 1 : NaN;
        return Math.pow(x, y);
      }
      case 'f': {
        const x = ev(a.a, env);
        switch (a.n) {
          case 'sqrt': return x < 0 ? NaN : Math.sqrt(x);
          case 'cbrt': return Math.cbrt(x);
          case 'abs': return Math.abs(x);
          case 'sin': return Math.sin(x);
          case 'cos': return Math.cos(x);
          case 'tan': { const c = Math.cos(x); return Math.abs(c) < 1e-12 ? NaN : Math.sin(x) / c; }
          case 'cot': { const s = Math.sin(x); return Math.abs(s) < 1e-12 ? NaN : Math.cos(x) / s; }
          case 'sec': return 1 / Math.cos(x);
          case 'csc': return 1 / Math.sin(x);
          case 'asin': return Math.asin(x);
          case 'acos': return Math.acos(x);
          case 'atan': return Math.atan(x);
          case 'exp': return Math.exp(x);
          case 'ln': return x <= 0 ? NaN : Math.log(x);
          case 'log': return x <= 0 ? NaN : Math.log(x) / Math.log(a.base ? a.base.v : 10);
        }
      }
    }
    return NaN;
  }

  /* ---------- daraxt -> TeX (yozayotganda jonli ko'rinish) ---------- */
  const prec = { '+': 1, '-': 1, neg: 1.5, '*': 2, '/': 9, '^': 4 };
  function tx(a) {
    const w = (n, lvl) => { const s = tx(n); const pr = prec[n.t]; return pr !== undefined && pr < lvl ? `\\left(${s}\\right)` : s; };
    switch (a.t) {
      case 'n': return a.raw || String(a.v);
      case 'mix': return `${a.w}\\tfrac{${a.n}}{${a.d}}`;
      case 'v': return a.n;
      case 'pi': return '\\pi ';
      case 'par': return `\\left(${tx(a.a)}\\right)`;
      case '+': case '-': return `${tx(a.a)} ${a.t} ${w(a.b, 1.2)}`;
      case '*': return a.imp && strip(a.b).t !== 'n' && a.b.t !== 'mix' ? `${w(a.a, 2)}${w(a.b, 2)}` : `${w(a.a, 2)} \\cdot ${w(a.b, 1.6)}`;
      case '/': return `\\frac{${tx(strip(a.a))}}{${tx(strip(a.b))}}`;
      case 'neg': return `-${w(a.a, 1.6)}`;
      case 'pct': return `${tx(a.a)}\\%`;
      case 'deg': return `${tx(a.a)}^{\\circ}`;
      case '^': return a.a.t === '/' || a.a.t === 'neg' || a.a.t === '^' ? `\\left(${tx(a.a)}\\right)^{${tx(strip(a.b))}}` : `${w(a.a, 4)}^{${tx(strip(a.b))}}`;
      case 'f': {
        const x = tx(strip(a.a));
        if (a.n === 'sqrt') return `\\sqrt{${x}}`;
        if (a.n === 'cbrt') return `\\sqrt[3]{${x}}`;
        if (a.n === 'abs') return `\\left|${x}\\right|`;
        if (a.n === 'exp') return `e^{${x}}`;
        const nm = { asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan', sin: '\\sin', cos: '\\cos', tan: '\\tan', cot: '\\cot', sec: '\\sec', csc: '\\csc', ln: '\\ln', log: '\\log' }[a.n];
        return `${nm}${a.base ? `_{${a.base.v}}` : ''}\\left(${x}\\right)`;
      }
    }
    return '';
  }

  /* ---------- ko'phadga yoyish: {monom: kasr} yoki null ---------- */
  function polyOf(a) {
    const F = KM.F;
    const add = (p, q, s) => { const o = Object.assign({}, p); for (const k in q) { const v = KM.fadd(o[k] || F(0), KM.fmul(q[k], s)); if (v.n === 0) delete o[k]; else o[k] = v; } return o; };
    const mulKey = (x, y) => { const m = {}; const rd = (s) => s.replace(/([a-zA-Z])(\d+)/g, (_, v, e) => { m[v] = (m[v] || 0) + +e; }); rd(x); rd(y); return Object.keys(m).sort().filter((v) => m[v]).map((v) => v + m[v]).join(''); };
    const mul = (p, q) => { let o = {}; for (const i in p) for (const j in q) o = add(o, { [mulKey(i, j)]: KM.fmul(p[i], q[j]) }, 1); return o; };
    const r = ratOf(a); if (r) return r.n === 0 ? {} : { '': r };
    a = strip(a);
    switch (a.t) {
      case 'v': return { [a.n + '1']: F(1) };
      case 'neg': { const p = polyOf(a.a); return p && add({}, p, -1); }
      case '+': case '-': { const p = polyOf(a.a), q = polyOf(a.b); return p && q && add(p, q, a.t === '+' ? 1 : -1); }
      case '*': { const p = polyOf(a.a), q = polyOf(a.b); return p && q && mul(p, q); }
      case '/': { const p = polyOf(a.a), d = ratOf(a.b); return p && d && d.n !== 0 ? add({}, p, F(d.d, d.n)) : null; }
      case '^': { const p = polyOf(a.a), e = ratOf(a.b); if (!p || !e || e.d !== 1 || e.n < 0 || e.n > 12) return null; let o = { '': F(1) }; for (let i = 0; i < e.n; i++) o = mul(o, p); return o; }
    }
    return null;
  }
  /* yuqori darajadagi qo'shiluvchilar soni */
  const terms = (a) => { a = strip(a); return a.t === '+' || a.t === '-' ? terms(a.a) + terms(a.b) : a.t === 'neg' ? terms(a.a) : 1; };
  /* ko'paytuvchilar ro'yxati [{node, pow}] */
  const factors = (a) => {
    a = strip(a);
    if (a.t === '*') return factors(a.a).concat(factors(a.b));
    if (a.t === 'neg') return [{ node: { t: 'n', v: -1, raw: '-1' }, pow: 1 }].concat(factors(a.a));
    if (a.t === '^') { const e = ratOf(a.b); if (e && e.d === 1 && e.n > 0) return factors(a.a).map((f) => ({ node: f.node, pow: f.pow * e.n })); }
    return [{ node: a, pow: 1 }];
  };
  const some = (a, fn) => { if (!a || typeof a !== 'object') return false; if (fn(a)) return true; return some(a.a, fn) || some(a.b, fn); };
  const varsOf = (a, s = new Set()) => { if (a && typeof a === 'object') { if (a.t === 'v') s.add(a.n); varsOf(a.a, s); varsOf(a.b, s); } return s; };

  KM.X = { parse, ev, tx, ratOf, polyOf, terms, factors, some, varsOf, strip, val: (s, env) => ev(parse(s), env || {}) };
})();
