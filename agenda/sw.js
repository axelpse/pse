/* Mode hors connexion : garde une copie de l'appli dans le téléphone.
   Les données (emploi du temps, progression, cases cochées) ne passent
   jamais par ici : elles restent dans le stockage local du téléphone. */
var CACHE = "agenda-pse-v3";
var FICHIERS = ["./", "index.html", "style.css", "app.js", "manifest.webmanifest",
  "img/icone-180.png", "img/icone-192.png", "img/icone-512.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (n) {
    return Promise.all(n.filter(function (x) { return x.indexOf("agenda-pse-") === 0 && x !== CACHE; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(function (rep) {
    if (rep && rep.status === 200) { var c = rep.clone(); caches.open(CACHE).then(function (k) { k.put(r, c); }); }
    return rep;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (rep) { return rep || caches.match("index.html"); });
  }));
});
