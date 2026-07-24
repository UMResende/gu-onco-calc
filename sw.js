/* Service worker: cache do app shell para uso offline. Sem dados de paciente em cache. */
var CACHE = "gu-onco-calc-v2";
var ASSETS = [
  ".",
  "index.html",
  "css/style.css",
  "js/app.js",
  "js/mskcc.js",
  "js/psadt.js",
  "js/risco.js",
  "js/eortc.js",
  "js/imdc.js",
  "js/motzer.js",
  "js/leibovich.js",
  "favicon.svg",
  "manifest.webmanifest"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (cached) {
      return cached || fetch(e.request).catch(function () { return caches.match("index.html"); });
    })
  );
});
