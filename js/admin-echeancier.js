// Page « Échéancier du bureau »
(function () {
  "use strict";
  const $ = function (id) { return document.getElementById(id); };
  let filtre = "Tous";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function filtres() {
    $("filtres").innerHTML = ["Tous"].concat(BUREAU).map(function (p) {
      return '<button type="button" class="ech-puce' + (p === filtre ? " actif" : "") + '" data-p="' + esc(p) + '" aria-pressed="' + (p === filtre) + '">' + esc(p) + "</button>";
    }).join("");
  }

  function ligne(t) {
    const qui = t.qui || "À attribuer";
    return '<li class="ech-tache etat-' + t.etat + (t.imp ? " importante" : "") + '">' +
      '<label class="ech-case"><input type="checkbox" data-id="' + esc(t.id) + '"' + (t.etat === "fait" ? " checked" : "") + '>' +
      '<span class="ech-titre">' + (t.imp ? "⭐ " : "") + esc(t.titre) + "</span></label>" +
      '<span class="ech-meta"><span class="ech-qui">' + esc(qui) + "</span>" +
      '<span class="ech-quand">' + (t.etat === "fait" ? "✅ fait" : (t.limite ? "avant le " + Echeancier.texteDate(t.limite) + " · " : "") + Echeancier.texteDelai(t)) + "</span></span>" +
      (t.note ? '<span class="ech-note">' + esc(t.note) + "</span>" : "") + "</li>";
  }

  function groupe(titre, cls, items) {
    if (!items.length) { return ""; }
    return '<section class="ech-groupe ' + cls + '"><h2>' + titre + ' <span class="ech-nb">' + items.length + "</span></h2><ul>" + items.map(ligne).join("") + "</ul></section>";
  }

  function afficher() {
    const r = Echeancier.taches();
    $("saison").textContent = r.saison;
    $("interclub").value = r.interclub;
    const vues = r.liste.filter(function (t) { return filtre === "Tous" || (t.qui || "") === filtre; });
    const annuelles = r.liste.filter(function (t) { return !t.mensuel; });
    const faites = annuelles.filter(function (t) { return t.etat === "fait"; }).length;
    const pct = annuelles.length ? Math.round(faites * 100 / annuelles.length) : 0;
    $("jauge").style.width = pct + "%";
    $("jauge-texte").textContent = faites + " tâche" + (faites > 1 ? "s" : "") + " sur " + annuelles.length + " faites cette saison (" + pct + " %)";

    const retard = vues.filter(function (t) { return t.etat === "retard"; });
    $("bloc-retard").hidden = !retard.length;
    $("nb-retard").textContent = retard.length + " tâche" + (retard.length > 1 ? "s" : "") + " en retard. ";

    // À venir : regroupées par mois
    const avenir = vues.filter(function (t) { return t.etat === "avenir"; });
    let parMois = "";
    let cle = "";
    let paquet = [];
    function vider() { if (paquet.length) { parMois += groupe(cle, "avenir", paquet); paquet = []; } }
    avenir.forEach(function (t) {
      const c = Echeancier.MOIS[t.limite.getMonth()] + " " + t.limite.getFullYear();
      if (c !== cle) { vider(); cle = c.charAt(0).toUpperCase() + c.slice(1); }
      paquet.push(t);
    });
    vider();

    const html = groupe("En retard", "retard", retard) +
      groupe("À faire maintenant", "bientot", vues.filter(function (t) { return t.etat === "bientot"; })) +
      groupe("Sans date fixe", "libre", vues.filter(function (t) { return t.etat === "libre"; })) +
      parMois +
      groupe("Déjà fait", "fait", vues.filter(function (t) { return t.etat === "fait"; }));
    $("liste").innerHTML = html || '<p class="message-vide">Rien à faire pour ' + esc(filtre) + " cette saison.</p>";
    filtres();
  }

  document.addEventListener("change", function (ev) {
    const c = ev.target;
    if (c.matches && c.matches("input[data-id]")) { Echeancier.marquer(c.dataset.id, c.checked); afficher(); }
    if (c.id === "interclub") { Echeancier.choisirInterclub(c.value); afficher(); }
  });
  document.addEventListener("click", function (ev) {
    const b = ev.target.closest ? ev.target.closest("button") : null;
    if (!b) { return; }
    if (b.dataset.p) { filtre = b.dataset.p; afficher(); }
    if (b.id === "tout-passe" && confirm("Marquer comme faites toutes les tâches dont la date est passée ?")) { Echeancier.marquerPasses(); afficher(); }
  });
  afficher();
})();
