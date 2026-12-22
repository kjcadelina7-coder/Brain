// Keeps a copy of the app on the device so it opens with no connection.
const CACHE = 'brain-v2';
const FILES = ['./', 'index.html', 'icon.png', 'manifest.webmanifest'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('brain-v') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(new URL('./', location).pathname)) return;
  const cache = caches.open(CACHE);
  const fresh = fetch(e.request, {cache: 'no-cache'}).then(async res => {
    if (res.ok) await (await cache).put(e.request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));       // update the copy for next time
  e.respondWith(cache.then(c => c.match(e.request, {ignoreSearch: true})).then(hit => hit || fresh));
});
