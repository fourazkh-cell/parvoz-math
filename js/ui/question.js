/* PARVOZ — savol kartasi: javob, maslahat, xato izohi, to'liq yechim, "Xato bor" */
(function () {
  'use strict';
  const KM = window.KM, { L, U } = KM, { T, t, i: ic } = U;
  const PR = [L("To'g'ri!", 'Correct!'), L('Zo\'r!', 'Nice!'), L('Aniq!', 'Exactly!'), L('Barakalla!', 'Well done!'), L('Ajoyib!', 'Excellent!')];
  const plain = (s, lang) => { const k = KM.lang; KM.lang = lang; const r = KM.t(s).replace(/~/g, ''); KM.lang = k; return r; };
  const inTxt = (q, v) => { const a = q.a; if (v == null || v === '') return '-'; if (a.t === 'choice') return plain(a.opts[v], 'en'); return typeof v === 'object' ? JSON.stringify(v.seq ? v.seq.map((k) => plain(a.items[k], 'en')) : v) : String(v); };
  /* savol + javobni matn qilib berish */
  KM.report = (q, inp) => { const a = [`PARVOZ: xato haqida / bug report`, `ID: ${q.id} / ${q.seed} / ${q.lv}`, `UZ: ${plain(q.q, 'uz')}`, `EN: ${plain(q.q, 'en')}`]; if (q.m) a.push(`TeX: ${q.m}`); if (q.v) a.push(`Rasm / picture: ${JSON.stringify(q.v)}`); if (q.a.t === 'choice') a.push(`Variantlar / options: ${q.a.opts.map((x) => plain(x, 'en')).join(' | ')}`); a.push(`Men yozdim / I answered: ${inTxt(q, inp)}`, `Sayt javobi / site answer: ${KM.A.show(q.a).replace(/~/g, '')}`, `Yechim / steps: ${q.s.map((x) => plain(x, 'en')).join(' ; ')}`, `Til / language: ${KM.lang}`); return a.join('\n'); };
  const report = (q, inp) => { const txt = KM.report(q, inp); const ta = document.createElement('textarea'); ta.className = 'rep'; ta.readOnly = true; ta.rows = 9; ta.value = txt; const b = document.createElement('div'); b.innerHTML = `<p class="mut">${T("Savol, sening javobing va saytning javobi shu yerda. Nusxalab, o'qituvchi yoki AI yordamchidan so'rab tekshir.", 'The question, your answer and the site’s answer are all here. Copy it and check with a teacher or an AI assistant.')}</p>`; b.append(ta); U.modal({ h: T('Xato topdingmi?', 'Found a mistake?'), body: b, re: () => report(q, inp), acts: [[ic('cp') + T('Nusxalash', 'Copy'), () => { U.copy(txt).then((ok) => { if (ok) U.toast(T('Nusxalandi.', 'Copied.')); else { ta.focus(); ta.select(); U.toast(T('Matn belgilandi: Ctrl+C bos.', 'Text selected: press Ctrl+C.')); } }); return false; }, 'pri'], [T('Yopish', 'Close')]] }); };
  KM.steps = (q) => `<ol class="sol">${q.s.map((s) => `<li>${KM.fmt(s)}</li>`).join('')}</ol><p class="solA"><span>${T('Javob', 'Answer')}</span> ${KM.fmt(KM.A.show(q.a))}</p>`;

  /* kichik kalkulyator: faqat burchak topiladigan savollar uchun */
  const calc = (host) => { const d = U.el(`<div class="calc"><label><span>${T('Kalkulyator', 'Calculator')}</span><input type="text" inputmode="${KM.coarse() ? 'none' : 'text'}" autocomplete="off" spellcheck="false"></label><output></output><div class="pad few"></div></div>`); const inp = KM.$('input', d), out = KM.$('output', d); const go = () => { const v = inp.value.trim(); if (!v) { out.textContent = ''; return; } try { const ast = KM.X.parse(v), inv = /^\s*a(sin|cos|tan)\(.*\)\s*$/.test(v); const r = KM.X.ev(ast, {}); out.innerHTML = isFinite(r) ? KM.tex((inv ? '\\approx ' + KM.rd((r * 180) / Math.PI, 3) + '^\\circ' : '\\approx ' + KM.rd(r, 5))) : '?'; } catch (e) { out.textContent = '…'; } }; inp.addEventListener('input', go); const keys = [['~\\sin^{-1}~', 'asin(|)'], ['~\\cos^{-1}~', 'acos(|)'], ['~\\tan^{-1}~', 'atan(|)'], ['~\\sin~', 'sin(|°)'], ['~\\cos~', 'cos(|°)'], ['~\\tan~', 'tan(|°)'], ['÷', '/'], ['·', '*']].concat(KM.coarse() ? '1234567890.'.split('').map((c) => [c, c]).concat([['⌫', 'del']]) : []); keys.forEach(([l, s]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fnk'; b.tabIndex = -1; b.innerHTML = KM.fmt(l); b.addEventListener('pointerdown', (e) => { e.preventDefault(); KM.insAt(inp, s); }); KM.$('.pad', d).append(b); }); inp.addEventListener('keydown', (e) => e.stopPropagation()); host.append(d); };

  /* o: {q:[gen,seed,lv], st, mode:'learn'|'check'|'rush'|'exam', done(res), noBody, next: label, hintOff} */
  KM.qcard = (host, o) => {
    const q = KM.make(o.q[0], o.q[1], o.q[2]), st = o.st, mode = o.mode || 'learn'; if (!st.ph) { st.ph = 'ask'; st.n = 0; st.t = Date.now(); }
    const once = mode !== 'learn'; const quick = mode === 'rush';
    const root = U.el(`<section class="q q-${mode}"><div class="qh">${o.tag || ''}<span class="lvd" title="${t('Qiyinlik', 'Difficulty')}: ${q.lv}/3" aria-label="${t('Qiyinlik', 'Difficulty')}: ${q.lv}/3">${[1, 2, 3].map((k) => `<i class="${k <= q.lv ? 'on' : ''}"></i>`).join('')}</span><button type="button" class="rbtn">${ic('bug')}${T('Xato bor', 'Report')}</button></div><div class="qb"></div><div class="qa"></div><div class="qf" aria-live="polite"></div><div class="qn"></div></section>`);
    host.append(root); const B = KM.$('.qb', root), AQ = KM.$('.qa', root), F = KM.$('.qf', root), N = KM.$('.qn', root); KM.$('.rbtn', root).onclick = () => report(q, st.ph === 'ask' ? inp.get() : st.bad !== undefined ? st.bad : st.inp);
    if (!o.noBody) { B.innerHTML = `<p class="qt">${KM.fmt(q.q)}</p>${q.m ? `<div class="qm">${KM.tex(q.m, true)}</div>` : ''}`; if (q.v) { const v = document.createElement('div'); v.className = 'qv'; B.append(v); KM.viz(q.v, v); } }
    const show = st.ph !== 'ask';
    const inp = KM.input(q, AQ, { val: st.inp, quick, change: (v) => { st.inp = v; if (st.soft) { st.soft = null; fb(); } if (o.change) o.change(v); KM.save(); }, submit: () => submit() });
    if (q.calc && !show) calc(AQ);
    (st.out || []).forEach((k) => inp.strike && inp.strike(k)); if (show) inp.lock(mode !== 'exam');
    const opts = q.a.t === 'choice' ? q.a.opts.length : 9;
    const fb = () => {
      F.className = 'qf'; if (st.ph === 'ok') { F.classList.add('ok'); F.innerHTML = `<div class="fbh"><b>${KM.fmt(PR[st.t % PR.length])}</b>${st.n ? `<span>${T('Urinib topding: shu eng foydalisi.', 'You worked it out: that is what sticks.')}</span>` : ''}</div>${quick ? '' : `<details><summary>${T("Yechimni ko'rish", 'See the solution')}</summary>${KM.steps(q)}</details>`}`; }
      else if (st.ph === 'sol') { F.classList.add('sol'); F.innerHTML = `<div class="fbh"><b>${T("Birga ko'ramiz", "Let's look at it together")}</b></div>${st.msg ? `<p class="why">${KM.fmt(st.msg)}</p>` : ''}${quick ? `<p class="solA"><span>${T('Javob', 'Answer')}</span> ${KM.fmt(KM.A.show(q.a))}</p>` : KM.steps(q)}`; }
      else if (st.soft) { F.classList.add('soft'); F.innerHTML = `<p>${KM.fmt(st.soft)}</p>`; }
      else if (st.n || st.hint) { F.classList.add('hint'); F.innerHTML = `${st.n ? `<div class="fbh"><b>${T('Hali emas', 'Not yet')}</b><span>${T("Yana bir urinib ko'r.", 'Give it another try.')}</span></div>` : ''}${st.msg ? `<p class="why">${KM.fmt(st.msg)}</p>` : ''}${!st.msg || st.hint ? `<p class="hn">${ic('bulb')}<span>${KM.fmt(q.h)}</span></p>` : ''}`; }
      else F.innerHTML = '';
      btns();
    };
    const btns = () => {
      N.innerHTML = ''; const add = (h, fn, c) => { const b = U.el(`<button type="button" class="btn ${c}">${h}</button>`); b.onclick = fn; N.append(b); return b; };
      if (st.ph === 'ask') { if (mode === 'learn' && !st.hint && !(st.n && !st.msg)) add(ic('bulb') + T('Maslahat', 'Hint') + '<kbd>H</kbd>', hint, 'line'); if (mode === 'learn' && (st.n || st.hint)) add(T("Yechimni ko'rsat", 'Show the solution'), giveUp, 'line'); if (o.skip) add(o.skip[0], o.skip[1], 'line'); if (!(quick && q.a.t === 'choice')) add((mode === 'exam' ? o.next || T('Keyingisi', 'Next') : T('Tekshirish', 'Check')) + '<kbd>Enter</kbd>', submit, 'pri'); }
      else if (!quick) { const b = add((o.next || T('Davom etish', 'Continue')) + '<kbd>Enter</kbd>', fin, 'pri go'); if (!KM.coarse()) b.focus({ preventScroll: true }); }
    };
    const hint = () => { if (st.ph !== 'ask' || mode !== 'learn' || st.hint || (st.n && !st.msg)) return; st.hint = 1; st.soft = null; KM.au('hint'); KM.save(); fb(); };
    const giveUp = () => { if (st.bad === undefined) st.bad = null; st.ph = 'sol'; end(); };
    let done = false; const res = () => ({ ok: st.ph === 'ok', first: st.ph === 'ok' && !st.n && !st.hint, hint: !!st.hint, n: st.n, ms: st.ms || 0, bad: st.bad, inp: st.inp });
    const fin = () => { if (done) return; done = true; o.done(res(), q); };
    const end = () => { st.ms = Date.now() - st.t; st.soft = null; inp.lock(mode !== 'exam'); if (!st.log) { st.log = 1; if (o.log) o.log(res(), q); } fb(); const c = KM.$('.calc', root); if (c) c.remove(); KM.save(); if (quick) setTimeout(fin, st.ph === 'ok' ? 420 : 2100); else setTimeout(() => { const f = KM.$('.qn', root).getBoundingClientRect(); if (f.bottom > innerHeight) root.scrollIntoView({ block: F.offsetHeight > innerHeight * 0.55 ? 'nearest' : 'end', behavior: KM.reduced() ? 'auto' : 'smooth' }); }, 60); };
    const submit = () => {
      if (st.ph !== 'ask' || done) return; const v = inp.get(); if (mode === 'exam') { st.inp = v && v.set ? v : q.a.t === 'order' && v ? { seq: v } : v; fin(); return; }
      const r = KM.check(q, v); if (r.ok) { st.ph = 'ok'; KM.au('ok'); end(); if (!quick) KM.SC.burstAt(KM.$('.fbh', F), st.n ? 10 : 22); return; }
      if (r.soft) { st.soft = r.msg || KM.AM.parse; KM.au('hint'); KM.save(); fb(); inp.focus(); return; }
      st.n++; st.msg = r.msg || null; if (st.bad === undefined) st.bad = q.a.t === 'order' ? { seq: v } : v; KM.au('no'); if (inp.strike) { (st.out = st.out || []).push(v); inp.strike(v); st.inp = null; }
      if (once || st.n >= 2 || opts - st.n < 2) { st.ph = 'sol'; if (q.a.t === 'choice') st.inp = v; end(); } else { KM.save(); fb(); root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); if (inp.typed) inp.focus(); }
    };
    fb(); if (!show && inp.typed && !KM.coarse()) setTimeout(() => { if (root.isConnected && !U.open) inp.focus(); }, 30);
    return KM.card = { q, inp, root, key(e) { const typing = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA'; if (e.key === 'Enter') { if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.tagName === 'SUMMARY') return false; e.preventDefault(); if (st.ph === 'ask') submit(); else fin(); return true; } if (typing) return false; if (inp.key && st.ph === 'ask' && inp.key(e)) return true; if ((e.key === 'h' || e.key === 'H') && st.ph === 'ask') { hint(); return true; } return false; }, submit, fin };
  };
})();
