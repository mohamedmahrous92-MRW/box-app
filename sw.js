// Offline shell: the app files are cached; data calls (Supabase) always go to the network.
const VERSION = '202612270820';
const CACHE = 'boxapp-' + VERSION;
const SHELL = ['./', './index.html', './app.js', './app.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', './logo-dark.png', './logo-light.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('boxapp-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'bx-skip-waiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  // Network first, and bypass the browser's HTTP cache so a new build lands on the first try.
  // Fall back to the saved copy only when the network fails.
  // no-cache = always revalidate with the server: a new build lands at once, an unchanged
  // file costs a 304 instead of a full re-download on the phone.
  e.respondWith(fetch(r, { cache: 'no-cache' })
    .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res; })
    .catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
});


