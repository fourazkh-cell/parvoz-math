/* PARVOZ — yadro: tasodif, kasrlar, TeX yordamchilari, matn formatlash */
(function () {
  'use strict';
  const KM = (window.KM = window.KM || {});

  /* ---------- ikki tilli matn ---------- */
  KM.L = (uz, en) => ({ uz, en: en === undefined ? uz : en });
  KM.R = String.raw;

  /* ---------- tasodifiy sonlar (urug' bilan: bir xil urug' = bir xil savol) ---------- */
  KM.hash = (s) => {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  KM.rng = (seed) => {
    let a = typeof seed === 'number' ? seed >>> 0 : KM.hash(seed);
    a = (a ^ 0x9e3779b9) >>> 0;
    const f = () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f(); f();
    const r = {
      f,
      int: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)),
      nz: (lo, hi) => { let v; do { v = r.int(lo, hi); } while (v === 0); return v; },
      pick: (arr) => arr[Math.floor(f() * arr.length)],
      bool: (p = 0.5) => f() < p,
      sign: () => (f() < 0.5 ? -1 : 1),
      shuffle: (arr) => {
        const b = arr.slice();
        for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
        return b;
      },
      /* shartga mos kelguncha qayta tanlash */
      until: (make, ok) => { for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('until: no match'); },
    };
    return r;
  };
  KM.newSeed = () => Math.floor(Math.random() * 2147483647);

  /* ---------- butun son va kasr ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  KM.gcd = gcd; KM.lcm = lcm;
  const F = (n, d = 1) => {
    if (typeof n === 'object') return n;
    if (d === 0) throw new Error('F: zero denominator');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    return { n: n / g + 0, d: d / g };
  };
  KM.F = F;
  KM.fadd = (a, b) => { a = F(a); b = F(b); return F(a.n * b.d + b.n * a.d, a.d * b.d); };
  KM.fsub = (a, b) => { a = F(a); b = F(b); return F(a.n * b.d - b.n * a.d, a.d * b.d); };
  KM.fmul = (a, b) => { a = F(a); b = F(b); return F(a.n * b.n, a.d * b.d); };
  KM.fdiv = (a, b) => { a = F(a); b = F(b); return F(a.n * b.d, a.d * b.n); };
  KM.fval = (a) => { a = F(a); return a.n / a.d; };
  KM.primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  KM.factorize = (n) => { const o = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { o.push(p); n /= p; } if (n > 1) o.push(n); return o; };
  KM.divisors = (n) => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };
  /* n = k^2 * m ko'rinishi: [k, m] */
  KM.sqParts = (n) => { let k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } return [k, n]; };
  /* suzuvchi nuqta xatosini yo'qotish */
  KM.rd = (x, dp = 10) => { const p = Math.pow(10, dp); const v = Math.round((x + Number.EPSILON * Math.sign(x)) * p) / p; return v === 0 ? 0 : v; };

  /* ---------- TeX yordamchilari ---------- */
  /* katta sonlar: 12500 -> 12_500 (ko'rsatishda inglizchada 12,500, o'zbekchada 12 500) */
  KM.n = (x) => {
    const neg = x < 0; let s = String(KM.rd(Math.abs(x)));
    let [i, d] = s.split('.');
    if (i.length > 3) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '_');
    return (neg ? '-' : '') + i + (d ? '.' + d : '');
  };
  KM.usd = (x) => { const v = KM.rd(x, 2); return '$' + (Number.isInteger(v) ? KM.n(v) : KM.n(Math.trunc(v)) + v.toFixed(2).slice(-3)); };
  KM.fr = (n, d) => { if (n < 0) return '-' + KM.fr(-n, d); return `\\frac{${n}}{${d}}`; };
  /* qisqartirilgan kasr yoki butun son */
  KM.ft = (f) => { f = F(f); return f.d === 1 ? String(f.n) : KM.fr(f.n, f.d); };
  /* aralash son */
  KM.mx = (f) => {
    f = F(f); const s = f.n < 0 ? '-' : ''; const a = Math.abs(f.n);
    if (a < f.d || f.d === 1) return KM.ft(f);
    return `${s}${Math.floor(a / f.d)}\\tfrac{${a % f.d}}{${f.d}}`;
  };
  KM.fsrc = (f) => { f = F(f); return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`; };
  /* manfiy bo'lsa qavsda */
  KM.pn = (x) => { const s = typeof x === 'object' ? KM.ft(x) : String(x); return s[0] === '-' ? `(${s})` : s; };
  /* ishorali qo'shiluvchi: " + 5" / " - 5" ; 0 bo'lsa bo'sh */
  KM.sg = (x) => { const f = F(x); if (f.n === 0) return ''; return f.n < 0 ? ` - ${KM.ft(F(-f.n, f.d))}` : ` + ${KM.ft(f)}`; };
  /* koeffitsient * belgi: 1x -> x, -1x -> -x */
  KM.cx = (c, sym) => { const f = F(c); if (f.n === 0) return '0'; if (f.d === 1 && f.n === 1) return sym; if (f.d === 1 && f.n === -1) return '-' + sym; return KM.ft(f) + sym; };
  /* ishorali had: " + 3x", " - x" */
  KM.scx = (c, sym) => { const f = F(c); if (f.n === 0) return ''; return f.n < 0 ? ' - ' + KM.cx(F(-f.n, f.d), sym) : ' + ' + KM.cx(f, sym); };
  /* ko'phad: koeffitsientlar yuqori darajadan */
  KM.poly = (cs, v = 'x') => {
    let out = ''; const N = cs.length - 1;
    cs.forEach((c, i) => {
      const f = F(c); if (f.n === 0) return; const p = N - i;
      const sym = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`;
      const neg = f.n < 0; const abs = F(Math.abs(f.n), f.d);
      const body = p === 0 ? KM.ft(abs) : KM.cx(abs, sym);
      out += out === '' ? (neg ? '-' : '') + body : (neg ? ' - ' : ' + ') + body;
    });
    return out || '0';
  };
  KM.psrc = (cs, v = 'x') => {
    let out = ''; const N = cs.length - 1;
    cs.forEach((c, i) => { const f = F(c); if (f.n === 0) return; const p = N - i; const a = `(${KM.fsrc(f)})`; out += (out ? '+' : '') + a + (p ? `*${v}^${p}` : ''); });
    return out || '0';
  };
  KM.pval = (cs, x) => cs.reduce((s, c) => s * x + KM.fval(c), 0);

  /* ---------- matnni HTML'ga aylantirish ---------- */
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  KM.esc = esc;
  const cache = new Map();
  const seps = (s, uz, math) => s.replace(/(\d)_(?=\d{3}(?!\d))/g, (m, a) => a + (uz ? (math ? '\\,' : '\u202f') : math ? '{,}' : ','));
  KM.tex = (src, display) => {
    const uz = KM.lang === 'uz';
    const key = (display ? 'D' : 'I') + (uz ? 'u' : 'e') + src;
    if (cache.has(key)) return cache.get(key);
    let html; src = src.replace(/^(cm|m|km)(?=\^\{?[23]\}?(\\text\{[^}]*\})?$)/, '\\mathrm{$1}'); /* o'lchov birligi tik yoziladi */
    { let k = 0; src = src.replace(/(\\left|\\right)?\|(\s*-)?/g, (m, lr, mn) => (lr || k++ % 2 || !mn ? m : '|{-}')); } /* |-5|: ochuvchi chiziqdan keyingi minus ishora bo'lib yozilsin */
    try { html = window.katex.renderToString(seps(src, uz, true), { displayMode: !!display, throwOnError: true, strict: false }); }
    catch (e) { console.error('TeX', src, e.message); html = `<code class="texerr">${esc(src)}</code>`; }
    if (cache.size > 3000) cache.clear();
    cache.set(key, html);
    return html;
  };
  /* o'zbekcha belgilar: o' g' -> o‘ g‘, tutuq belgisi -> ’ (Archivo shriftida shular eng toza ko'rinadi) */
  const quo = (s) => s.replace(/"([^"]*)"/g, '“$1”').replace(/«/g, '“').replace(/»/g, '”');
  KM.typo = (s, lang) => {
    if (lang === 'uz') s = s.replace(/([oOgG])['`’‘ʻ]/g, '$1‘').replace(/(\p{L})'/gu, '$1’');
    else s = s.replace(/(\p{L})'(?=\p{L})/gu, '$1’').replace(/(\p{L})'/gu, '$1’').replace(/so’m/g, 'so‘m');
    return quo(s);
  };
  const plain = (s, lang) => {
    s = seps(KM.typo(s, lang), lang === 'uz', false).replace(/(^|[\s(=:])-(?=\d)/g, '$1−');
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  };
  KM.fmt = (s) => {
    s = KM.t(s); if (s == null) return '';
    const lang = KM.lang;
    /* formuladan keyingi tinish belgisi yangi qatorga yolg'iz tushib qolmasin: uni formulaning ichiga qo'shamiz */
    const a = quo(String(s)).split('~');
    for (let i = 1; i < a.length - 1; i += 2) { const m = /^[.,:;!?)”]+/.exec(a[i + 1]); if (m) { a[i] += `\\text{${m[0]}}`; a[i + 1] = a[i + 1].slice(m[0].length); } }
    const short = (p) => p.replace(/\\[a-z]+/gi, 'x').replace(/[{}\s]/g, '').length <= 17; /* qisqa formula ikki qatorga bo'linmasin */
    return a.map((p, i) => (i % 2 ? (short(p) ? `<span class="nw">${KM.tex(p)}</span>` : KM.tex(p)) : plain(p, lang))).join('').replace(/(^|\s)([(“])(<span class="nw">)/g, '$1$3$2');
  };
  KM.t = (o) => (o == null ? '' : typeof o === 'object' ? (o[KM.lang] !== undefined ? o[KM.lang] : o.en) : String(o));
  /* faqat matn (atributlar uchun) */
  KM.tt = (o) => KM.typo(KM.t(o), KM.lang).replace(/~/g, '').replace(/\*\*/g, '').replace(/\^2/g, '²');

  /* ---------- DOM ---------- */
  KM.el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; };
  KM.$ = (sel, root) => (root || document).querySelector(sel);
  KM.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  KM.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  KM.reduced = () => (KM.S && KM.S.set && KM.S.set.calm) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
})();
