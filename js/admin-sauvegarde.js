// =====================================================================
//  SAUVEGARDE / RESTAURATION des données enregistrées dans le navigateur
//  Le fichier reste chez l'utilisateur : rien n'est envoyé en ligne.
// =====================================================================
(function () {
  "use strict";
  // Clés sauvegardées (données du club). Le code d'accès admin et les réglages d'affichage ne le sont pas.
  const CLES = {
    fiches: "Fiches judokas", dossiersInscription: "Dossiers d'inscription", synthese: "Synthèse",
    resultats: "Résultats", inscriptions: "Interclubs", judokas: "Judokas (interclubs)", infos: "Infos du club",
    equipement: "Équipement", competitionsAjoutees: "Compétitions ajoutées", bonspoints: "Bons points",
    echeancier: "Échéancier du bureau", favoris: "Favoris", judokaChoisi: "Judoka choisi", session: "Session"
  };
  const $ = function (id) { return document.getElementById(id); };
  function taille(v) { try { const x = JSON.parse(v); return Array.isArray(x) ? x.length : (x && typeof x === "object" ? Object.keys(x).length : 1); } catch (e) { return 1; } }
  function aujourdhui() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function enFrancais(iso) { return iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : ""; }

  function resume(obj) {
    return Object.keys(CLES).filter(function (k) { return obj[k] !== undefined && obj[k] !== null; })
      .map(function (k) { return CLES[k] + " (" + taille(obj[k]) + ")"; }).join(", ") || "aucune donnée";
  }
  function afficher() {
    const actuel = {};
    Object.keys(CLES).forEach(function (k) { const v = localStorage.getItem(k); if (v !== null) { actuel[k] = v; } });
    $("contenu").textContent = "Sur cet appareil : " + resume(actuel) + ".";
    const d = localStorage.getItem("derniereSauvegarde");
    $("derniere").textContent = d ? "Dernière sauvegarde : " + enFrancais(d) + "." : "Aucune sauvegarde n'a encore été faite depuis cet appareil.";
  }

  $("sauver").addEventListener("click", function () {
    const donnees = {};
    Object.keys(CLES).forEach(function (k) { const v = localStorage.getItem(k); if (v !== null) { donnees[k] = v; } });
    const fichier = { application: "JCO Chandieu", type: "sauvegarde", version: 1, creeLe: new Date().toISOString(), donnees: donnees };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(fichier)], { type: "application/json" }));
    a.download = "sauvegarde-jco-" + aujourdhui() + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    localStorage.setItem("derniereSauvegarde", aujourdhui());
    afficher();
  });

  let enAttente = null;
  $("fichier").addEventListener("change", function (e) {
    const f = e.target.files[0]; e.target.value = "";
    $("resultat").textContent = ""; $("apercu").hidden = true; enAttente = null;
    if (!f) { return; }
    f.text().then(function (t) {
      let x;
      try { x = JSON.parse(t); } catch (err) { x = null; }
      if (!x || x.application !== "JCO Chandieu" || x.type !== "sauvegarde" || !x.donnees) {
        $("resultat").textContent = "❌ Ce fichier n'est pas une sauvegarde de l'application."; return;
      }
      enAttente = x;
      $("apercu-texte").textContent = "Sauvegarde du " + enFrancais(String(x.creeLe).slice(0, 10)) + " : " + resume(x.donnees) + ".";
      $("restaurer").textContent = "Remplacer les données de cet appareil"; delete $("restaurer").dataset.confirme;
      $("apercu").hidden = false;
    });
  });
  $("restaurer").addEventListener("click", function () {
    if (!enAttente) { return; }
    const b = this;
    if (!b.dataset.confirme) { b.dataset.confirme = "1"; b.textContent = "Toucher encore pour confirmer"; return; }
    Object.keys(CLES).forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(enAttente.donnees).forEach(function (k) { if (CLES[k]) { localStorage.setItem(k, enAttente.donnees[k]); } });
    enAttente = null; $("apercu").hidden = true;
    $("resultat").textContent = "✅ Données restaurées.";
    afficher();
  });
  afficher();
})();
