// Liste des licenciés (admin) : lecture des fiches de cet appareil, filtres et export CSV.
const fiches = lireFiches();
const selCat = document.getElementById("f-cat"), selCours = document.getElementById("f-cours"), selCeint = document.getElementById("f-ceinture");
function remplir(sel, vals, tout) {
  sel.innerHTML = ""; const o = document.createElement("option"); o.value = ""; o.textContent = tout; sel.appendChild(o);
  vals.forEach(function (v) { const x = document.createElement("option"); x.value = v; x.textContent = v; sel.appendChild(x); });
}
function uniques(f) { const s = {}; fiches.forEach(function (x) { const v = f(x); if (v) { s[v] = 1; } }); return Object.keys(s).sort(); }
function catDe(f) { try { return calculerCategorie(f.naissance) || ""; } catch (e) { return ""; } }
remplir(selCat, categories.map(function (c) { return c.nom; }).filter(function (n) { return fiches.some(function (f) { return catDe(f) === n; }); }), "Toutes les catégories");
remplir(selCours, uniques(function (f) { return f.cours; }), "Tous les cours");
remplir(selCeint, uniques(function (f) { return f.ceinture; }), "Toutes les ceintures");
let filtrees = [];
function afficher() {
  const q = document.getElementById("rech").value.toLowerCase().trim();
  filtrees = fiches.filter(function (f) {
    return (!q || (f.prenom + " " + f.nom).toLowerCase().indexOf(q) >= 0) && (!selCat.value || catDe(f) === selCat.value) &&
      (!selCours.value || f.cours === selCours.value) && (!selCeint.value || f.ceinture === selCeint.value);
  }).sort(function (a, b) { return (a.nom + a.prenom).localeCompare(b.nom + b.prenom, "fr"); });
  document.getElementById("compte").textContent = filtrees.length + " licencié" + (filtrees.length > 1 ? "s" : "") + " sur " + fiches.length;
  const t = document.getElementById("tab"); t.innerHTML = "";
  if (!fiches.length) { t.innerHTML = "<tr><td>Aucune fiche sur cet appareil. Importez-les depuis « Inscription judoka ».</td></tr>"; return; }
  const th = t.insertRow(); ["Nom", "Catégorie", "Ceinture", "Cours", "Licence"].forEach(function (h) { const c = document.createElement("th"); c.textContent = h; th.appendChild(c); });
  filtrees.forEach(function (f) {
    const r = t.insertRow();
    [f.nom + " " + f.prenom, catDe(f), f.ceinture || "", f.cours || "", f.licence || ""].forEach(function (v) { r.insertCell().textContent = v; });
  });
}
["rech", "f-cat", "f-cours", "f-ceinture"].forEach(function (id) { document.getElementById(id).addEventListener("input", afficher); });
document.getElementById("csv").addEventListener("click", function () {
  const lignes = [["Nom", "Prénom", "Naissance", "Catégorie", "Ceinture", "Cours", "Licence"]].concat(filtrees.map(function (f) {
    return [f.nom, f.prenom, f.naissance || "", catDe(f), f.ceinture || "", f.cours || "", f.licence || ""];
  }));
  const csv = "﻿" + lignes.map(function (l) { return l.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(";"); }).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "licencies.csv"; a.click();
});
afficher();
