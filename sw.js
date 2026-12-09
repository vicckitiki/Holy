/* Service worker do Holy: funcionamento offline e notificações */
const CACHE = 'holy-v1';
const CORE = ["./", "index.html", "css/styles.css", "js/data.js", "js/util.js", "js/app.js", "js/views_pray.js", "js/views_study.js", "js/boot.js", "manifest.webmanifest", "data/content.json", "icons/icon-192.png", "icons/icon-512.png", "assets/figs/fig01.webp", "assets/figs/fig02.webp", "assets/figs/fig03.webp", "assets/figs/fig04.webp", "assets/figs/fig05.webp", "assets/figs/fig06.webp", "assets/figs/fig07.webp", "assets/figs/fig08.webp", "assets/figs/fig09.webp", "assets/figs/fig10.webp", "assets/figs/fig11.webp", "assets/figs/fig12.webp", "assets/figs/fig13.webp", "assets/figs/fig14.webp", "assets/figs/fig15.webp", "assets/figs/fig16.webp", "assets/figs/fig17.webp", "assets/figs/fig18.webp", "assets/figs/fig19.webp", "assets/figs/fig20.webp", "assets/figs/fig21.webp", "assets/figs/fig22.webp", "assets/figs/fig23.webp"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).catch(() => caches.match('index.html'))); return; }
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const route = (e.notification.data && e.notification.data.route) || '#/hoje';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) { c.postMessage({ route }); return c.focus(); } }
    return self.clients.openWindow(self.registration.scope + route);
  }));
});
