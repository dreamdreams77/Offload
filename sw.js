// SYS.OFFLOAD service worker. Opening the app asks the network first, so updates
// show straight away; offline, or after WAIT ms of slow signal, the saved copy opens.
// Everything else is cache-first and refreshed in the background.
const PREFIX = 'sys-offload-';
const CACHE = PREFIX + 'v1';
const WAIT = 1500;
const SHELL = ['./', './manifest.json'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    // github.io projects share one origin: only touch caches that belong to this app.
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  // Every page load is the one app shell, whatever the query string.
  const key = request.mode === 'navigate' ? new URL('./', self.registration.scope).href : request.url;

  const refresh = caches.open(CACHE).then(async cache => {
    const response = await fetch(key, { cache: 'no-cache' });
    if (response.ok) await cache.put(key, response.clone());
    return response;
  });
  event.waitUntil(refresh.catch(() => {}));
  const saved = caches.open(CACHE).then(cache => cache.match(key));
  event.respondWith(saved.then(hit => {
    if (!hit) return refresh;
    if (request.mode !== 'navigate') return hit;
    const slow = new Promise(done => setTimeout(done, WAIT, hit));
    return Promise.race([refresh.then(fresh => fresh.ok ? fresh : hit, () => hit), slow]);
  }));
});
