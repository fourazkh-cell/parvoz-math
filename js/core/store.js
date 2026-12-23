/* PARVOZ — saqlash: localStorage, zaxira, eski nusxalarni yangi ko'rinishga o'tkazish */
(function () {
  'use strict';
  const KM = window.KM; const KEY = 'parvoz.save', BAK = 'parvoz.save.bak', VER = 1;
  const defaults = () => ({
    v: VER, name: '', at: 0, set: { lang: 'uz', sound: true, calm: false, theme: 'paper', mins: 25, days: 5, rest: 7, months: 8 },
    les: {}, run: {}, last: null, fuel: 0, gen: {}, srs: {}, mis: [], days: {}, boss: {}, words: {}, game: { best: 0, n: 0 }, exam: [], place: null, back: { at: 0, snooze: 0 }, seenCards: 0, seenLv: 1, graph: null, ses: null,
  });
  /* yetishmayotgan kalitlarni to'ldirish: eski progress hech qachon o'chmaydi */
  const fill = (o, d) => { Object.keys(d).forEach((k) => { if (o[k] === undefined) o[k] = d[k]; else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && o[k] && typeof o[k] === 'object') fill(o[k], d[k]); }); return o; };
  /* keyingi versiyalar uchun: MIG[1] — 1-versiyadan 2-versiyaga va hokazo */
  const MIG = {};
  const migrate = (o) => { let v = o.v || 1; while (v < VER) { if (MIG[v]) o = MIG[v](o); v++; } o.v = Math.max(VER, o.v || VER); return fill(o, defaults()); };
  const isO = (x) => !!x && typeof x === 'object' && !Array.isArray(x); const valid = (o) => isO(o) && isO(o.les) && (o.set === undefined || isO(o.set));
  KM.canSave = true;
  const read = (k) => { try { const t = localStorage.getItem(k); if (!t) return null; const o = JSON.parse(t); return valid(o) ? o : null; } catch (e) { return null; } };
  let timer = null;
  KM.saveNow = () => { clearTimeout(timer); timer = null; KM.S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(KM.S)); KM.canSave = true; } catch (e) { KM.canSave = false; if (KM.onSaveFail) KM.onSaveFail(); } };
  KM.save = () => { if (!timer) timer = setTimeout(KM.saveNow, 250); };
  KM.load = () => {
    const a = read(KEY), b = read(BAK); if (!a) { try { const raw = localStorage.getItem(KEY); if (raw) localStorage.setItem(KEY + '.broken', raw); } catch (e) { /* */ } } KM.S = migrate(a || b || defaults());
    /* kuniga bir marta ichki nusxa: asosiy yozuv buzilsa, shundan tiklanadi */
    if (a) { try { const day = new Date().toDateString(); if (localStorage.getItem(BAK + '.day') !== day) { localStorage.setItem(BAK, JSON.stringify(a)); localStorage.setItem(BAK + '.day', day); } } catch (e) { /* joy yo'q */ } }
    KM.lang = KM.S.set.lang === 'en' ? 'en' : 'uz'; try { localStorage.setItem('parvoz.test', '1'); localStorage.removeItem('parvoz.test'); } catch (e) { KM.canSave = false; }
  };
  window.addEventListener('pagehide', () => { if (timer) KM.saveNow(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && timer) KM.saveNow(); });
  /* boshqa oynada o'zgarsa: eskisi yangisini bosib ketmasin */
  window.addEventListener('storage', (e) => { if (e.key !== KEY || !e.newValue) return; const o = read(KEY); if (o && o.at > (KM.S.at || 0)) { clearTimeout(timer); timer = null; KM.S = migrate(o); KM.lang = KM.S.set.lang; if (KM.onExternal) KM.onExternal(); } });

  /* ---------- zaxira ---------- */
  const p2 = (x) => String(x).padStart(2, '0');
  KM.backupText = () => JSON.stringify({ app: 'parvoz', v: VER, saved: new Date().toISOString(), data: KM.S });
  KM.backup = () => { const d = new Date(), a = document.createElement('a'); const url = URL.createObjectURL(new Blob([KM.backupText()], { type: 'application/json' })); a.href = url; a.download = `parvoz-zaxira-${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); KM.S.back.at = Date.now(); KM.saveNow(); };
  /* faylni o'qish: {ok, data, info} yoki {ok:false} */
  KM.readBackup = (text) => { try { const o = JSON.parse(text); const d = o && o.app === 'parvoz' ? o.data : o; if (!valid(d)) return { ok: false }; const data = migrate(JSON.parse(JSON.stringify(d))); return { ok: true, data, saved: o.saved || null, lessons: Object.keys(data.les).filter((k) => data.les[k].done).length }; } catch (e) { return { ok: false }; } };
  KM.restore = (data) => { try { localStorage.setItem(BAK, JSON.stringify(KM.S)); } catch (e) { /* */ } KM.S = data; KM.lang = data.set.lang === 'en' ? 'en' : 'uz'; KM.saveNow(); };
  KM.wipe = () => { const lang = KM.S.set.lang; try { localStorage.setItem(BAK, JSON.stringify(KM.S)); } catch (e) { /* */ } KM.S = defaults(); KM.S.set.lang = lang; KM.saveNow(); };

  /* ---------- sana ---------- */
  KM.dayKey = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  KM.dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  KM.today = () => { const k = KM.dayKey(); return KM.S.days[k] || (KM.S.days[k] = { ms: 0, n: 0, ok: 0, fuel: 0, les: 0 }); };
  const MON = { uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  KM.date = (d, y) => { d = new Date(d); return KM.lang === 'uz' ? `${y ? d.getFullYear() + '-yil ' : ''}${d.getDate()}-${MON.uz[d.getMonth()]}` : `${MON.en[d.getMonth()]} ${d.getDate()}${y ? ', ' + d.getFullYear() : ''}`; };
})();
