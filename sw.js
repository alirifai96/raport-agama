/* Service worker: aset statis cache-dulu + segarkan di latar; navigasi jaringan-dulu; API Apps Script TIDAK pernah di-cache. */
var VERSI = 'raport-agama-v1.1.1';
var ASET = ['./', './index.html', './css/style.css?v=1.1.1', './js/config.js?v=1.1.1', './js/core.js?v=1.1.1', './js/raport.js?v=1.1.1', './js/pages.js?v=1.1.1', './js/impor.js?v=1.1.1', './js/admin.js?v=1.1.1', './js/app.js?v=1.1.1', './img/logo.png', './img/icon-192.png', './manifest.json'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (/script\.google(usercontent)?\.com$/.test(url.hostname)) return;              // API: selalu langsung ke server
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) { var k = r.clone(); caches.open(VERSI).then(function (c) { c.put('./index.html', k); }); return r; }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  e.respondWith(caches.match(req).then(function (hit) {
    var jaringan = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) { var k = r.clone(); caches.open(VERSI).then(function (c) { c.put(req, k); }); } return r; }).catch(function () { return hit; });
    return hit || jaringan;
  }));
});
