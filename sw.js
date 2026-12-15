// =====================================================================
//  APPLICATION RETIRÉE D'INTERNET (15/12/2026) : ce service worker efface
//  la copie hors ligne gardée sur les téléphones puis se désinstalle.
//  Pour remettre l'appli en ligne : restaurer le sw.js normal (voir l'historique git).
// =====================================================================
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (cles) { return Promise.all(cles.map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll({ type: "window" }); })
      .then(function (fenetres) { fenetres.forEach(function (f) { f.navigate(f.url); }); })
  );
});
