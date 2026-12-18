// =====================================================================
//  FONCTIONNEMENT HORS LIGNE (service worker)
//  - En ligne : on prend toujours la version la plus récente sur le site,
//    et on en garde une copie sur le téléphone.
//  - Sans réseau (au dojo par exemple) : on affiche la dernière copie gardée.
//  Les données des familles (fiches, inscriptions) ne passent jamais par ici :
//  elles restent dans le navigateur, comme avant.
//  Changer VERSION à chaque grosse mise à jour pour faire le ménage.
// =====================================================================
const VERSION = "jco-2026-12-18";
const ESSENTIEL = ["accueil.html", "admin-agenda.html", "admin-echeancier.html", "admin-fiches.html", "admin-financier.html", "admin-infos.html", "admin-inscriptions.html", "admin-licencies.html", "admin-resultats.html", "admin-sauvegarde.html", "admin-sportif.html", "admin-synthese.html", "admin.html", "agenda.html", "bons-points.html", "code-moral.html", "competitions.html", "competitions.ics", "confidentialite.html", "cours.html", "css/style.css", "donnees/competitions-data.js", "donnees/cours-data.js", "donnees/echeancier-data.js", "donnees/equipement-data.js", "donnees/familles-techniques.js", "donnees/infos-data.js", "donnees/lexique-data.js", "donnees/reseaux-data.js", "equipement.html", "evenements.html", "fiche-judoka.html", "formation.html", "grades.html", "img/icones/apple-touch-icon.png", "img/icones/icone-192.png", "img/icones/icone-512.png", "img/icones/icone-maskable-512.png", "img/logo-filigrane.webp", "img/logo-manga-petit.png", "index.html", "infos-pratiques.html", "infos.html", "inscriptioninterclub.html", "js/accueil-recap.js", "js/admin-agenda.js", "js/admin-fiches.js", "js/admin-garde.js", "js/admin-infos.js", "js/admin-inscriptions.js", "js/admin-licencies.js", "js/admin-resultats.js", "js/admin-sauvegarde.js", "js/admin-sportif.js", "js/admin-synthese.js", "js/agenda.js", "js/assistant-fiche.js", "js/admin-echeancier.js", "js/echeancier-commun.js", "js/bons-points.js", "js/categorie.js", "js/code-moral.js", "js/competitions-commun.js", "js/competitions.js", "js/cours.js", "js/equipement.js", "js/fiche-judoka.js", "js/fil-info.js", "js/fond-accueil.js", "js/infos-commun.js", "js/inscriptioninterclub.js", "js/judo-commun.js", "js/lecture-xlsx.js", "js/lexique.js", "js/participations.js", "js/passage-grade.js", "js/reseaux.js", "js/resultats.js", "js/session.js", "js/theme.js", "js/valeurs.js", "js/verrou.js", "lexique.html", "manifest.webmanifest", "ouverture-3d-simple.html", "ouverture-3d.html", "participations.html", "passage-grade.html", "photos.html", "polices/inter-semigras.woff", "polices/inter.woff", "polices/kanji.woff", "polices/lora-italique.woff", "polices/lora.woff", "reglements.html", "resultats.html", "vente-calendriers.html", "vente-chocolats.html"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    // fichier par fichier : un fichier absent ne bloque pas l'installation
    return Promise.all(ESSENTIEL.map(function (f) { return c.add(f).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) { return; }   // seulement les fichiers de l'appli
  e.respondWith(
    fetch(r).then(function (rep) {
      if (rep && rep.ok) { const copie = rep.clone(); caches.open(VERSION).then(function (c) { c.put(r, copie); }); }
      return rep;
    }).catch(function () {
      return caches.match(r, { ignoreSearch: true }).then(function (m) {
        return m || (r.mode === "navigate" ? caches.match("accueil.html") : undefined);
      });
    })
  );
});
