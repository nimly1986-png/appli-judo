// =====================================================================
//  ÉCHÉANCIER DU BUREAU — calculs communs (page échéancier + accueil admin)
//  Données : donnees/echeancier-data.js
//  Mémoire (sur cet appareil) : localStorage « echeancier »
//    { interclub: "AAAA-MM-JJ", fait: { "2026-2027": { idTache: "AAAA-MM-JJ" } } }
// =====================================================================
const Echeancier = (function () {
  "use strict";
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function lire() {
    try { const e = JSON.parse(localStorage.getItem("echeancier")); if (e && typeof e === "object") { e.fait = e.fait || {}; return e; } } catch (x) {}
    return { fait: {} };
  }
  function ecrire(e) { try { localStorage.setItem("echeancier", JSON.stringify(e)); } catch (x) {} }

  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function minuit(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  // Saison sportive : de septembre à août. Le 18/12/2026 → début 2026, « 2026-2027 ».
  function debutSaison(auj) { return auj.getMonth() >= 8 ? auj.getFullYear() : auj.getFullYear() - 1; }

  // Date limite d'une tâche pour la saison qui commence en septembre de l'année « debut »
  function dateLimite(t, debut, interclub) {
    if (typeof t.ij === "number" && interclub) {
      const d = new Date(interclub + "T00:00:00");
      // La date n'est retenue que si elle tombe dans la saison en cours
      if (!isNaN(d) && d >= new Date(debut, 8, 1) && d < new Date(debut + 1, 8, 1)) { d.setDate(d.getDate() - t.ij); return d; }
    }
    const annee = t.m >= 9 ? debut : debut + 1;
    return t.j ? new Date(annee, t.m - 1, t.j) : new Date(annee, t.m, 0); // jour donné, sinon dernier jour du mois
  }

  // Liste complète des tâches de la saison, avec leur état
  function taches(auj) {
    auj = minuit(auj || new Date());
    const e = lire(), debut = debutSaison(auj), saison = debut + "-" + (debut + 1);
    const fait = e.fait[saison] || {};
    const liste = ECHEANCIER.map(function (t) {
      const limite = dateLimite(t, debut, e.interclub);
      const jours = Math.round((limite - auj) / 86400000);
      const etat = fait[t.id] ? "fait" : jours < 0 ? "retard" : (limite.getFullYear() === auj.getFullYear() && limite.getMonth() === auj.getMonth()) || jours <= 14 ? "bientot" : "avenir";
      return Object.assign({}, t, { limite: limite, jours: jours, etat: etat, faitLe: fait[t.id] || null });
    });
    // Tâche de chaque mois : le mois en cours
    const finMois = new Date(auj.getFullYear(), auj.getMonth() + 1, 0);
    ECHEANCIER_MENSUEL.forEach(function (t) {
      const id = t.id + "-" + iso(finMois).slice(0, 7);
      liste.push(Object.assign({}, t, { id: id, limite: finMois, jours: Math.round((finMois - auj) / 86400000), etat: fait[id] ? "fait" : "bientot", faitLe: fait[id] || null, mensuel: true }));
    });
    (typeof ECHEANCIER_LIBRE !== "undefined" ? ECHEANCIER_LIBRE : []).forEach(function (t) {
      liste.push(Object.assign({}, t, { limite: null, jours: null, etat: fait[t.id] ? "fait" : "libre", faitLe: fait[t.id] || null }));
    });
    liste.sort(function (a, b) { return (a.limite ? a.limite.getTime() : Infinity) - (b.limite ? b.limite.getTime() : Infinity); });
    return { saison: saison, debut: debut, interclub: e.interclub || "", liste: liste };
  }

  function marquer(id, oui, auj) {
    const e = lire(), d = debutSaison(minuit(auj || new Date())), saison = d + "-" + (d + 1);
    e.fait[saison] = e.fait[saison] || {};
    if (oui) { e.fait[saison][id] = iso(new Date()); } else { delete e.fait[saison][id]; }
    ecrire(e);
  }
  function marquerPasses(auj) {
    taches(auj).liste.forEach(function (t) { if (t.etat === "retard") { marquer(t.id, true, auj); } });
  }
  function choisirInterclub(date) { const e = lire(); if (date) { e.interclub = date; } else { delete e.interclub; } ecrire(e); }

  function texteDate(d) { return d ? d.getDate() + " " + MOIS[d.getMonth()] + " " + d.getFullYear() : "sans date"; }
  function texteDelai(t) {
    if (t.jours === null) { return "quand possible"; }
    if (t.jours < 0) { return "en retard de " + (-t.jours) + " j"; }
    if (t.jours === 0) { return "aujourd'hui"; }
    return "dans " + t.jours + " j";
  }

  return { taches: taches, marquer: marquer, marquerPasses: marquerPasses, choisirInterclub: choisirInterclub, texteDate: texteDate, texteDelai: texteDelai, MOIS: MOIS };
})();
