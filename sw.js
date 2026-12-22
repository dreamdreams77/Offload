// SYS.OFFLOAD service worker: cache-first, refreshed in the background.
// Every load is served from cache. When online, a fresh copy is fetched for the
// next launch, so a push to GitHub shows up on the second open with no version bump.
const PREFIX = 'sys-offload-';
const CACHE = PREFIX + 'v1';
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
  event.respondWith(
    caches.open(CACHE).then(cache => cache.match(key)).then(hit => hit || refresh)
  );
});
