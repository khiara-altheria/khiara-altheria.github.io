/* Khiara Altheria: service worker (cache aplikasi agar cepat dan bisa dibuka offline). Versi 1.0.4 */
var V = 'khiara-1.0.4';
var SHELL = ['./', 'index.html', 'style.css?v=1.0.4', 'app.js?v=1.0.4', 'logo.png', 'favicon.png', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('khiara-') === 0 && k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(req, res) {
  if (res && (res.ok || res.type === 'opaque')) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); }
  return res;
}
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.protocol.indexOf('http') !== 0) return;
  if (u.hostname === 'generativelanguage.googleapis.com') return; /* AI Gemini selalu lewat jaringan */
  if (r.mode === 'navigate') {
    /* halaman: jaringan dulu supaya versi baru cepat sampai, cadangan dari cache saat offline */
    e.respondWith(fetch(r).then(function (res) { return put('index.html', res); }).catch(function () {
      return caches.match('index.html').then(function (m) { return m || caches.match('./'); });
    }));
    return;
  }
  /* aset: tampilkan dari cache, perbarui di belakang layar (font dan pustaka CDN ikut) */
  e.respondWith(caches.match(r).then(function (m) {
    var net = fetch(r).then(function (res) { return put(r, res); }).catch(function () { return m; });
    return m || net;
  }));
});
