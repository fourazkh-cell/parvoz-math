/* PARVOZ — progress: qaysi dars ochiq, ball, takrorlash jadvali, statistika */
(function () {
  'use strict';
  const KM = window.KM, { L } = KM; const P = (KM.P = {});
  const idx = {}; KM.lessons.forEach((l, i) => { idx[l.id] = i; l.i = i; }); P.idx = idx;
  const g2l = {}; KM.lessons.forEach((l) => { if (!l.mix) (l.g || []).forEach((g) => { if (!g2l[g]) g2l[g] = l.id; }); });
  KM.lessons.forEach((l) => (l.idea || []).concat(l.ex ? [] : []).forEach((x) => { if (x.q && !g2l[x.q[0]]) g2l[x.q[0]] = l.id; }));
  P.lessonOf = (g) => KM.byId[g2l[g]] || null; KM.genPlanet = (g) => { const l = P.lessonOf(g); return l ? l.planet : 1; };
  /* darsning generatorlari (aralash darslarda: sayyoralardan yig'iladi) */
  P.gens = (l) => { if (l.g && l.g.length) return l.g; const o = []; (l.mix || []).forEach((n) => KM.planets.find((p) => p.n === n).lessons.forEach((x) => { if (!x.mix) o.push(...x.g); })); return Array.from(new Set(o)); };
  const les = (id) => KM.S.les[id] || (KM.S.les[id] = {}); P.les = les;
  const has = (id) => { const s = KM.S.les[id]; return !!(s && (s.done || s.known)); }; P.has = has;
  P.planet = (n) => KM.planets.find((p) => p.n === n);
  P.planetDone = (p) => p.lessons.every((l) => has(l.id));
  P.planetKnown = (p) => p.lessons.every((l) => KM.S.les[l.id] && KM.S.les[l.id].known);
  P.bossOpen = (n) => P.planetDone(P.planet(n));
  P.passed = (p) => P.planetDone(p) && (!!KM.S.boss[p.n] || P.planetKnown(p));
  P.planetOpen = (n) => n === 1 || P.passed(P.planet(n - 1)) || P.planet(n).lessons.some((l) => has(l.id));
  P.status = (id) => { const s = KM.S.les[id]; if (s && s.done) return 'done'; if (s && s.known) return 'known'; const l = KM.byId[id], p = P.planet(l.planet), k = p.lessons.indexOf(l); if (k > 0) return has(p.lessons[k - 1].id) ? 'open' : 'lock'; return P.planetOpen(l.planet) ? 'open' : 'lock'; };
  P.frac = (p) => { const a = p.lessons.filter((l) => has(l.id)).length, b = KM.S.boss[p.n] || P.planetKnown(p) ? 1 : 0; return (a + b) / (p.lessons.length + 1); };
  P.total = () => KM.planets.reduce((s, p) => s + P.frac(p) * (p.lessons.length + 1), 0) / KM.planets.reduce((s, p) => s + p.lessons.length + 1, 0);
  P.count = () => KM.lessons.filter((l) => has(l.id)).length;
  /* keyingi qadam: dars, boss yoki yakun */
  P.next = () => { for (const p of KM.planets) { for (const l of p.lessons) if (!has(l.id)) return { t: 'l', id: l.id, p }; if (!P.passed(p)) return { t: 'boss', n: p.n, p }; } return { t: 'end', p: KM.planets[KM.planets.length - 1] }; };

  /* ---------- yoqilg'i, daraja, kema qismlari ---------- */
  P.need = (lv) => Math.round((150 * Math.pow(lv - 1, 1.7)) / 10) * 10;
  P.level = (f = KM.S.fuel) => { let n = 1; while (f >= P.need(n + 1)) n++; return n; };
  P.PARTS = [
    [2, 'taxi', L('"TAXI" chirog\'i', 'TAXI roof light')], [3, 'check', L('Shaxmat chizig\'i', 'Checker stripe')], [4, 'fins', L('Katta qanotlar', 'Big fins')], [5, 'dish', L('Radar antennasi', 'Radar dish')], [6, 'win2', L('Yo\'lovchi oynasi', 'Passenger window')], [7, 'boost', L('Yon raketa', 'Side booster')],
    [8, 'lamp', L('Old chiroq', 'Headlight')], [10, 'solar', L('Quyosh qanotlari', 'Solar wings')], [12, 'nose', L('Oltin burun', 'Gold nose')], [14, 'neon', L('Neon chiziq', 'Neon underglow')], [17, 'flag', L('Nyu-York bayrog\'i', 'New York flag')], [20, 'crown', L('Ozodlik toji', 'Liberty crown')],
  ];
  P.parts = (lv = P.level()) => P.PARTS.filter((x) => x[0] <= lv).map((x) => x[1]);
  const RANK = [[1, L('Yo\'lovchi', 'Passenger')], [3, L('Kursant', 'Cadet')], [6, L('Haydovchi', 'Driver')], [9, L('Uchuvchi', 'Pilot')], [13, L('Shturman', 'Navigator')], [17, L('Kapitan', 'Captain')], [21, L('Orbita ustasi', 'Orbit master')], [26, L('Nyu-York afsonasi', 'New York legend')]];
  P.rank = (lv = P.level()) => RANK.filter((r) => r[0] <= lv).pop()[1];
  P.fuel = (n) => { KM.S.fuel += n; KM.today().fuel += n; if (KM.onFuel) KM.onFuel(n); KM.save(); };

  /* ---------- karta kolleksiyasi: progressdan hisoblanadi ---------- */
  P.cards = () => { const o = []; KM.planets.forEach((p) => { const all = (KM.cards || []).filter((c) => c.p === p.n), n = all.length - 1, k = p.lessons.filter((l) => has(l.id)).length; const got = Math.floor((k * n) / p.lessons.length + 1e-9); all.forEach((c, i) => { if (i < got || (i === n && (KM.S.boss[p.n] || (P.planetKnown(p) && P.planetDone(p))))) o.push(c.id); }); }); return o; };

  /* ---------- oraliqli takrorlash (Leitner) ---------- */
  const INT = [1, 3, 7, 16, 35, 70, 140]; P.INT = INT;
  P.enroll = (l, box, spread) => { if (l.mix) return; P.gens(l).forEach((g, i) => { if (KM.S.srs[g]) return; KM.S.srs[g] = { b: box, d: KM.dayNum() + INT[box] + (spread ? Math.floor(Math.random() * spread) : Math.floor(i / 4)) }; }); };
  P.due = () => { const t = KM.dayNum(); return Object.keys(KM.S.srs).filter((g) => KM.gens[g] && KM.S.srs[g].d <= t).sort((a, b) => KM.S.srs[a].d - KM.S.srs[b].d || KM.S.srs[a].b - KM.S.srs[b].b); };
  P.reviewed = (g, ok) => { const s = KM.S.srs[g]; if (!s) return; s.b = ok ? Math.min(INT.length - 1, s.b + 1) : Math.max(0, s.b - 2); s.d = KM.dayNum() + (ok ? INT[s.b] : 1); };

  /* ---------- har javobni yozib borish ---------- */
  P.answer = (q, r, mode) => {
    const S = KM.S, d = KM.today(), g = S.gen[q.id] || (S.gen[q.id] = { n: 0, ok: 0, lv: 1 }); const first = !!r.first;
    d.n++; if (first) d.ok++; g.n++; if (first) g.ok++; g.r = ((g.r || '') + (first ? 1 : 0)).slice(-12);
    if (r.ok) P.fuel(first ? [5, 8, 12][q.lv - 1] : 3);
    if (!first && !r.skipLog) { const k = S.mis.find((m) => m.g === q.id && m.s === q.seed && m.l === q.lv); if (!k) { S.mis.unshift({ g: q.id, s: q.seed, l: q.lv, a: r.bad === undefined ? null : r.bad, t: Date.now(), f: 0 }); if (S.mis.length > 240) { let i = S.mis.length - 1; while (i > 0 && S.mis[i].f < 2) i--; S.mis.splice(i > 0 ? i : S.mis.length - 1, 1); } } }
    /* o'xshash savolni to'g'ri yechsa, daftardagi xato "tuzatildi" tomon siljiydi */
    if (first) { const m = S.mis.find((x) => x.g === q.id && x.f < 2 && x.t < Date.now() - 1000 && !(x.s === q.seed)); if (m) m.f++; }
    if (mode !== 'review' && !first && S.srs[q.id] && S.srs[q.id].d > KM.dayNum() + 2) S.srs[q.id].d = KM.dayNum() + 2;
    KM.save();
  };
  P.accuracy = (l) => { let n = 0, ok = 0; P.gens(l).forEach((g) => { const s = KM.S.gen[g]; if (s && s.r) { n += s.r.length; ok += s.r.split('').filter((c) => c === '1').length; } }); return n ? { n, p: ok / n } : null; };

  /* ---------- hafta va reja ---------- */
  P.week = (off = 0) => { const n = new Date(), wd = (n.getDay() + 6) % 7, o = []; for (let i = 0; i < 7; i++) { const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - wd + i + off * 7); const s = KM.S.days[KM.dayKey(d)]; o.push({ d, on: !!s && (s.ms > 120000 || s.n >= 5), ms: s ? s.ms : 0, today: i === wd && !off, future: off === 0 && i > wd }); } return o; };
  P.pace = () => { /* bitta darsga ketadigan o'rtacha daqiqa (takrorlash bilan) */ const ds = Object.values(KM.S.days), ms = ds.reduce((s, d) => s + (d.ms || 0), 0), n = Object.values(KM.S.les).filter((x) => x.done).length; const est = 32; return n < 3 ? est : KM.clamp((ms / 60000 + est * 3) / (n + 3), 12, 90); };
  P.plan = () => { const S = KM.S, left = KM.lessons.length - P.count(), bosses = KM.planets.filter((p) => !P.passed(p)).length; const per = P.pace(), wk = S.set.mins * S.set.days, weeks = (left * per + bosses * 12) / wk; const start = S.start ? new Date(S.start) : new Date(); const goal = new Date(start.getFullYear(), start.getMonth() + S.set.months, start.getDate()); const end = new Date(Date.now() + weeks * 7 * 864e5); const wl = Math.max(0.2, (goal - Date.now()) / (7 * 864e5)); return { left, per, weeks, end, goal, perWeek: left / wl, ok: end <= goal, needMin: Math.ceil((left * per + bosses * 12) / wl / S.set.days / 5) * 5 }; };

  /* ---------- faol vaqtni o'lchash ---------- */
  let act = Date.now(); ['pointerdown', 'keydown', 'pointermove', 'wheel'].forEach((e) => window.addEventListener(e, () => { act = Date.now(); }, { passive: true })); let lastT = Date.now();
  setInterval(() => { const n = Date.now(), dt = Math.min(n - lastT, 15000); lastT = n; if (!KM.S || document.hidden || n - act > 90000 || !KM.studying) return; KM.today().ms += dt; if (KM.S.ses) KM.S.ses.used = (KM.S.ses.used || 0) + dt; if (KM.studyLesson) { const s = les(KM.studyLesson); s.ms = (s.ms || 0) + dt; } KM.save(); if (KM.onTick) KM.onTick(); }, 5000);
})();
