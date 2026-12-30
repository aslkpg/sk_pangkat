// Jaringan dulu, cache sebagai cadangan. API (POST) tidak disimpan.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open('sp1').then(x => x.put(u.pathname, c)); return r; }).catch(() => caches.match(u.pathname)));
});
