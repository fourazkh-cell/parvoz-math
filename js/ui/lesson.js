/* PARVOZ — dars: kirish, g'oya, namuna, mashq, tezkor raund, bekat sinovi */
(function () {
  'use strict';
  const KM = window.KM, { L, U, P, clamp } = KM; const { T, t, i: ic, el } = U;
  const theme = () => (KM.S.set.theme === 'night' ? 'night' : 'paper'); U.theme = theme;
  U.pcol = (n) => { const c = KM.planets[n - 1].color; return `--pl:${c};--pd:${theme() === 'paper' ? `color-mix(in srgb, ${c} 66%, #17242f)` : c}`; };
  /* seans halqasi: qancha vaqt o'tdi */
  const ring = () => { const s = KM.S.ses; if (!s) return ''; const f = clamp((s.used || 0) / (s.mins * 60000), 0, 1), c = 2 * Math.PI * 15; const m = Math.floor((s.used || 0) / 60000); return `<svg class="ring" viewBox="0 0 38 38" role="img" aria-label="${t(`${m} / ${s.mins} daqiqa`, `${m} / ${s.mins} min`)}"><title>${t(`${m} / ${s.mins} daqiqa`, `${m} / ${s.mins} min`)}</title><circle cx="19" cy="19" r="15"/><circle cx="19" cy="19" r="15" stroke-dasharray="${f * c} ${c}"/><text x="19" y="23">${m}</text></svg>`; };
  U.lbar = (o) => `<header class="lbar"><a class="ico" href="#/${o.back}" aria-label="${t('Chiqish (joying saqlanadi)', 'Exit (your place is saved)')}">${ic('x')}</a>${o.bul || ''}<h1>${o.t}</h1>${o.mid || '<span style="flex:1"></span>'}<span class="rg">${ring()}</span>${o.extra || ''}${U.ctl()}</header>`;
  KM.onTick = () => { KM.$$('.rg').forEach((x) => { x.innerHTML = ring(); }); };

  /* ---------- seans: 10 / 25 / 50 daqiqa ---------- */
  U.startSes = () => { const S = KM.S, n = Date.now(); if (!S.ses || S.ses.told || S.ses.mins !== S.set.mins || n - S.ses.at > 4 * 36e5) S.ses = { at: n, mins: S.set.mins, used: 0, told: false, brk: false }; KM.save(); };
  /* bosqichlar orasida: vaqt tugagan bo'lsa, to'xtash taklifi */
  U.sesGate = (go) => {
    const s = KM.S.ses; if (!s || s.told) { go(); return; } if (s.used >= s.mins * 60000) { s.told = true; KM.save(); const d = KM.today(); U.modal({ h: T(`${s.mins} daqiqa bajarildi!`, `${s.mins} minutes done!`), body: `<p>${T(`Bugun ~${d.n}~ ta savol yechding, ~${d.ok}~ tasi birinchi urinishda to'g'ri. Joying saqlandi: xohlasang davom et, xohlasang dam ol.`, `You solved ~${d.n}~ questions today, ~${d.ok}~ right on the first try. Your place is saved: keep going or take a rest.`)}</p>`, acts: [[T('Yana davom etaman', 'Keep going'), () => go(), 'pri'], [T('Bugunga yetadi', 'Enough for today'), () => U.go('home')]] }); return; }
    if (s.mins >= 50 && !s.brk && s.used >= 25 * 60000) { s.brk = true; U.toast(T("25 daqiqa bo'ldi. Bir turib yur, suv ich, keyin davom et.", '25 minutes in. Stand up, drink some water, then carry on.'), 5200); } go();
  };

  /* ---------- savol tanlash ---------- */
  const typed = (g, lv) => { const q = KM.make(g, 7, lv); return q.a.t !== 'choice'; };
  U.rot = (r, gens) => { /* eng kam berilgan generator, ketma-ket takrorlanmaydi */ r.cnt = r.cnt || {}; const m = Math.min(...gens.map((g) => r.cnt[g] || 0)); let c = gens.filter((g) => (r.cnt[g] || 0) === m); if (c.length > 1 && r.lg) c = c.filter((g) => g !== r.lg); const g = c[Math.floor(Math.random() * c.length)]; r.cnt[g] = (r.cnt[g] || 0) + 1; r.lg = g; return g; };
  /* takrorlanmaydigan savol */
  U.newQ = (g, lv, keys) => { let q; for (let i = 0; i < 60; i++) { q = KM.make(g, KM.newSeed(), lv); if (!keys.includes(KM.hash(KM.qkey(q)))) break; } keys.push(KM.hash(KM.qkey(q))); if (keys.length > 160) keys.shift(); return [g, q.seed, lv]; };

  const stages = (l) => { const o = [{ t: 'intro' }]; (l.idea || []).forEach((x, k) => o.push({ t: 'idea', k })); (l.ex || []).forEach((x, k) => o.push({ t: 'ex', k })); o.push({ t: 'prac' }); if (rushGens(l).length) o.push({ t: 'rush' }); o.push({ t: 'check' }); return o; };
  const rg = {}; const rushGens = (l) => { if (rg[l.id]) return rg[l.id]; const o = P.gens(l).filter((g) => { const q = KM.make(g, 3, 1); return ['num', 'choice', 'bits', 'ineq', 'nl'].includes(q.a.t) && KM.t(q.q).length < 110 && !q.calc; }); return (rg[l.id] = o); };
  const NEED = () => ({ 10: 5, 25: 6, 50: 8 }[KM.S.set.mins] || 6);

  /* izoh kartalarini darsdan chiqmay ko'rish */
  const notes = (l) => { const b = document.createElement('div'); b.className = 'notes'; (l.idea || []).forEach((x) => { const d = el(`<div class="nt"><p class="idea-t">${KM.fmt(x.x)}</p><div></div></div>`); if (x.v) KM.viz(x.v, d.lastChild); b.append(d); }); U.modal({ h: KM.fmt(l.t), body: b, cls: theme(), re: () => notes(l) }); }; U.notes = notes;

  U.page('l', (a, host) => {
    const l = KM.byId[a[0]]; if (!l) return { redirect: 'map' }; if (P.status(l.id) === 'lock') { U.toast(T("Bu bekat hali yopiq. Avval oldingisini tugat.", 'This station is still locked. Finish the one before it first.')); return { redirect: 'p/' + l.planet }; }
    const S = KM.S, st = stages(l); const r = S.run[l.id] || (S.run[l.id] = { k: 0, s: {}, seen: [] }); if (r.k >= st.length) r.k = 0; S.last = 'l/' + l.id; if (!S.ses) U.startSes(); KM.save(); const g = st[r.k], s = r.s; const gens = P.gens(l); let card = null;
    KM.studying = true; KM.studyLesson = l.id;
    host.className = 'les ' + theme(); host.style.cssText = U.pcol(l.planet);
    host.innerHTML = U.lbar({ back: 'p/' + l.planet, bul: U.bul(l.planet, U.no(l)), t: KM.fmt(l.t), mid: `<div class="stg" role="img" aria-label="${t(`${r.k + 1}-qadam, jami ${st.length}`, `Step ${r.k + 1} of ${st.length}`)}">${st.map((x, i) => `${i ? `<u class="${i <= r.k ? 'on' : ''}"></u>` : ''}<i class="${i < r.k ? 'on' : i === r.k ? 'now' : ''}"></i>`).join('')}</div>`, extra: g.t !== 'intro' && g.t !== 'idea' && g.t !== 'check' && (l.idea || []).length ? `<button type="button" class="ico nts" aria-label="${t('Tushuntirishni qayta ko\'rish', 'See the explanation again')}" title="${t('Tushuntirishni qayta ko\'rish', 'See the explanation again')}">${ic('book')}</button>` : '' }) + '<div class="lmain"></div>';
    const M = KM.$('.lmain', host); const nb = KM.$('.nts', host); if (nb) nb.onclick = () => notes(l);
    const go = (k, keep) => { r.k = k; if (!keep) r.s = {}; KM.saveNow(); U.render(); }; const next = () => U.sesGate(() => go(r.k + 1));
    const log = (mode) => (res, q) => { P.answer(q, res, mode); };
    const one = (h) => { const d = el(`<div class="one">${h || ''}</div>`); M.append(d); return d; };

    const V = {
      intro() {
        const d = one(`<div class="sheet intro"><div>${U.bul(l.planet, U.no(l))}</div><h2>${KM.fmt(l.t)}</h2><p class="whyb"><small>${T('Bu nega kerak?', 'Why does this matter?')}</small>${KM.fmt(l.why)}</p>${(l.terms || []).length ? `<div class="terms">${l.terms.map(([en, uz, du, de]) => `<div><b>${KM.lang === 'uz' ? T(uz, uz) : KM.esc(en)}</b><button type="button" class="ico" data-say="${KM.esc(en)}" aria-label="${t('Inglizcha talaffuzni eshitish', 'Hear it in English')}: ${KM.esc(en)}">${ic('snd')}</button><span>${KM.lang === 'uz' ? KM.esc(en) : T(uz, uz)}</span><p>${T(du, de)}</p></div>`).join('')}</div>` : `<p class="mut">${T("Bu bekatda yangi mavzu yo'q: o'tganlarini aralash holda mustahkamlaymiz.", 'Nothing new here: we mix and strengthen what you already know.')}</p>`}<div class="acts2" style="justify-content:flex-end"><button type="button" class="btn pri big go">${T('Boshladik', "Let's go")} ${ic('next')}</button></div></div>`);
        KM.$$('[data-say]', d).forEach((b) => { b.onclick = () => { if (!KM.say(b.dataset.say)) U.toast(T('Bu brauzerda talaffuz yo\'q.', 'This browser has no speech.')); }; }); KM.$('.go', d).onclick = () => { KM.au('door'); next(); }; if (!KM.coarse()) KM.$('.go', d).focus({ preventScroll: true });
      },
      idea() {
        const x = l.idea[g.k]; const w = el(`<div class="${x.v ? 'two-c' : 'one'}"><div class="sheet"><p class="idea-t">${KM.fmt(x.x)}</p><div class="iv"></div></div><div class="qh0"></div></div>`); M.append(w); if (x.v) KM.viz(x.v, KM.$('.iv', w)); else KM.$('.iv', w).remove(); if (!x.v) w.classList.add('grid');
        if (!s.q) { s.q = U.newQ(x.q[0], x.q[1], r.seen); s.st = {}; } card = KM.qcard(KM.$('.qh0', w), { q: s.q, st: s.st, tag: `<span>${T("Darhol sinab ko'r", 'Try it right away')}</span>`, log: log('idea'), done: next });
      },
      ex() {
        const e = l.ex[g.k]; if (!s.q) { s.q = U.newQ(e[0], e[1], r.seen); s.n = 0; } const q = KM.make(...s.q), last = q.s.length, self = g.k > 0 && last > 1; const lim = self ? last - 1 : last;
        const d = one(`<div class="sheet exs"><p class="mut sm"><b>${self ? T("Namuna: oxirgi qadam sendan", 'Worked example: you do the last step') : T('Yechilgan namuna', 'Worked example')}</b></p><p class="qt" style="margin-top:8px">${KM.fmt(q.q)}</p>${q.m ? `<div class="qm">${KM.tex(q.m, true)}</div>` : ''}<div class="qv"></div><ol class="sol"></ol><div class="ask"></div><div class="qn" style="margin-top:18px"></div></div>`); if (q.v) KM.viz(q.v, KM.$('.qv', d)); const O = KM.$('.sol', d), N = KM.$('.qn', d); O.innerHTML = q.s.slice(0, s.n).map((x) => `<li>${KM.fmt(x)}</li>`).join('');
        const btn = () => { N.innerHTML = ''; if (s.n < lim) { const b = el(`<button type="button" class="btn pri go">${s.n ? T('Keyingi qadam', 'Next step') : T("Yechimni boshlaymiz", 'Start the solution')}<kbd>Enter</kbd></button>`); b.onclick = () => { O.append(el(`<li>${KM.fmt(q.s[s.n])}</li>`)); s.n++; KM.save(); KM.au('tick'); btn(); }; N.append(b); if (!KM.coarse()) b.focus({ preventScroll: true }); }
          else if (self) { if (!s.st) s.st = {}; card = KM.qcard(KM.$('.ask', d), { q: s.q, st: s.st, noBody: 1, log: log('ex'), done: next }); }
          else { d.querySelector('.sheet').insertBefore(el(`<p class="solA"><span>${T('Javob', 'Answer')}</span> ${KM.fmt(KM.A.show(q.a))}</p>`), KM.$('.ask', d)); const b = el(`<button type="button" class="btn pri go">${T('Tushundim, davom etamiz', 'Got it, carry on')}<kbd>Enter</kbd></button>`); b.onclick = next; N.append(b); if (!KM.coarse()) b.focus({ preventScroll: true }); } }; btn();
      },
      prac() {
        const need = s.need || (s.need = NEED()); if (s.lv === undefined) { s.lv = clamp(P.les(l.id).lv || 1, 1, 2); s.ok = 0; s.stk = 0; s.bad = 0; }
        const pool = s.foc && s.foc.length ? s.foc : gens;
        if (s.ok >= need) { const d = one(`<div class="sheet mid"><h2>${T("Mashq to'ldi!", 'Practice complete!')}</h2><p>${T('Qo\'ling qizidi. Endi tezlikni sinaymiz.', 'You are warmed up. Now let us test your speed.')}</p><div class="acts2"><button type="button" class="btn pri big go">${T('Davom etish', 'Continue')}</button><button type="button" class="btn line big mr">${T('Yana mashq', 'More practice')}</button></div></div>`); KM.$('.go', d).onclick = next; KM.$('.mr', d).onclick = () => { s.need += 4; KM.save(); U.render(); }; if (!KM.coarse()) KM.$('.go', d).focus({ preventScroll: true }); return; }
        if (!s.q) { const gid = s.same && s.sameN < 3 ? s.same : U.rot(s, pool); s.q = U.newQ(gid, s.lv, r.seen); s.st = {}; }
        const d = one(`<div class="gau"><span>${T("Yoqilg'i baki", 'Fuel tank')}</span><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${s.ok}"><i style="width:${(s.ok / need) * 100}%"></i></div><span class="num">${s.ok}/${need}</span></div>`);
        card = KM.qcard(d, { q: s.q, st: s.st, log(res, q) { P.answer(q, res, 'prac'); }, done(res) {
          if (res.first) { s.ok++; s.stk++; s.bad = 0; s.same = null; if (s.stk >= 2 && s.lv < 3) { s.lv++; s.stk = 0; U.toast(T('Zo\'r ketyapsan: endi biroz qiyinrog\'i.', 'Going great: a slightly harder one now.'), 1700); } }
          else { s.stk = 0; s.bad++; s.sameN = s.same === s.q[0] ? (s.sameN || 0) + 1 : 1; s.same = s.q[0]; if (!res.ok || res.n) { if (s.lv > 1) s.lv--; } if (s.bad === 4) U.toast(T('Kitobcha belgisini bosib, tushuntirishni qayta ko\'rsang bo\'ladi.', 'Tap the book icon to see the explanation again.'), 4600); }
          P.les(l.id).lv = s.lv; s.q = null; KM.save(); U.sesGate(() => U.render()); } });
      },
      rush() {
        const sec = l.planet >= 5 ? 90 : 60, R = rushGens(l);
        if (!s.on && s.score === undefined) { const best = P.les(l.id).rush || 0; const d = one(`<div class="sheet mid"><div class="bigno">${sec}</div><h2>${T('soniyalik tezkor raund', 'second quick round')}</h2><p>${T("Oson savollar, ko'proq topishga harakat qil. Xato qilsang, hech narsa yo'qotmaysan.", 'Easy questions: get as many as you can. Mistakes cost nothing.')}${best ? ' ' + T(`Rekording: ~${best}~.`, `Your best: ~${best}~.`) : ''}</p><div class="acts2"><button type="button" class="btn pri big go">${T('Boshlash', 'Start')}</button><button type="button" class="btn line big sk">${T("O'tkazib yuborish", 'Skip')}</button></div></div>`); KM.$('.go', d).onclick = () => { s.on = Date.now() + sec * 1000; s.sc = 0; s.n = 0; KM.save(); U.render(); }; KM.$('.sk', d).onclick = next; if (!KM.coarse()) KM.$('.go', d).focus({ preventScroll: true }); return; }
        const over = () => { s.on = null; s.score = s.sc; const x = P.les(l.id); s.rec = s.sc > (x.rush || 0); x.rush = Math.max(x.rush || 0, s.sc); if (s.sc) P.fuel(s.sc * 2); KM.au('win'); KM.saveNow(); U.render(); };
        if (s.score !== undefined) { const d = one(`<div class="sheet mid"><div class="bigno">${s.score}</div><h2>${s.rec ? T('Yangi rekord!', 'New record!') : T("ta to'g'ri javob", 'correct answers')}</h2><div class="rwd"><span>${ic('fuel')} +${s.score * 2}</span></div><div class="acts2"><button type="button" class="btn pri big go">${T('Bekat sinoviga', 'To the station check')}</button><button type="button" class="btn line big re">${T('Yana bir raund', 'One more round')}</button></div></div>`); KM.$('.go', d).onclick = next; KM.$('.re', d).onclick = () => { r.s = { cnt: s.cnt }; KM.save(); U.render(); }; if (!KM.coarse()) KM.$('.go', d).focus({ preventScroll: true }); if (s.rec) setTimeout(() => KM.SC.burstAt(KM.$('.bigno', d), 40), 80); return; }
        if (Date.now() >= s.on) { over(); return; }
        if (!s.q) { s.q = U.newQ(U.rot(s, R), 1, r.seen); s.st = {}; } const d = one(`<div class="gau"><span class="clk">${ic('time')}<span></span></span><div class="bar"><i></i></div><span class="num">${s.sc}</span></div>`); const c = KM.$('.clk span', d), b = KM.$('.bar i', d); b.style.transition = 'none'; const tk = () => { const m = Math.max(0, s.on - Date.now()); c.textContent = Math.ceil(m / 1000); b.style.width = (m / sec / 10) + '%'; if (m <= 0) { clearInterval(tm); if (!U.open) over(); } }; const tm = setInterval(tk, 200); tk(); page.destroy = () => clearInterval(tm);
        card = KM.qcard(d, { q: s.q, st: s.st, mode: 'rush', log(res, q) { P.answer(q, Object.assign({ skipLog: 1 }, res), 'rush'); }, done(res) { if (res.ok) s.sc++; s.n++; s.q = null; KM.save(); clearInterval(tm); if (Date.now() >= s.on) over(); else U.render(); } });
      },
      check() {
        if (!s.qs) { /* 10 ta savol: darajalar aralash, ikki variantli savollar 3 tadan oshmaydi */ const lv = [1, 1, 2, 2, 2, 2, 2, 2, 3, 3]; const tmp = {}; let two = 0; s.qs = lv.map((v) => { let q, k = 0; do { q = U.newQ(U.rot(tmp, gens), v, r.seen); k++; } while (k < 12 && isTwo(q) && two >= 3); if (isTwo(q)) two++; return q; }); s.i = 0; s.res = []; s.st = {}; s.t0 = Date.now(); KM.save(); }
        const miss = s.res.filter((x) => !x).length;
        if (!s.beg) { const d = one(`<div class="sheet mid"><h2>${T('Bekat sinovi', 'Station check')}</h2><p>${T("~10~ ta savol. ~8~ tasi to'g'ri bo'lsa, keyingi bekat ochiladi. Maslahat yo'q, lekin vaqt ham cheklanmagan: shoshilma.", '~10~ questions. Get ~8~ right and the next station opens. No hints, but no time limit either: take it easy.')}</p><button type="button" class="btn pri big go">${T('Tayyorman', "I'm ready")}</button></div>`); KM.$('.go', d).onclick = () => { s.beg = 1; KM.save(); U.render(); }; if (!KM.coarse()) KM.$('.go', d).focus({ preventScroll: true }); return; }
        if (miss >= 3) { const bad = Array.from(new Set(s.res.map((x, i) => (x ? null : s.qs[i][0])).filter(Boolean))); const d = one(`<div class="sheet mid"><h2>${T('Deyarli!', 'Almost!')}</h2><p>${T(`~${s.res.length}~ tadan ~${s.res.length - miss}~ tasi to'g'ri. Bu safar ~8~ ga yetmaydi, shuning uchun vaqtingni tejaymiz: aynan qoqilgan joyingni mashq qilamiz, keyin yangi savollar bilan qayta topshirasan.`, `~${s.res.length - miss}~ of ~${s.res.length}~ right. You can't reach ~8~ this time, so let's save your time: practise exactly where you slipped, then try again with new questions.`)}</p><div class="acts2"><button type="button" class="btn pri big go">${T('Shu joyini mashq qilish', 'Practise those')}</button><button type="button" class="btn line big nt2">${T('Tushuntirishni ko\'rish', 'See the explanation')}</button></div></div>`); KM.$('.go', d).onclick = () => { r.s = { foc: bad, need: 4, lv: 1, ok: 0, stk: 0, bad: 0, again: 1 }; r.k = st.findIndex((x) => x.t === 'prac'); r.ret = 1; KM.saveNow(); U.render(); }; KM.$('.nt2', d).onclick = () => notes(l); if (!(l.idea || []).length) KM.$('.nt2', d).remove(); return; }
        if (s.i >= 10) { finish(); return; }
        const d = one(`<div class="gau"><div class="chk10" role="img" aria-label="${t(`${s.i + 1}-savol, jami 10`, `Question ${s.i + 1} of 10`)}">${s.qs.map((_, i) => `<i class="${i < s.res.length ? (s.res[i] ? 'ok' : 'no') : i === s.i ? 'now' : ''}"></i>`).join('')}</div><span class="num">${s.i + 1}/10</span></div>`);
        card = KM.qcard(d, { q: s.qs[s.i], st: s.st, mode: 'check', log(res, q) { s.res[s.i] = res.ok ? 1 : 0; P.answer(q, res, 'check'); }, done() { s.i++; s.st = {}; KM.saveNow(); U.render(); } });
      },
    };
    const isTwo = (q) => { const x = KM.make(...q); return x.a.t === 'choice' && x.a.opts.length < 3; };
    const finish = () => {
      const x = P.les(l.id), n = s.res.filter(Boolean).length, first = !x.done; const cb = P.cards(), lb = P.level(); x.done = x.done || Date.now(); x.best = Math.max(x.best || 0, n); x.at = Date.now(); delete S.run[l.id]; if (first) { KM.today().les++; P.enroll(l, 0); P.fuel(60); } else P.fuel(15); const nc = P.cards().filter((c) => !cb.includes(c)); S.fin = { id: l.id, n, first, cards: nc, lv: P.level() > lb ? P.level() : 0, f: first ? 60 : 15 }; S.last = null; KM.saveNow(); KM.au('win'); location.replace('#/fin');
    };
    const page = { bare: 1, title: l.t, mount() { V[g.t](); }, key(e) { if (e.key === 'Escape') { U.go('p/' + l.planet); return; } if (card && card.key(e)) return; if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A' && e.target.tagName !== 'SUMMARY') { const b = KM.$('.lmain .go', host); if (b) { e.preventDefault(); b.click(); } } } };
    if (g.t === 'prac' && r.ret && s.ok >= (s.need || 4) && s.again) { /* qayta mashqdan keyin to'g'ridan-to'g'ri sinovga */ r.ret = 0; r.s = {}; r.k = st.findIndex((x) => x.t === 'check'); KM.save(); return Object.assign(page, { mount() { U.render(); } }); }
    return page;
  });
  void typed;

  /* ---------- dars yakuni ---------- */
  U.page('fin', (a, host) => {
    const f = KM.S.fin; if (!f || !KM.byId[f.id]) return { redirect: 'home' }; const l = KM.byId[f.id], n = P.next(), pl = KM.planets[l.planet - 1]; const pd = P.planetDone(pl) && !KM.S.boss[pl.n]; const nx = pd ? { h: 'boss/' + pl.n, t: T(`Boss jangi: ${KM.t(pl.boss)}`, `Boss battle: ${KM.t(pl.boss)}`) } : n.t === 'l' ? { h: 'l/' + n.id, t: T('Keyingi bekat', 'Next station') } : { h: 'home', t: T('Bosh sahifa', 'Home') };
    host.className = 'les ' + theme(); host.style.cssText = U.pcol(l.planet);
    host.innerHTML = U.lbar({ back: 'home', bul: U.bul(l.planet, U.no(l)), t: KM.fmt(l.t) }) + `<div class="lmain"><div class="one"><div class="sheet mid"><div class="bigno">${f.n}<span style="font-size:.42em">/10</span></div><h2>${f.n === 10 ? T('Mukammal!', 'Perfect!') : T("Bekatdan o'tding!", 'Station cleared!')}</h2><p>${f.first ? T(`Shaharda yangi chiroqlar yondi: endi Nyu-York ~${Math.round(P.total() * 100)}\\%~ yorug'.`, `New lights came on in the city: New York is now ~${Math.round(P.total() * 100)}\\%~ lit.`) : T('Mavzuni yana bir bor mustahkamlading.', 'You made this topic even stronger.')}</p><div class="rwd"><span>${ic('fuel')} +${f.f}</span>${f.lv ? `<span>${ic('rock')} ${T(`${f.lv}-daraja: ${KM.t(P.rank(f.lv))}`, `Level ${f.lv}: ${KM.t(P.rank(f.lv))}`)}</span>` : ''}</div><div class="mcards ncr" style="width:min(270px,100%);grid-template-columns:1fr"></div><div class="acts2"><a class="btn pri big go" href="#/${nx.h}">${nx.t}</a><a class="btn line big" href="#/home">${T('Bosh sahifa', 'Home')}</a></div><p class="mut sm">${f.first && !l.mix ? T("Ertaga shu mavzudan 1-2 savol takrorlashga chiqadi: shunda esdan chiqmaydi.", 'Tomorrow a question or two from this topic will come up in review, so it sticks.') : ''}</p></div></div></div>`;
    if (f.cards.length) { const c = KM.cards.find((x) => x.id === f.cards[0]); KM.$('.ncr', host).append(U.mcard(c, true)); } else KM.$('.ncr', host).remove();
    return { bare: 1, title: l.t, mount() { if (!f.seen) { f.seen = 1; KM.save(); setTimeout(() => { KM.SC.burstAt(KM.$('.bigno', host), 80); if (f.cards.length) setTimeout(() => KM.au('card'), 500); }, 150); } }, key(e) { if (e.key === 'Enter' && e.target.tagName !== 'A' && e.target.tagName !== 'BUTTON') KM.$('.go', host).click(); if (e.key === 'Escape') U.go('home'); } };
  });

  /* ---------- cheksiz mashq ---------- */
  U.page('prac', (a, host) => {
    const l = KM.byId[a[0]]; if (!l) return { redirect: 'map' }; if (P.status(l.id) === 'lock') return { redirect: 'p/' + l.planet }; const key = 'prac:' + l.id; const only = a[1] && KM.gens[a[1]] ? a[1] : null; const r = KM.S.run[key] || (KM.S.run[key] = { lv: P.les(l.id).lv || 1, stk: 0, ok: 0, n: 0, seen: [] }); if (only && r.q && r.q[0] !== only) r.q = null; if (!r.q) { r.q = U.newQ(only || U.rot(r, P.gens(l)), r.lv, r.seen); r.st = {}; } KM.studying = true; KM.studyLesson = l.id; let card;
    host.className = 'les ' + theme(); host.style.cssText = U.pcol(l.planet); host.innerHTML = U.lbar({ back: 'p/' + l.planet, bul: U.bul(l.planet, U.no(l)), t: KM.fmt(l.t), extra: (l.idea || []).length ? `<button type="button" class="ico nts" aria-label="${t("Tushuntirishni ko'rish", 'See the explanation')}">${ic('book')}</button>` : '' }) + `<div class="lmain"><div class="one"><div class="gau"><span>${T('Cheksiz mashq', 'Endless practice')}</span><span style="flex:1"></span><span class="num">${T(`~${r.n}~ tadan ~${r.ok}~ tasi to'g'ri`, `~${r.ok}~ of ~${r.n}~ right`)}</span></div></div></div>`; const nb = KM.$('.nts', host); if (nb) nb.onclick = () => notes(l);
    return { bare: 1, title: l.t, mount() { card = KM.qcard(KM.$('.one', host), { q: r.q, st: r.st, log(res, q) { P.answer(q, res, 'prac'); }, done(res) { r.n++; if (res.first) { r.ok++; r.stk++; if (r.stk >= 2 && r.lv < 3) { r.lv++; r.stk = 0; } } else { r.stk = 0; if (r.lv > 1) r.lv--; } P.les(l.id).lv = r.lv; r.q = null; KM.save(); U.render(); } }); }, key(e) { if (e.key === 'Escape') U.go('p/' + l.planet); else if (card) card.key(e); } };
  });
})();
