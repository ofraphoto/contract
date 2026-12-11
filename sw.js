// עֹפרה צלמת · the app: pages come from the network first, and the last copy opens when there is no connection.
const CACHE = 'ofra-app-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;          // the server (Google) is never cached
  e.respondWith(fetch(r.url, { cache: 'no-cache' }).then(res => {         // always checks for a newer version of the page
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true })));
});
