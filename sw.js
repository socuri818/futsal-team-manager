const CACHE = 'futsal-pwa-v23';
const ASSETS = ['./', './index.html', './sad-ball.png', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const sameOrigin = e.request.url.startsWith(self.location.origin);
  // GitHub Pages serves Cache-Control: max-age=600, so a plain fetch(e.request) can return
  // HTML that is up to 10 minutes stale right after a deploy. For same-origin requests use
  // cache: 'no-cache' so the server is always revalidated and a new deploy shows immediately.
  const fresh = () => {
    if (!sameOrigin) return fetch(e.request);
    try {
      return fetch(e.request, { cache: 'no-cache' }).catch(() => fetch(e.request));
    } catch (err) {
      return fetch(e.request);
    }
  };
  e.respondWith(
    fresh().then(res => {
      if (res && res.status === 200 && sameOrigin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
