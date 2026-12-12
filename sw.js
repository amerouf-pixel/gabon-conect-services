const CACHE_NAME = 'gcs-pwa-v2';
const ASSETS = ['/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).catch(() => {}));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  // Les videos (requetes Range) et tout ce qui n'est pas GET passent directement au reseau
  if (req.method !== 'GET' || req.headers.has('range') || /\.(mp4|webm)(\?|$)/i.test(req.url)) return;
  event.respondWith(fetch(req).catch(() => caches.match(req)));
});
