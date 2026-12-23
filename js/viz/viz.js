/* PARVOZ — jonli rasmlar (1-qism): asos, sonlar, kasr, foiz, tenglama */
(function () {
  'use strict';
  const KM = window.KM, { L, clamp, rd } = KM;
  const V = (KM.V = {});
  const NS = 'http://www.w3.org/2000/svg';
  const m = (x) => String(x).replace(/^-/, '−').replace(/\((-)/g, '(−');      /* chiroyli minus */
  const f2 = (x) => m(rd(x, 2));

  /* ---------- umumiy yordamchilar ---------- */
  const H = (KM.VH = {
    m, f2,
    /* qayta chiziladigan SVG */
    svg(host, w, h, draw, label) {
      const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('role', 'img'); s.style.maxWidth = Math.round(w * 1.12) + 'px';
      if (label) s.setAttribute('aria-label', KM.tt(label)); host.append(s);
      const o = { s, w, h, r() { s.innerHTML = draw(); }, pt(e) { const b = s.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * w, y: ((e.clientY - b.top) / b.height) * h }; } };
      o.r(); return o;
    },
    /* surish + klaviatura */
    drag(o, move, key) {
      const s = o.s; let on = false; s.classList.add('dragg'); s.style.touchAction = 'none';
      s.addEventListener('pointerdown', (e) => { if (move(o.pt(e), true, e) === false) return; on = true; try { s.setPointerCapture(e.pointerId); } catch (x) { /* */ } s.classList.add('on'); o.r(); e.preventDefault(); });
      s.addEventListener('pointermove', (e) => { if (on) { move(o.pt(e), false, e); o.r(); } });
      const up = () => { on = false; s.classList.remove('on'); }; s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
      if (key) { s.setAttribute('tabindex', '0'); s.addEventListener('keydown', (e) => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); key(d[0], d[1]); o.r(); }); }
    },
    line: (x1, y1, x2, y2, c, x) => `<line x1="${rd(x1, 2)}" y1="${rd(y1, 2)}" x2="${rd(x2, 2)}" y2="${rd(y2, 2)}" class="${c || 'ln'}" ${x || ''}/>`,
    rect: (x, y, w, h, c, x2) => `<rect x="${rd(x, 2)}" y="${rd(y, 2)}" width="${rd(Math.max(0, w), 2)}" height="${rd(Math.max(0, h), 2)}" class="${c || ''}" ${x2 || ''}/>`,
    circ: (x, y, r, c, x2) => `<circle cx="${rd(x, 2)}" cy="${rd(y, 2)}" r="${rd(r, 2)}" class="${c || ''}" ${x2 || ''}/>`,
    path: (d, c, x) => `<path d="${d}" class="${c || ''}" ${x || ''}/>`,
    poly: (ps, c, x) => `<polygon points="${ps.map((p) => p.map((z) => rd(z, 2)).join(',')).join(' ')}" class="${c || ''}" ${x || ''}/>`,
    tx: (x, y, s, c, a) => `<text x="${rd(x, 2)}" y="${rd(y, 2)}" class="${c || 't'}" text-anchor="${a || 'middle'}">${KM.esc(String(s))}</text>`,
    /* rasm ostidagi izoh satri */
    cap(host) { const d = document.createElement('div'); d.className = 'vcap'; d.setAttribute('aria-live', 'polite'); host.append(d); return (s) => { const h = KM.fmt(s); if (d._h !== h) { d._h = h; d.innerHTML = h; } }; },
    row(host, c) { const d = document.createElement('div'); d.className = 'vrow ' + (c || ''); host.append(d); return d; },
    btn(host, lab, fn, c) { const b = document.createElement('button'); b.type = 'button'; b.className = 'vb ' + (c || ''); b.innerHTML = KM.fmt(lab); b.addEventListener('click', () => { fn(b); if (KM.au) KM.au('tick'); }); host.append(b); return b; },
    /* − qiymat + */
    step(host, lab, get, set, lo, hi, st = 1) {
      const d = document.createElement('div'); d.className = 'vstep'; const nm = KM.tt(lab);
      d.innerHTML = `<button type="button" aria-label="${nm} −">−</button><span><i>${KM.fmt(lab)}</i><b></b></span><button type="button" aria-label="${nm} +">+</button>`;
      const b = d.querySelector('b'), [mi, pl] = d.querySelectorAll('button'); const up = () => { b.textContent = m(get()); mi.disabled = get() <= lo + 1e-9; pl.disabled = get() >= hi - 1e-9; };
      const go = (s) => { set(rd(clamp(get() + s, lo, hi), 4)); up(); if (KM.au) KM.au('tick'); }; mi.onclick = () => go(-st); pl.onclick = () => go(st); host.append(d); up(); return up;
    },
    slide(host, lab, lo, hi, st, v, fn) {
      const d = document.createElement('label'); d.className = 'vslide'; d.innerHTML = `<span>${KM.fmt(lab)}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${v}"><b>${m(v)}</b>`;
      const i = d.querySelector('input'), b = d.querySelector('b'); i.setAttribute('aria-label', KM.tt(lab)); i.addEventListener('input', () => { b.textContent = m(+i.value); fn(+i.value); }); host.append(d); return i;
    },
    /* "+ -3" kabi yozuvlarni tozalash */
    pretty(t) {
      return t.replace(/\+ -/g, '- ').replace(/- -/g, '+ ').replace(/([=(]\s*|^|[+\-] )1(?=\s*(?:[a-z(|]|\\sin|\\cos))/g, '$1').replace(/([=(]\s*|^)-1(?=\s*(?:[a-z(|]|\\sin|\\cos))/g, '$1-').replace(/\(1(?=[a-z])/g, '(')
        .replace(/ [+-] 0(?:x\^\d|x)(?![\d.])/g, '').replace(/= 0(?:x\^\d|x) \+ /g, '= ').replace(/= 0(?:x\^\d|x) - /g, '= -').replace(/= 0(?:x\^\d|x)$/, '= 0').replace(/ [+-] 0(?![\d.x])/g, '');
    },
  });
  const { svg, drag, line, rect, circ, path, poly, tx, cap, row, btn, step, slide } = H;
  KM.viz = (spec, host) => {
    host.classList.add('viz', 'viz-' + spec.k); host.innerHTML = '';
    try { V[spec.k](spec, host); } catch (e) { console.error('viz', spec, e); host.innerHTML = ''; }
  };
  const again = (s, host) => KM.viz(s, host);

  /* ---------- xona birliklari ---------- */
  const PLN = [L('birlar', 'ones'), L("o'nlar", 'tens'), L('yuzlar', 'hundreds'), L('minglar', 'thousands'), L("o'n minglar", 'ten thousands'), L('yuz minglar', 'hundred thousands'), L('millionlar', 'millions')];
  V.pv = (s, host) => {
    let v = s.n; const big = String(v).length > 4; const N = Math.max(3, String(v).length); const wrap = row(host, 'pv'), cp = cap(host);
    const block = (p, d) => { const o = []; for (let i = 0; i < d; i++) o.push(p === 0 ? '<i class="u1"></i>' : p === 1 ? '<i class="u10"></i>' : p === 2 ? '<i class="u100"></i>' : '<i class="u1000"></i>'); return o.join(''); };
    const dr = () => {
      const ds = String(v).padStart(N, '0').split('').map(Number); wrap.innerHTML = '';
      ds.forEach((d, i) => { const p = N - 1 - i; const c = document.createElement('div'); c.className = 'pvc'; c.innerHTML = `<small>${KM.fmt(PLN[p] || '')}</small>${big ? '' : `<div class="pvb">${block(p, d)}</div>`}${s.drag ? `<button type="button" aria-label="+${10 ** p}">+</button>` : ''}<b>${d}</b>${s.drag ? `<button type="button" aria-label="−${10 ** p}">−</button>` : ''}`; if (s.drag) { const [u, w] = c.querySelectorAll('button'); u.disabled = d === 9; w.disabled = d === 0; u.onclick = () => { v += 10 ** p; dr(); KM.au && KM.au('tick'); }; w.onclick = () => { v -= 10 ** p; dr(); KM.au && KM.au('tick'); }; } wrap.append(c); });
      if (s.drag) { const ps = ds.map((d, i) => d * 10 ** (N - 1 - i)).filter(Boolean); cp(`~${(ps.length ? ps : [0]).map(KM.n).join(' + ')} = ${KM.n(v)}~`); }
    }; dr();
  };

  /* ---------- son o'qi ---------- */
  V.nl = (s, host) => {
    const W = 560, HH = s.jump || s.jump2 ? 150 : 104, y = s.jump2 ? 82 : s.jump ? 96 : 56, a = s.min, b = s.max, X = (v) => 26 + ((v - a) / (b - a)) * (W - 52);
    let v = s.drag, ray = s.ray ? s.ray.slice() : null, jump = s.jump ? s.jump.map((j) => j.slice()) : null, pl = s.play ? s.play.slice() : null;
    const n = Math.round((b - a) / s.step), dp = (String(s.step).split('.')[1] || '').length; let ev = 1; while (n / ev > 21 || (n > 21 && a <= -10 && n / ev > 14)) ev++;
    if (n > 21 && ev === 3) ev = 5; const mid = s.step < 1 ? 10 : 5;
    const arc = (p, q, lab, up, c) => { const x1 = X(p), x2 = X(q), h = Math.min(56, 18 + Math.abs(x2 - x1) * 0.22) * (up ? -1 : 1), my = y + h * 1.0; const dir = x2 > x1 ? 1 : -1; return path(`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 2 * h} ${x2} ${y}`, 'arc ' + (c || '')) + poly([[x2, y], [x2 - 9 * dir - 3 * dir * 0, y + (up ? -11 : 11)], [x2 - 1 * dir, y + (up ? -13 : 13)]], 'arcf ' + (c || '')) + tx((x1 + x2) / 2, my + (up ? -7 : 18), m(lab), 't b'); };
    const o = svg(host, W, HH, () => {
      let g = line(8, y, W - 8, y, 'ax') + poly([[W - 2, y], [W - 12, y - 5], [W - 12, y + 5]], 'axf') + poly([[2, y], [12, y - 5], [12, y + 5]], 'axf');
      for (let i = 0; i <= n; i++) { const t = rd(a + i * s.step, 6), big = i % ev === 0 || n <= 21; const M = n <= 21 ? 1 : i % mid === 0; g += line(X(t), y - (M ? 7 : 4), X(t), y + (M ? 7 : 4), 'ax'); if (n <= 21 ? ((n > 14 && dp) || (dp > 2 && n > 6) ? i % 2 === 0 : 1) : big && i % ev === 0) g += tx(X(t), y + 24, m(dp ? t.toFixed(dp) : t), t === 0 ? 't b' : 't'); }
      if (ray) { const [r, q] = ray, R = q[0] === '>'; g += line(X(r), y, R ? W - 10 : 10, y, 'seg') + poly(R ? [[W - 2, y], [W - 15, y - 8], [W - 15, y + 8]] : [[2, y], [15, y - 8], [15, y + 8]], 'arcf') + circ(X(r), y, 8, q.length > 1 ? 'dot' : 'dot open'); }
      if (s.seg) { const [p, q, s1, s2] = s.seg; g += line(X(p), y, X(q), y, 'seg') + circ(X(p), y, 8, s1.length > 1 ? 'dot' : 'dot open') + circ(X(q), y, 8, s2.length > 1 ? 'dot' : 'dot open'); }
      if (jump) jump.forEach((j) => { g += arc(j[0], j[1], j[2], true); });
      if (s.jump2) s.jump2.forEach((j) => { g += arc(j[0], j[1], j[2], false, 'two'); });
      if (jump) g += circ(X(jump[0][0]), y, 6, 'dot2');
      let lx = -99, up = 0; (s.pts || []).slice().sort((p, q) => p[0] - q[0]).forEach((p) => { const px = X(p[0]); up = px - lx < 38 && !up ? 17 : 0; lx = px; g += circ(px, y, 7, 'dot') + (p[1] === '' ? '' : tx(px, y - 16 - up, m(p[1]), 't b')); });
      if (s.abs && v) g += line(X(0), y, X(v), y, 'seg') + tx((X(0) + X(v)) / 2, y - 14, Math.abs(v), 't b big');
      if (v !== undefined && !ray) g += circ(X(v), y, 16, 'halo') + circ(X(v), y, 10, 'dot grab') + (s.abs ? '' : tx(X(v), y - 22, m(dp ? v.toFixed(dp) : v), 't b big'));
      if (s.raydrag) g += circ(X(ray[0]), y, 16, 'halo');
      return g;
    });
    const cp = s.drag !== undefined || pl ? cap(host) : null;
    const say = () => { if (s.raydrag) { const S = { '>': '>', '<': '<', '>=': '\\ge', '<=': '\\le' }; cp(`~x ${S[ray[1]]} ${ray[0]}~`); } else if (pl) cp(`~${pl[0]} + ${KM.pn(pl[1])} = ${pl[0] + pl[1]}~`); else if (s.abs) cp(`~\\left|${v}\\right| = ${Math.abs(v)}~`); };
    if (v !== undefined) drag(o, (p) => { v = rd(clamp(Math.round(((p.x - 26) / (W - 52)) * n) * s.step + a, a, b), 6); if (ray) ray[0] = v; say(); }, (dx, dy) => { v = rd(clamp(v + (dx || dy) * s.step, a, b), 6); if (ray) ray[0] = v; say(); });
    if (s.raydrag) { const r = row(host); ['<', '<=', '>', '>='].forEach((q) => btn(r, `~${{ '>': 'x >', '<': 'x <', '>=': 'x \\ge', '<=': 'x \\le' }[q]}~`, () => { ray[1] = q; o.r(); say(); })); }
    if (pl) { const r = row(host); const up = () => { jump = [[pl[0], pl[0] + pl[1], (pl[1] > 0 ? '+' : '') + pl[1]]]; if (!pl[1]) jump = [[pl[0], pl[0], '0']]; o.r(); say(); }; step(r, L('birinchi son', 'first number'), () => pl[0], (x) => { pl[0] = x; up(); }, -4, 4); step(r, L("qo'shiladigan son", 'number added'), () => pl[1], (x) => { pl[1] = x; up(); }, -4, 4); }
    if (cp) say();
  };

  /* ---------- ustun usuli ---------- */
  V.col = (s, host) => {
    const B = s.base || 10; const pa = (x) => (B === 2 ? String(x).split('').map(Number) : String(x).split('').map(Number)); const A1 = pa(s.a), B1 = pa(s.b); const N = Math.max(A1.length, B1.length) + 1; const pad = (d) => Array(N - d.length).fill(null).concat(d); const top = pad(A1), bot = pad(B1);
    const car = Array(N).fill(''), res = Array(N).fill(''); let k = 0; const box = row(host, 'colw'), cp = s.play || s.base ? cap(host) : null;
    const steps = []; { let c = 0; const T = top.map((x) => x || 0), U = bot.map((x) => x || 0); for (let i = N - 1; i >= 0; i--) { if (top[i] === null && bot[i] === null && !c) break; if (s.op === '+') { const z = T[i] + U[i] + c; steps.push({ i, d: z % B, c: Math.floor(z / B), t: [T[i], U[i], c] }); c = Math.floor(z / B); } else { let t = T[i] - c, br = 0; if (t < U[i]) { t += 10; br = 1; } if (top[i] === null) break; steps.push({ i, d: t - U[i], c: br, t: [T[i], U[i], c] }); c = br; } } }
    const dr = () => { box.innerHTML = `<table class="col"><tr class="car">${car.map((c) => `<td>${c}</td>`).join('')}</tr><tr>${top.map((d) => `<td>${d === null ? '' : d}</td>`).join('')}</tr><tr class="bot">${bot.map((d, i) => `<td>${i === 0 ? { '+': '+', '-': '−' }[s.op] : d === null ? '' : d}</td>`).join('')}</tr>${cp ? `<tr class="res">${res.map((d, i) => `<td class="${steps[k - 1] && steps[k - 1].i === i ? 'now' : ''}">${d}</td>`).join('')}</tr>` : ''}</table>`; }; dr();
    if (cp) {
      cp(L("Eng o'ng ustundan boshlaymiz.", 'Start from the right-most column.')); const r = row(host); const b = btn(r, L('Keyingi ustun', 'Next column'), () => {
        if (k >= steps.length) { again(s, host); return; } const q = steps[k++]; const last = k === steps.length; res[q.i] = last && q.d === 0 && k > 1 ? '' : q.d; if (q.c && q.i > 0) car[q.i - 1] = s.op === '+' ? '1' : '−1'; dr();
        const z = q.t[0] + q.t[1] + q.t[2]; cp(s.op === '+' ? L(`~${q.t[0]} + ${q.t[1]}${q.t[2] ? ' + 1' : ''} = ${B === 2 ? z.toString(2) : z}~${B === 2 && z > 1 ? ' (ikkilikda)' : ''}${q.c ? `. ~${q.d}~ ni yozamiz, ~1~ ni chapga ko'chiramiz.` : ''}`, `~${q.t[0]} + ${q.t[1]}${q.t[2] ? ' + 1' : ''} = ${B === 2 ? z.toString(2) : z}~${B === 2 && z > 1 ? ' (in binary)' : ''}${q.c ? `. Write ~${q.d}~ and carry ~1~.` : ''}`) : q.c ? L(`~${q.t[0] - q.t[2]}~ dan ~${q.t[1]}~ ayrilmaydi. Chapdan ~10~ qarz olamiz: ~${q.t[0] - q.t[2] + 10} - ${q.t[1]} = ${q.d}~`, `~${q.t[1]}~ does not fit in ~${q.t[0] - q.t[2]}~. Borrow ~10~ from the left: ~${q.t[0] - q.t[2] + 10} - ${q.t[1]} = ${q.d}~`) : L(`~${q.t[0]}${q.t[2] ? ' - 1' : ''} - ${q.t[1]} = ${q.d}~`, `~${q.t[0]}${q.t[2] ? ' - 1' : ''} - ${q.t[1]} = ${q.d}~`));
        if (last) b.innerHTML = KM.fmt(L('Boshidan', 'Start over'));
      });
    }
  };

  /* ---------- nuqtalar to'ri ---------- */
  V.arr = (s, host) => {
    let r = s.r, c = s.c; const mx = 12, mr = s.sq ? 10 : 8, U = 30; const cols = s.drag ? (s.sq ? 10 : mx) : c, rows = s.drag ? (s.sq ? 10 : mr) : r; const u = s.drag ? 26 : Math.min(U, 330 / Math.max(cols, rows)); const W = Math.max(cols * u + 60, 200), HH = rows * u + 44; const cp = cap(host); const area = s.sq || s.pa;
    const say = () => { if (s.hide || s.ask) cp(''); else if (s.pa) cp(L(`Yuza ~${c} \\cdot ${r} = ${r * c}~, perimetr ~2 \\cdot (${c} + ${r}) = ${2 * (r + c)}~`, `Area ~${c} \\cdot ${r} = ${r * c}~, perimeter ~2 \\cdot (${c} + ${r}) = ${2 * (r + c)}~`)); else if (s.sq) cp(`~${r}^{2} = ${r} \\cdot ${r} = ${r * r}~`); else if (s.goal) cp(r * c === s.goal ? L(`Topding: ~${r} \\cdot ${c} = ${s.goal}~`, `Found one: ~${r} \\cdot ${c} = ${s.goal}~`) : L(`~${r} \\cdot ${c} = ${r * c}~. Endi ~${s.goal}~ chiqar.`, `~${r} \\cdot ${c} = ${r * c}~. Now make ~${s.goal}~.`)); else cp(`~${r} \\cdot ${c} = ${r * c}~`); };
    host.insertBefore(host.lastChild, null);
    const o = svg(host, W, HH, () => { let g = ''; const x0 = 34, y0 = 26; if (s.drag) for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) g += circ(x0 + (j + 0.5) * u, y0 + (i + 0.5) * u, 2, 'faint'); for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) g += area ? rect(x0 + j * u, y0 + i * u, u, u, 'cell' + (s.pa && (i === 0 || j === 0 || i === r - 1 || j === c - 1) ? '' : '')) : circ(x0 + (j + 0.5) * u, y0 + (i + 0.5) * u, u * 0.33, i % 2 ? 'f1' : 'f1 lt'); if (area) g += rect(x0, y0, c * u, r * u, s.pa ? 'frame hot' : 'frame'); g += tx(x0 + (c * u) / 2, 17, s.hide ? '?' : c, 't b') + tx(20, y0 + (r * u) / 2 + 5, s.hide ? '?' : r, 't b'); if (s.hide) g += rect(x0 + (c * u) / 2 - 34, y0 + (r * u) / 2 - 21, 68, 42, 'plate', 'rx="10"') + tx(x0 + (c * u) / 2, y0 + (r * u) / 2 + 9, r * c, 't b huge'); if (s.drag) g += circ(x0 + c * u, y0 + r * u, 15, 'halo') + circ(x0 + c * u, y0 + r * u, 8, 'dot grab'); return g; });
    if (s.drag) drag(o, (p) => { const nc = clamp(Math.round((p.x - 34) / u), 1, cols), nr = clamp(Math.round((p.y - 26) / u), 1, rows); if (s.sq) { r = c = Math.max(nc, nr); } else { c = nc; r = nr; } say(); }, (dx, dy) => { if (s.sq) r = c = clamp(r + (dx || dy), 1, 10); else { c = clamp(c + dx, 1, cols); r = clamp(r - dy, 1, rows); } say(); });
    host.append(host.querySelector('.vcap')); say();
  };

  /* ---------- yuza modeli ---------- */
  V.am = (s, host) => {
    const T = (a) => { const q = /^(-?\d*)(x?)$/.exec(String(a)); return { c: q[1] === '' ? 1 : +q[1], p: q[2] ? 1 : 0 }; }, sh = (t) => (t.p ? (t.c === 1 ? '' : t.c) + 'x' + (t.p > 1 ? '²' : '') : String(t.c)); const w = s.w.map(T), h = s.h.map(T); const sz = (t) => (t.p ? 150 + 20 * (t.c - 1) : clamp(34 + Math.abs(t.c) * 9, 52, 190)); const ws = w.map(sz), hs = h.map((t) => sz(t) * (h.length > 1 || h[0].p ? 0.72 : 0.9)); const W = ws.reduce((a, b) => a + b, 0) + 70, HH = hs.reduce((a, b) => a + b, 0) + 46; let shown = 0; const tot = w.length * h.length; const cp = cap(host);
    const o = svg(host, W, HH, () => { let g = '', y = 32, k = 0; h.forEach((a, i) => { let x = 48; w.forEach((b, j) => { const on = k < shown; g += rect(x, y, ws[j], hs[i], `ar a${(i + j) % 2 ? 2 : a.p + b.p ? 1 : 3}`) + tx(x + ws[j] / 2, y + hs[i] / 2 + 7, on ? sh({ c: a.c * b.c, p: a.p + b.p }) : '?', 't b big'); if (i === 0) g += tx(x + ws[j] / 2, 22, sh(b), 't b'); x += ws[j]; k++; }); g += tx(30, y + hs[i] / 2 + 5, sh(a), 't b'); y += hs[i]; }); return g; });
    const terms = []; h.forEach((a) => w.forEach((b) => terms.push({ c: a.c * b.c, p: a.p + b.p })));
    host.append(host.querySelector('.vcap')); const r = row(host); const b = btn(r, L("Keyingi bo'lak", 'Next piece'), () => { if (shown >= tot) { again(s, host); return; } shown++; o.r(); const tt = (t) => sh(t).replace('²', '^2'); cp(`~${terms.slice(0, shown).map(tt).join(' + ')}${shown === tot && tot > 1 ? (() => { const S2 = {}; terms.forEach((t) => { S2[t.p] = (S2[t.p] || 0) + t.c; }); return ' = ' + [2, 1, 0].filter((p) => S2[p]).map((p) => tt({ c: S2[p], p })).join(' + '); })() : ''}~`); if (shown === tot) b.innerHTML = KM.fmt(L('Boshidan', 'Start over')); });
  };

  /* ---------- qadamlar ---------- */
  V.steps = (s, host) => {
    let k = 1; const d = row(host, 'steps'); const r = row(host); const dr = () => { d.innerHTML = s.m.slice(0, k).map((t, i) => `<div class="${i === k - 1 && k > 1 ? 'new' : ''}">${KM.tex(t, true)}</div>`).join(''); };
    const b = btn(r, L('Keyingi qadam', 'Next step'), () => { if (k >= s.m.length) { k = 1; b.innerHTML = KM.fmt(L('Keyingi qadam', 'Next step')); } else k++; dr(); if (k === s.m.length) b.innerHTML = KM.fmt(L("Yana bir ko'raman", 'Show again')); }); dr();
  };

  /* ---------- Eratosfen g'alviri ---------- */
  V.sieve = (s, host) => {
    const off = {}, ps = []; const g = row(host, 'sieve'), cp = cap(host);
    const dr = () => { g.innerHTML = ''; for (let i = 1; i <= 50; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = i; b.className = i === 1 ? 'x' : ps.includes(i) ? 'p' : off[i] ? 'x' : ''; b.disabled = i === 1 || !!off[i]; b.onclick = () => { if (ps.includes(i)) return; ps.push(i); for (let j = 2 * i; j <= 50; j += i) if (!off[j]) off[j] = i; dr(); KM.au && KM.au('tick'); const left = []; for (let j = 2; j <= 50; j++) if (!off[j] && !ps.includes(j)) left.push(j); if (ps.includes(2) && ps.includes(3) && ps.includes(5) && ps.includes(7)) { left.forEach((j) => ps.push(j)); dr(); cp(L("Tayyor! Bo'yalganlari: ~50~ gacha bo'lgan barcha tub sonlar.", 'Done! The colored ones are all the primes up to ~50~.')); } else cp(L(`~${i}~ tub. Uning karralilari o'chirildi. Endi qolgan **eng kichik** sonni bos.`, `~${i}~ is prime. Its multiples are gone. Now tap the **smallest** number left.`)); }; g.append(b); } }; dr(); cp(L("~2~ ni bos: uning karralilari o'chadi.", 'Tap ~2~: its multiples get crossed out.'));
  };

  /* ---------- kasrlar ---------- */
  const bar = (x, y, w, h, n, d, c) => { let g = ''; for (let i = 0; i < d; i++) g += rect(x + (i * w) / d, y, w / d, h, i < n ? 'cell ' + (c || '') : 'cell off'); return g + rect(x, y, w, h, 'frame'); };
  V.fb = (s, host) => {
    let n = s.n, d = s.d; const cp = cap(host); const o = svg(host, 520, 84, () => bar(20, 14, 480, 50, n, d));
    const say = () => { const v = n / d; let t = `\\frac{${n}}{${d}}`; if (s.dec) t += ` = ${n} \\div ${d} ${rd(v, 3) === rd(v, 9) ? '=' : '\\approx'} ${rd(v, 3)}`; if (s.pct) t += ` = \\frac{${rd((n * 100) / d, 2)}}{100} = ${rd(v * 100, 2)}\\%`; if (s.of) { const q = (s.of * n) / d; t += ` \\cdot ${s.of} ${rd(q, 2) === rd(q, 9) ? '=' : '\\approx'} ${rd(q, 2)}`; } cp(`~${t}~`); };
    host.append(host.querySelector('.vcap')); if (s.drag) { const r = row(host); const u1 = step(r, L('surat', 'top'), () => n, (x) => { n = Math.min(x, d); o.r(); say(); u1(); }, 0, 12); step(r, L('maxraj', 'bottom'), () => d, (x) => { d = x; if (n > d) n = d; o.r(); say(); u1(); }, 1, 12); drag(o, (p) => { n = clamp(Math.ceil(((p.x - 20) / 480) * d), 0, d); say(); u1(); }); } say();
  };
  V.fbs = (s, host) => {
    const r = s.r.map((x) => x.slice()); const hh = 46; const o = svg(host, 540, r.length * hh + 10, () => r.map((q, i) => bar(76, 8 + i * hh, 450, 32, q[0], q[1], i % 2 ? 'two' : '') + tx(38, 30 + i * hh, `${q[0]}/${q[1]}`, 't b')).join(''));
    if (s.drag) { const w = row(host), cp = cap(host); const say = () => { const a = r[0][0] / r[0][1], b = r[1][0] / r[1][1]; cp(`~\\frac{${r[0][0]}}{${r[0][1]}} ${Math.abs(a - b) < 1e-9 ? '=' : a > b ? '>' : '<'} \\frac{${r[1][0]}}{${r[1][1]}}~`); }; r.forEach((q, i) => step(w, i ? L('pastki maxraj', 'lower denominator') : L('yuqori maxraj', 'upper denominator'), () => q[1], (x) => { q[1] = x; o.r(); say(); }, 1, 12)); say(); }
  };
  const wedge = (cx, cy, r, a, b, c) => { if (b - a > 0.9999) return circ(cx, cy, r, c); const p = (t) => [cx + r * Math.sin(2 * Math.PI * t), cy - r * Math.cos(2 * Math.PI * t)]; const [x1, y1] = p(a), [x2, y2] = p(b); return path(`M${cx} ${cy} L${rd(x1, 2)} ${rd(y1, 2)} A${r} ${r} 0 ${b - a > 0.5 ? 1 : 0} 1 ${rd(x2, 2)} ${rd(y2, 2)} Z`, c); };
  V.pie = (s, host) => {
    let n = s.n, d = s.d; const W = 520, R = 48; const o = svg(host, W, 116, () => { const k = Math.max(1, Math.ceil(n / d)); let g = ''; const x0 = W / 2 - ((k - 1) * 112) / 2; for (let i = 0; i < k; i++) for (let j = 0; j < d; j++) g += wedge(x0 + i * 112, 58, R, j / d, (j + 1) / d, i * d + j < n ? 'cell' : 'cell off'); return g; });
    if (s.drag) { const cp = cap(host); const say = () => { const w = Math.floor(n / d), q = n % d; cp(`~\\frac{${n}}{${d}}${n >= d ? ` = ${w}${q ? `\\tfrac{${q}}{${d}}` : ''}` : ''}~`); }; const r = row(host); const up = step(r, L('surat', 'top'), () => n, (x) => { n = x; o.r(); say(); }, 1, 4 * 3); step(r, L('maxraj', 'bottom'), () => d, (x) => { d = x; n = Math.min(n, 4 * d); o.r(); say(); up(); }, 2, 8); say(); }
  };
  V.fmul = (s, host) => {
    let k = 0; const { a, b, c, d } = s, W = 260, HH = 190; const cp = cap(host); const o = svg(host, W + 60, HH + 34, () => { let g = ''; for (let i = 0; i < d; i++) for (let j = 0; j < b; j++) { const v = j < a, h = i < c; g += rect(40 + (j * W) / b, 24 + (i * HH) / d, W / b, HH / d, `cell ${k >= 2 && v && h ? 'hot' : (k >= 0 && v) ? '' : k >= 1 && h ? 'two' : 'off'}`); } return g + rect(40, 24, W, HH, 'frame') + tx(40 + W / 2, 16, `${a}/${b}`, 't b') + (k >= 1 ? tx(20, 24 + HH / 2, `${c}/${d}`, 't b') : ''); });
    host.append(host.querySelector('.vcap')); const say = () => cp([`~\\frac{${a}}{${b}}~`, `~\\frac{${a}}{${b}} \\cdot \\frac{${c}}{${d}}~`, `~\\frac{${a} \\cdot ${c}}{${b} \\cdot ${d}} = \\frac{${a * c}}{${b * d}}~`][k]); btn(row(host), L('Keyingi qadam', 'Next step'), () => { k = (k + 1) % 3; o.r(); say(); }); say();
  };

  /* ---------- foiz va nisbat ---------- */
  V.pct = (s, host) => {
    let p = s.p; const u = 19; const o = svg(host, 210, 210, () => { let g = ''; for (let i = 0; i < 100; i++) g += rect(10 + (i % 10) * u, 10 + Math.floor(i / 10) * u, u - 2, u - 2, i < p ? 'cell' : 'cell off', 'rx="2"'); return g; });
    o.s.style.maxWidth = '230px'; const cp = cap(host); const say = () => cp(s.of ? (s.drag ? `~${p}\\% \\cdot ${s.of} = ${rd((p * s.of) / 100, 2)}~` : `~${p}\\%~`) : `~${p}\\% = \\frac{${p}}{100} = ${rd(p / 100, 2)}~`); if (s.drag) { slide(host, '%', 0, 100, 1, p, (x) => { p = x; o.r(); say(); }); host.append(host.querySelector('.vcap')); } say();
  };
  V.pct2 = (s, host) => {
    let a = s.a, b = s.b; const o = svg(host, 540, 128, () => bar(30, 28, 480, 34, a, b) + tx(30, 18, '0', 't') + tx(30 + (480 * a) / b, 18, a, 't b') + tx(510, 18, b, 't') + line(30 + (480 * a) / b, 24, 30 + (480 * a) / b, 104, 'dash') + rect(30, 76, 480, 22, 'cell off') + rect(30, 76, (480 * a) / b, 22, 'cell two') + tx(30, 118, '0%', 't') + tx(30 + (480 * a) / b, 118, `${rd((a / b) * 100, 1)}%`, 't b') + (a < b ? tx(510, 118, '100%', 't') : ''));
    const cp = cap(host), r = row(host); const say = () => cp(`~\\frac{${a}}{${b}} ${rd((a / b) * 100, 1) === rd((a / b) * 100, 8) ? '=' : '\\approx'} ${rd((a / b) * 100, 1)}\\%~`); const u = step(r, L("bo'lak", 'part'), () => a, (x) => { a = Math.min(x, b); o.r(); say(); u(); }, 0, 10); step(r, L('butun', 'whole'), () => b, (x) => { b = x; a = Math.min(a, b); o.r(); say(); u(); }, 1, 10); say();
  };
  V.ratio = (s, host) => {
    let k = 1; const g0 = KM.gcd(s.a, s.b), a = s.a, b = s.b; const o = svg(host, 540, 120, () => { let g = ''; const n = Math.max(a, b) * (s.scale ? k : 1), u = Math.min(38, 500 / n); for (let i = 0; i < a * (s.scale ? k : 1); i++) g += circ(24 + i * u + u / 2, 36, u * 0.38, 'f1' + (s.scale && Math.floor(i / a) % 2 ? ' lt' : '')); for (let i = 0; i < b * (s.scale ? k : 1); i++) g += circ(24 + i * u + u / 2, 84, u * 0.38, 'f2' + (s.scale && Math.floor(i / b) % 2 ? ' lt' : '')); if (!s.scale && k > 1) for (let i = 1; i < g0; i++) { g += line(24 + ((i * a) / g0) * u, 16, 24 + ((i * a) / g0) * u, 56, 'dash') + line(24 + ((i * b) / g0) * u, 64, 24 + ((i * b) / g0) * u, 104, 'dash'); } return g; });
    const cp = cap(host); const say = () => cp(s.scale ? `~\\frac{${a}}{${b}} = \\frac{${a * k}}{${b * k}}~` : k > 1 ? `~${a} : ${b} = ${a / g0} : ${b / g0}~` : `~${a} : ${b}~`); if (s.scale) step(row(host), L('necha barobar', 'times'), () => k, (x) => { k = x; o.r(); say(); }, 1, 5); else btn(row(host), L("Guruhlarga bo'l", 'Split into groups'), () => { k = k > 1 ? 1 : 2; o.r(); say(); }); say();
  };

  /* ---------- tarozi (tenglama) ---------- */
  V.bal = (s, host) => {
    let q = { a: s.a, b: s.b, c: s.c, d: s.d }; const W = 540, HH = 214; const side = (cx, x, n) => { let g = ''; const it = []; for (let i = 0; i < x; i++) it.push('x'); if (n <= 12 && Number.isInteger(n) && n >= 0) for (let i = 0; i < n; i++) it.push('1'); else if (n) it.push('n'); const per = 6, u = 34; it.forEach((t, i) => { const rw = Math.floor(i / per), inR = Math.min(per, it.length - rw * per), px = cx - (inR * u) / 2 + (i % per) * u + 2, py = 132 - rw * 34 - 30; g += t === 'x' ? rect(px, py, 30, 30, 'xb', 'rx="6"') + tx(px + 15, py + 21, 'x', 't b w it') : t === '1' ? circ(px + 15, py + 15, 12, 'f2') + tx(px + 15, py + 20, '1', 't sm') : rect(px - 14, py, 58, 30, 'nb', 'rx="6"') + tx(px + 15, py + 21, m(rd(n, 3)), 't b'); }); return g; };
    const eq = () => { const e = (a, b) => { let t = a ? KM.cx(a, 'x') : ''; if (b || !a) t += a ? KM.sg(b) : String(b); return t; }; return `${e(q.a, q.b)} = ${e(q.c, q.d)}`; };
    const o = svg(host, W, HH, () => path('M270 148 L236 204 L304 204 Z', 'nb') + line(60, 148, 480, 148, 'beam') + rect(48, 134, 190, 8, 'pan', 'rx="4"') + rect(302, 134, 190, 8, 'pan', 'rx="4"') + line(143, 142, 143, 148, 'beam') + line(397, 142, 397, 148, 'beam') + side(143, q.a, q.b) + side(397, q.c, q.d));
    if (!s.play) return; const cp = cap(host), r = row(host); const say = () => cp(q.a === 1 && q.b === 0 && q.c === 0 ? L(`Tayyor: ~x = ${q.d}~`, `Done: ~x = ${q.d}~`) : `~${eq()}~`);
    const dr = () => { r.innerHTML = ''; const go = (fn) => () => { fn(); o.r(); say(); dr(); }; if (q.b > 0 && q.d > 0) btn(r, L('Ikki tomondan ~1~ ol', 'Take ~1~ from both'), go(() => { q.b--; q.d--; })); if (q.b > 1 && q.d >= q.b) btn(r, L(`Ikki tomondan ~${q.b}~ ol`, `Take ~${q.b}~ from both`), go(() => { q.d -= q.b; q.b = 0; })); if (q.a > 0 && q.c > 0) btn(r, L('Ikki tomondan ~x~ ol', 'Take ~x~ from both'), go(() => { q.a--; q.c--; })); if (q.b === 0 && q.c === 0 && q.a > 1) btn(r, L(`Ikki tomonni ~${q.a}~ ga bo'l`, `Divide both by ~${q.a}~`), go(() => { q.d = rd(q.d / q.a, 4); q.a = 1; })); btn(r, L('Boshidan', 'Start over'), () => again(s, host), 'ghost'); }; dr(); say();
  };

  /* ---------- funksiya mashinasi ---------- */
  V.fm = (s, host) => {
    let x = s.x; const ev = (e, v) => KM.X.ev(KM.X.parse(e), { x: v }); const T = (e) => H.m(e).replace(/\*/g, ' · ').replace(/([+/-])/g, ' $1 ').replace(/\s+/g, ' ').replace(/ - /g, ' − ').replace(' / ', ' ÷ ').trim(); const two = !!s.e2; const o = svg(host, 560, 120, () => { const y1 = ev(s.e, x), bx = (cx, w, t) => rect(cx - w / 2, 28, w, 62, 'mach', 'rx="12"') + tx(cx, 65, t, 't b w'); const val = (cx, v, h) => circ(cx, 59, 25, h ? 'f1' : 'f2') + tx(cx, 65, m(rd(v, 3)), 't b'); return two ? val(36, x) + bx(142, 130, T(s.e)) + val(248, y1) + bx(366, 150, T(s.e2)) + val(500, ev(s.e2, y1), 1) + [66, 212, 278, 446].map((z) => tx(z + 2, 65, '›', 't')).join('') : val(80, x) + bx(280, 200, T(s.e)) + val(480, y1, 1) + tx(142, 65, '→', 't') + tx(420, 65, '→', 't'); });
    const r = row(host), cp = cap(host); const say = () => { const y = ev(s.e, x); if (s.goal !== undefined) cp(y === s.goal ? L(`Topding! ~x = ${x}~ da natija ~${s.goal}~.`, `Got it! ~x = ${x}~ gives ~${s.goal}~.`) : L(`Hozir ~${y}~. Kerak: ~${s.goal}~.`, `Now ~${y}~. You need ~${s.goal}~.`)); else if (two) cp(`~${x} \\to ${rd(y, 3)} \\to ${rd(ev(s.e2, y), 3)}~`); else cp(`~x = ${x} \\Rightarrow ${y}~`); }; if (s.goal !== undefined) { x = 0; o.r(); } step(r, 'x', () => x, (v) => { x = v; o.r(); say(); }, -10, 20); say();
  };

  /* ---------- darajalar ---------- */
  V.grow = (s, host) => {
    let n = s.n; const b = s.b, dec = b % 1 !== 0; const lo = s.neg ? -3 : 0, hi = dec ? 12 : 6; const W = 540, HH = 170; const o = svg(host, W, HH, () => { let g = ''; const N = hi - lo + 1, u = (W - 40) / N, mx = Math.pow(b, dec ? hi : Math.max(n, 2)); for (let i = lo; i <= hi; i++) { const v = Math.pow(b, i), h = Math.min(116, (v / mx) * 116), x = 20 + (i - lo) * u; const on = i <= n; g += rect(x + 4, 138 - h, u - 8, h, on ? (i === n ? 'cell hot' : 'cell') : 'cell off', 'rx="3"'); if (on) g += tx(x + u / 2, 132 - h, dec ? rd(v, 2) : i < 0 ? `1/${Math.pow(b, -i)}` : v, 't sm b'); g += tx(x + u / 2, 158, m(i), 't sm'); } return g + line(14, 138, W - 14, 138, 'ax'); });
    const cp = cap(host); const say = () => cp(n > 1 && !dec ? `~${b}^{${n}} = ${Array(n).fill(b).join(' \\cdot ')} = ${b ** n}~` : n < 0 ? `~${b}^{${n}} = \\frac{1}{${b ** -n}}~` : `~${b}^{${n}} ${dec && n > 2 ? '\\approx' : '='} ${rd(b ** n, 2)}~`); step(row(host), L("ko'rsatkich", 'exponent'), () => n, (x) => { n = x; o.r(); say(); }, lo, hi); say();
  };

  /* ---------- algebra plitkalari ---------- */
  V.tiles = (s, host) => {
    let k = 0; const o = svg(host, 540, 128, () => { let g = '', x = 14; const X1 = (y, c) => { g += rect(x, y, 22, 74, 'xb' + c, 'rx="4"') + tx(x + 11, y + 43, 'x', 't b w it'); x += 28; }, O = (y, c) => { g += rect(x, y + 26, 22, 22, 'nb2' + c, 'rx="4"') + tx(x + 11, y + 42, '1', 't sm b'); x += 28; }; if (!k) { for (let i = 0; i < s.x; i++) X1(26, ''); for (let i = 0; i < s.n; i++) O(26, ''); g += tx(x + 12, 72, '+', 't b big'); x += 30; for (let i = 0; i < s.x2; i++) X1(26, ' b2'); for (let i = 0; i < s.n2; i++) O(26, ' b2'); } else { for (let i = 0; i < s.x + s.x2; i++) X1(26, i < s.x ? '' : ' b2'); x += 24; for (let i = 0; i < s.n + s.n2; i++) O(26, i < s.n ? '' : ' b2'); } return g; });
    const cp = cap(host); const say = () => cp(k ? `~${s.x + s.x2}x + ${s.n + s.n2}~` : `~(${s.x}x + ${s.n}) + (${s.x2}x + ${s.n2})~`); btn(row(host), L("O'xshashlarni yig'", 'Combine like terms'), () => { k = 1 - k; o.r(); say(); }); say();
  };
  void wedge;
})();
