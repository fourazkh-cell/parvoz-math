/* PARVOZ — ishga tushirish */
(function () {
  'use strict';
  const KM = window.KM, { U, L } = KM; KM.load();
  KM.onSaveFail = () => U.toast(U.T("Progress saqlanmadi: brauzer xotirasi yopiq yoki to'lgan. Zaxira nusxa ol.", 'Progress was not saved: browser storage is blocked or full. Download a backup.'), 7000);
  KM.onExternal = () => { if (document.hidden) KM.stale = true; else U.render(true); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && KM.stale) { KM.stale = false; U.render(true); } });
  window.addEventListener('hashchange', () => U.render());
  const go = () => { U.render(); document.documentElement.classList.add('rdy'); };
  if (document.fonts && document.fonts.load) Promise.race([Promise.all([document.fonts.load('700 20px Archivo'), document.fonts.ready]), new Promise((r) => setTimeout(r, 1200))]).then(go, go); else go();
  /* faqat veb-manzilda: internetsiz ham ochilishi uchun kichik xizmatchi */
  if ('serviceWorker' in navigator && location.protocol === 'https:') { document.head.append(Object.assign(document.createElement('link'), { rel: 'manifest', href: 'manifest.webmanifest' })); navigator.serviceWorker.register('sw.js').catch(() => { /* ixtiyoriy */ }); }
  void L;
})();
