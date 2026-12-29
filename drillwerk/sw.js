// Bei jeder Änderung an der App die Nummer erhöhen, sonst bleibt auf dem iPhone die alte Version.
const VERSION = 1;
const PREFIX = 'drillwerk-';
const CACHE = PREFIX + VERSION;
const FILES = ['./', 'index.html', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/saira-latin-400-normal.woff2', 'fonts/saira-latin-500-normal.woff2',
  'fonts/saira-latin-600-normal.woff2', 'fonts/saira-condensed-latin-700-normal.woff2'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting())));

// Nur eigene alte Caches löschen: andere Apps teilen sich dieselbe github.io-Adresse.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // Hat eine andere App derselben Adresse den Cache gelöscht, füllt er sich beim nächsten Öffnen wieder.
  if (e.request.mode === 'navigate') e.waitUntil(caches.open(CACHE).then(async c => {
    if ((await c.keys()).length < FILES.length) await c.addAll(FILES);
  }).catch(() => {}));
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) ||
    fetch(e.request).catch(async err => {
      if (e.request.mode === 'navigate') return c.match('index.html');
      throw err;
    })));
});
