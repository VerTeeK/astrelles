// Ne sert que le manifeste, avec l'icône de la fille favorite. Tout le reste va directement au réseau.
self.addEventListener('install', function () { self.skipWaiting() });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()) });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== location.origin || !u.pathname.endsWith('/manifest.webmanifest')) return;
  e.respondWith(fetch(e.request).then(function (r) {
    return caches.open('astrelle')
      .then(function (c) { return c.match('favorite') })
      .then(function (f) { return f ? f.text() : '' })
      .then(function (id) {
        if (!/^[a-z0-9_]{1,40}$/.test(id)) return r;
        return r.clone().json().then(function (m) {
          m.icons = [192, 512].map(function (n) { return { src: 'f/fav/' + id + '-' + n + '.png', sizes: n + 'x' + n, type: 'image/png' } });
          return new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/manifest+json' } });
        });
      })
      .catch(function () { return r });
  }));
});
