/* Faqat https'da ishlaydi. Avval tarmoq (yangi versiya darhol keladi), internet bo'lmasa saqlangan nusxa. Progressga tegmaydi: u localStorage'da. */
const C = 'parvoz-1';
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(fetch('./index.html', { cache: 'no-cache' }).then((r) => r.text()).then((t) => {
    const u = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './lib/archivo/archivo.woff2'];
    t.replace(/(?:src|href)="([^"#:]+)"/g, (_, x) => { if (!u.includes('./' + x)) u.push('./' + x); });
    return fetch('./lib/katex/katex.min.css').then((r) => r.text()).then((css) => css.replace(/url\((fonts\/[^)]+woff2)\)/g, (_, x) => { const k = './lib/katex/' + x; if (!u.includes(k)) u.push(k); })).catch(() => 0).then(() => caches.open(C)).then((c) => Promise.all(u.map((x) => fetch(x, { cache: 'no-cache' }).then((r) => (r.ok ? c.put(x, r) : 0)).catch(() => 0))));
  }));
});
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('parvoz-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(fetch(q, { cache: 'no-cache' }).then((r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(q, k)); } return r; }).catch(() => caches.match(q, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))));
});
