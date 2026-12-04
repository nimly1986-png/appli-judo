// =====================================================================
//  PAGE "COURS" : calendrier de la semaine (jours en colonnes, heures en lignes) et tarifs.
//  Information ouverte à tous : elle ne dépend d'aucune fiche judoka.
// =====================================================================
const zone = document.getElementById("tableau");
let onglet = ["planning", "tarifs", "documents"].includes(new URLSearchParams(location.search).get("v")) ? new URLSearchParams(location.search).get("v") : "planning";

function anneesDe(nom) {
  if (nom === "Vétéran") { return "30 ans et plus"; }
  const c = categories.find(function (x) { return x.nom === nom; });
  if (!c) { return ""; }
  return c.de <= 1900 ? "nés en " + c.a + " et avant" : (c.de === c.a ? "nés en " + c.a : "nés en " + c.de + "-" + c.a);
}
// "17h", "20h30" -> minutes depuis minuit
function enMinutes(h) {
  const p = String(h).toLowerCase().split("h");
  return Number(p[0]) * 60 + (Number(p[1]) || 0);
}
const COULEURS_COURS = ["var(--orange)", "var(--bleu)", "var(--vert)", "var(--violet)", "var(--marron)", "var(--rouge)"];
function couleurDe(nom, noms) { return COULEURS_COURS[noms.indexOf(nom) % COULEURS_COURS.length]; }
function nomCourt(nom) { return nom.replace(/^Cours /i, "").replace(/^./, function (c) { return c.toUpperCase(); }); }

// ---------- Onglet Horaires : calendrier de la semaine ----------
function dessinerHoraires() {
  const HAUTEUR = 56;                                   // pixels par heure
  const debut = Math.floor(Math.min.apply(null, COURS.map(function (c) { return enMinutes(c.debut); })) / 60) * 60;
  const fin = Math.ceil(Math.max.apply(null, COURS.map(function (c) { return enMinutes(c.fin); })) / 60) * 60;
  const noms = [];
  COURS.forEach(function (c) { if (!noms.includes(c.nom)) { noms.push(c.nom); } });

  const cal = creer("div", "semaine");
  cal.style.setProperty("--haut", HAUTEUR + "px");
  cal.style.setProperty("--nb-jours", JOURS_COURS.length);
  const tete = creer("div", "semaine-tete");
  tete.appendChild(creer("span", ""));
  JOURS_COURS.forEach(function (j) { tete.appendChild(creer("span", "", j.slice(0, 3))); });
  cal.appendChild(tete);

  const corps = creer("div", "semaine-corps");
  corps.style.height = ((fin - debut) / 60 * HAUTEUR) + "px";
  const heures = creer("div", "semaine-heures");
  for (let m = debut; m < fin; m += 60) {
    const h = creer("span", "", (m / 60) + "h");
    h.style.top = ((m - debut) / 60 * HAUTEUR) + "px";
    heures.appendChild(h);
  }
  corps.appendChild(heures);
  JOURS_COURS.forEach(function (jour) {
    const col = creer("div", "semaine-jour");
    for (let m = debut; m < fin; m += 60) {              // lignes d'heures
      const l = creer("i"); l.style.top = ((m - debut) / 60 * HAUTEUR) + "px"; col.appendChild(l);
    }
    COURS.filter(function (c) { return c.jour === jour; }).forEach(function (c) {
      const b = creer("div", "semaine-cours");
      b.style.top = ((enMinutes(c.debut) - debut) / 60 * HAUTEUR + 1) + "px";
      b.style.height = ((enMinutes(c.fin) - enMinutes(c.debut)) / 60 * HAUTEUR - 2) + "px";
      b.style.background = couleurDe(c.nom, noms);
      b.appendChild(creer("strong", "", c.court || nomCourt(c.nom)));
      b.appendChild(creer("small", "", c.debut + "–" + c.fin));
      b.title = c.nom + " " + c.jour + " " + c.debut + "–" + c.fin;
      col.appendChild(b);
    });
    corps.appendChild(col);
  });
  cal.appendChild(corps);
  zone.appendChild(cal);

  // légende compacte : une pastille par cours, horaires détaillés repliés
  const leg = creer("div", "legende-cours");
  const puces = creer("div", "legende-puces");
  noms.forEach(function (nom) {
    const p = creer("span", "legende-puce");
    const pastille = creer("span", "legende-point"); pastille.style.background = couleurDe(nom, noms);
    p.appendChild(pastille); p.appendChild(document.createTextNode(nomCourt(nom)));
    puces.appendChild(p);
  });
  leg.appendChild(puces);
  const det = creer("details", "legende-detail");
  det.appendChild(creer("summary", "", "Voir tous les horaires"));
  noms.forEach(function (nom) {
    const quand = COURS.filter(function (c) { return c.nom === nom; }).map(function (c) { return c.jour + " " + c.debut + "–" + c.fin; });
    const p = creer("p", "petit"); p.appendChild(creer("strong", "", nom + " : ")); p.appendChild(document.createTextNode(quand.join(" · ")));
    det.appendChild(p);
  });
  leg.appendChild(det);
  zone.appendChild(leg);
}

// ---------- Onglet Tarifs ----------
function dessinerTarifs() {
  const table = creer("table", "tableau-cours tableau-tarifs");
  const tete = creer("tr");
  ["Cours", "Tarif " + SAISON_TARIFS].forEach(function (t) { tete.appendChild(creer("th", "", t)); });
  table.appendChild(creer("thead")).appendChild(tete);
  const corps = creer("tbody");
  TARIFS.forEach(function (t) {
    const tr = creer("tr");
    const tdn = creer("td", "", t.nom); tdn.appendChild(creer("small", "", t.public)); tr.appendChild(tdn);
    const tdm = creer("td", "", t.montant === null || t.montant === undefined ? "À confirmer" : t.montant + " €");
    if (t.details) { tdm.appendChild(creer("small", "", t.details)); }
    tr.appendChild(tdm);
    corps.appendChild(tr);
  });
  table.appendChild(corps);
  zone.appendChild(creer("div", "tableau-conteneur")).appendChild(table);
  const rf = creer("div", "reduction-famille");
  rf.appendChild(creer("span", "reduction-icone", "👨‍👩‍👧‍👦"));
  const rt = creer("div");
  rt.appendChild(creer("strong", "", REDUCTION_FAMILLE.titre));
  rt.appendChild(creer("p", "", REDUCTION_FAMILLE.texte));
  rf.appendChild(rt);
  zone.appendChild(rf);
}

// ---------- Onglet Documents d'inscription ----------
function dessinerDocuments() {
  const f = creer("a", "bouton", "Remplir le formulaire en ligne");
  f.href = FORMULAIRE_INSCRIPTION; f.target = "_blank"; f.rel = "noopener";
  zone.appendChild(f);
  DOCUMENTS_INSCRIPTION.forEach(function (g) {
    zone.appendChild(creer("h3", "titre-docs", g.groupe));
    const liste = creer("div", "liste-docs");
    g.liens.forEach(function (l) {
      const a = creer("a", "ligne-doc", l.texte);
      a.href = SITE_CLUB + l.chemin; a.target = "_blank"; a.rel = "noopener";
      liste.appendChild(a);
    });
    zone.appendChild(liste);
  });
}

const ONGLETS = [["planning", "Planning"], ["tarifs", "Tarifs"], ["documents", "Documents"]];
function dessinerOnglets() {
  const z = document.getElementById("onglets");
  z.innerHTML = "";
  ONGLETS.forEach(function (o) {
    const b = creer("button", "chip" + (o[0] === onglet ? " actif" : ""), o[1]);
    b.type = "button"; b.style.setProperty("--c", "var(--accent)");
    b.setAttribute("role", "tab"); b.setAttribute("aria-selected", o[0] === onglet ? "true" : "false");
    b.addEventListener("click", function () { onglet = o[0]; afficher(); });
    z.appendChild(b);
  });
}
function afficher() {
  zone.innerHTML = "";
  dessinerOnglets();
  if (onglet === "planning") { dessinerHoraires(); } else if (onglet === "tarifs") { dessinerTarifs(); } else { dessinerDocuments(); }
}
afficher();
