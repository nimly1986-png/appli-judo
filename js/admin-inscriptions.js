// =====================================================================
//  INSCRIPTIONS : un dossier par judoka, repris des colonnes du tableur
//  « Fichiers Adhérents 2026-2027 ». Tout reste sur cet appareil
//  (clé localStorage "dossiersInscription"). La validation crée ou met
//  à jour la fiche du judoka (clé "fiches", même format que admin-fiches).
// =====================================================================
const SAISON = "2026-2027";
const CLE = "dossiersInscription";

// Les options proposées : mêmes intitulés que les colonnes du tableur
const COURS_CLUB = ["Baby Judo", "Mini-Poussins", "Poussins Benjamins", "Ados Adultes"];
const TARIF_COURS = { "Baby Judo": 200, "Mini-Poussins": 200, "Poussins Benjamins": 220, "Ados Adultes": 230 };
const LICENCE_SEULE = 46;
const REDUC = (typeof REDUCTION_FAMILLE !== "undefined" && REDUCTION_FAMILLE.montant) || 40;
const OPTIONS = {
  cours: COURS_CLUB.map(function (c) { return [c, c]; }),
  reductions: [["famille", "Réduction famille (−" + REDUC + " €)"], ["licenceSeule", "Licence seule (" + LICENCE_SEULE + " €)"]],
  paiement: [["virement", "Virement"], ["cheque", "Chèque"], ["liquide", "Liquide"], ["chequeVacances", "Chèque Vacances"]],
  aides: [["passDemande", "Demande Pass'Port"], ["passOk", "Pass'Port OK"], ["attestationEntreprise", "Demande attestation entreprise"]],
  sante: [["certificat", "Certificat médical"], ["attestation", "Attestation sur l'honneur"]],
  licenceSaisie: [["licenceSaisie", "Licence saisie sur l'extranet"]],
  sexe: [["F", "Fille / femme"], ["M", "Garçon / homme"]]
};
// Colonnes « ceinture » du tableur -> ceinture de l'application
const COLONNES_CEINTURES = [
  ["Blanche", "Blanche"], ["1 liseret jaune", "Blanche liseret jaune"], ["Blanche/Jaune", "Blanche-jaune"], ["Jaune", "Jaune"],
  ["Jaune/Orange", "Jaune-orange"], ["Orange", "Orange"], ["Orange/Verte", "Orange-verte"], ["Verte", "Verte"],
  ["Verte/Bleue", "Verte-bleue"], ["Bleue", "Bleue"], ["Violette", "Bleue"], ["Marron", "Marron"],
  ["1er Dan", "Noire", 1], ["2eme Dan", "Noire", 2]
];

const $ = function (id) { return document.getElementById(id); };
function el(tag, classe, txt) { const e = document.createElement(tag); if (classe) { e.className = classe; } if (txt !== undefined) { e.textContent = txt; } return e; }
function norm(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); }

// ----- Lecture / enregistrement -----
let dossiers = [];
try { dossiers = JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) { dossiers = []; }
function sauver() {
  dossiers.forEach(coderNoms);        // en ligne : noms codés (3 lettres + initiale), voir judo-commun.js
  try { localStorage.setItem(CLE, JSON.stringify(dossiers)); }
  catch (e) { alert("Impossible d'enregistrer : le stockage de l'appareil est plein ou bloqué."); }
}
function nouveauDossier() {
  return {
    id: Date.now() + Math.floor(Math.random() * 1000), prenom: "", nom: "", sexe: "", naissance: "", cours: "",
    representant: "", adresse: "", ville: "", telephone: "", email: "",
    contact2: { nom: "", telephone: "", email: "" }, commentaires: "",
    cotisation: null, famille: false, licenceSeule: false,
    virement: false, cheque: false, liquide: false, chequeVacances: false,
    passDemande: false, passOk: false, attestationEntreprise: false,
    sante: "", santeDate: "", ceinture: "Blanche", dan: null, datesCeintures: {},
    licence: "", licenceSaisie: false, ficheId: null, valideLe: ""
  };
}

// ----- Règles du dossier -----
function coursConseille(d) {
  const cat = d.naissance ? calculerCategorie(d.naissance) : "";
  if (cat === "Baby judo") { return "Baby Judo"; }
  if (cat === "Mini-Poussin") { return "Mini-Poussins"; }
  if (cat === "Poussin" || cat === "Benjamin") { return "Poussins Benjamins"; }
  return cat && cat !== "—" ? "Ados Adultes" : "";
}
function cotisationCalculee(d) {
  if (d.licenceSeule) { return LICENCE_SEULE; }
  const base = TARIF_COURS[d.cours];
  if (!base) { return null; }
  return d.famille ? base - REDUC : base;
}
function estRegle(d) { return d.virement || d.cheque || d.liquide || d.chequeVacances || d.passOk; }
// Contrôle du dossier : [libellé, ok, bloquant]
function controle(d) {
  return [
    ["Identité : prénom, nom, date de naissance", !!(d.prenom && d.nom && d.naissance), true],
    ["Cours choisi", !!d.cours, true],
    ["Cotisation indiquée", d.cotisation !== null && d.cotisation !== "" && Number(d.cotisation) >= 0, true],
    ["Règlement reçu (au moins un moyen de paiement)", estRegle(d), true],
    ["Certificat médical ou attestation sur l'honneur", !!d.sante, true],
    ["Téléphone ou e-mail du responsable", !!(d.telephone || d.email), true],
    ["Représentant légal (judoka mineur)", !estMineur(d) || !!d.representant, true],
    ["N° de licence (peut être ajouté après validation)", !!d.licence, false],
    ["Licence saisie sur l'extranet", !!d.licenceSaisie, false]
  ];
}
function estMineur(d) { const a = d.naissance ? calculerAge(d.naissance) : null; return a !== null && a < 18; }
function dossierComplet(d) { return controle(d).every(function (c) { return c[1] || !c[2]; }); }
function statut(d) {
  if (d.ficheId && d.licenceSaisie) { return "termine"; }
  if (d.ficheId) { return "licence"; }
  if (dossierComplet(d)) { return "pret"; }
  return "incomplet";
}
const STATUTS = {
  tous: ["Tous", ""], incomplet: ["À compléter", "🟠"], pret: ["Prêts à valider", "🟢"],
  licence: ["Licence à saisir", "🪪"], termine: ["Terminés", "✅"]
};

// =====================================================================
//  IMPORT DU TABLEUR
// =====================================================================
$("import-xlsx").addEventListener("change", async function (e) {
  const fichier = e.target.files[0]; e.target.value = "";
  const sortie = $("import-resultat"); sortie.hidden = false;
  if (!fichier) { return; }
  if (typeof DecompressionStream === "undefined") { sortie.textContent = "❌ Ce navigateur est trop ancien pour lire un .xlsx. Utilisez Chrome, Edge, Firefox ou Safari à jour."; return; }
  sortie.textContent = "Lecture du fichier…";
  let lignes;
  try { lignes = await lireXlsx(fichier); }
  catch (err) { sortie.textContent = "❌ " + (err.message || "Fichier illisible."); return; }
  // ligne des titres : celle qui contient NOM et PRENOM
  const iTitres = lignes.findIndex(function (l) { const t = l.map(norm); return t.includes("nom") && t.includes("prenom"); });
  if (iTitres < 0) { sortie.textContent = "❌ Colonnes NOM et PRENOM introuvables dans la première feuille."; return; }
  const titres = lignes[iTitres].map(norm);
  const col = function (nom) { return titres.indexOf(norm(nom)); };
  const val = function (l, nom) { const i = col(nom); return i < 0 || l[i] === undefined || l[i] === null ? "" : l[i]; };
  const oui = function (l, nom) { const v = val(l, nom); return v === true || /^(true|vrai|oui|x|1)$/i.test(String(v).trim()); };
  const txt = function (l, nom) { return String(val(l, nom)).trim(); };

  let ajoutes = 0, completes = 0, ignores = 0;
  lignes.slice(iTitres + 1).forEach(function (l) {
    if (!txt(l, "NOM") || !txt(l, "PRENOM")) { return; }
    const x = nouveauDossier();
    x.prenom = txt(l, "PRENOM"); x.nom = txt(l, "NOM").toUpperCase();
    x.sexe = txt(l, "SEXE").toUpperCase().charAt(0);
    x.naissance = dateExcel(val(l, "DATE DE NAISSANCE"));
    x.cours = COURS_CLUB.find(function (c) { return norm(c) === norm(txt(l, "COURS")); }) || "";
    x.representant = txt(l, "Nom et Prénom du représentant légal");
    x.adresse = txt(l, "Adresse postale"); x.ville = txt(l, "VILLE 1");
    x.telephone = txt(l, "Numéro de Téléphone"); x.email = txt(l, "Email");
    x.contact2 = { nom: txt(l, "Autre personne à prévenir : Nom et prénom"), telephone: txt(l, "Autre personne à prévenir : Téléphone"), email: txt(l, "Autre personne à prévenir : email") };
    x.commentaires = txt(l, "COMMENTAIRES");
    const c = val(l, "COTISATION"); x.cotisation = c === "" ? null : Number(c);
    x.licenceSeule = x.cotisation === LICENCE_SEULE;
    x.famille = !!TARIF_COURS[x.cours] && x.cotisation === TARIF_COURS[x.cours] - REDUC;
    x.virement = oui(l, "Virement"); x.cheque = oui(l, "Chèque"); x.liquide = oui(l, "Liquide"); x.chequeVacances = oui(l, "Chèque Vacances");
    x.attestationEntreprise = oui(l, "Demande Attestation Entreprise");
    x.passDemande = oui(l, "Demande Pass'Port"); x.passOk = oui(l, "Pass'Port OK");
    x.sante = oui(l, "Certificat Médical") ? "certificat" : (oui(l, "Attestation sur l'honneur") ? "attestation" : "");
    x.licenceSaisie = oui(l, "LICENCE SAISIE");
    // ceinture : la dernière colonne remplie ; on garde les dates d'obtention
    COLONNES_CEINTURES.forEach(function (cc) {
      const v = val(l, cc[0]);
      if (v === "" || v === false) { return; }
      x.ceinture = cc[1]; if (cc[2]) { x.dan = cc[2]; }
      x.datesCeintures[cc[0]] = dateExcel(v) || "obtenue";
    });
    coderNoms(x);                     // en ligne : codé avant la comparaison, pour ne pas créer de doublon
    // déjà présent ? on complète seulement les cases vides (ce qui a été saisi ici est gardé)
    const deja = dossiers.find(function (d) { return norm(d.prenom) === norm(x.prenom) && norm(d.nom) === norm(x.nom) && (!d.naissance || !x.naissance || d.naissance === x.naissance); });
    if (deja) {
      let change = false;
      Object.keys(x).forEach(function (k) {
        if (k === "id") { return; }
        const vide = deja[k] === "" || deja[k] === null || deja[k] === undefined;
        if (vide && x[k] !== "" && x[k] !== null) { deja[k] = x[k]; change = true; }
      });
      if (change) { completes++; } else { ignores++; }
      return;
    }
    dossiers.push(x); ajoutes++;
  });
  sauver();
  sortie.textContent = "✅ " + ajoutes + " dossier(s) ajouté(s), " + completes + " complété(s), " + ignores + " déjà à jour. Pensez à vérifier chaque dossier avant validation.";
  if (enLigne()) {
  const n = el("p", "avertissement", "🔒 Version en ligne : les noms sont enregistrés codés (3 premières lettres du nom + initiale du prénom). Les noms complets restent sur le PC du club.");
  $("vue-liste").insertBefore(n, $("vue-liste").children[1]);
}
afficherListe();
});

// =====================================================================
//  LISTE
// =====================================================================
let filtre = "tous";
function afficherListe() {
  // compteurs = filtres
  const zc = $("compteurs"); zc.innerHTML = "";
  Object.keys(STATUTS).forEach(function (s) {
    const n = s === "tous" ? dossiers.length : dossiers.filter(function (d) { return statut(d) === s; }).length;
    const b = el("button", "compteur" + (filtre === s ? " actif" : ""));
    b.type = "button";
    b.appendChild(el("strong", "", String(n)));
    b.appendChild(el("span", "", (STATUTS[s][1] ? STATUTS[s][1] + " " : "") + STATUTS[s][0]));
    b.addEventListener("click", function () { filtre = s; afficherListe(); });
    zc.appendChild(b);
  });
  // menu cours
  const sel = $("f-cours"), garde = sel.value;
  sel.innerHTML = "";
  [["", "Tous les cours"]].concat(COURS_CLUB.map(function (c) { return [c, c]; })).forEach(function (o) { const op = el("option", "", o[1]); op.value = o[0]; sel.appendChild(op); });
  sel.value = garde;

  const q = norm($("rech").value);
  const liste = dossiers.filter(function (d) {
    return (filtre === "tous" || statut(d) === filtre) && (!sel.value || d.cours === sel.value) &&
      (!q || norm(d.nom + " " + d.prenom).includes(q) || norm(d.prenom + " " + d.nom).includes(q));
  }).sort(function (a, b) { return (a.nom + a.prenom).localeCompare(b.nom + b.prenom, "fr"); });

  const zl = $("liste"); zl.innerHTML = "";
  $("vide").hidden = dossiers.length > 0;
  liste.forEach(function (d) {
    const b = el("button", "ligne-inscr statut-" + statut(d)); b.type = "button";
    const g = el("span", "ligne-nom");
    g.appendChild(el("strong", "", (d.nom || "?") + " " + (d.prenom || "")));
    g.appendChild(el("small", "", [d.cours || "cours ?", d.naissance ? calculerCategorie(d.naissance) : ""].filter(Boolean).join(" · ")));
    b.appendChild(g);
    const p = el("span", "ligne-puces");
    p.appendChild(puce("💶", estRegle(d), "Règlement"));
    p.appendChild(puce("📄", !!d.sante, "Santé"));
    p.appendChild(puce("🥋", !!d.ficheId, "Fiche"));
    p.appendChild(puce("🪪", !!d.licenceSaisie, "Licence"));
    b.appendChild(p);
    b.addEventListener("click", function () { ouvrir(d.id); });
    zl.appendChild(b);
  });
}
function puce(icone, ok, nom) { const s = el("span", "puce-etat" + (ok ? " ok" : ""), icone); s.title = nom + (ok ? " : fait" : " : à faire"); return s; }
$("rech").addEventListener("input", afficherListe);
$("f-cours").addEventListener("change", afficherListe);
$("nouveau").addEventListener("click", function () { const d = nouveauDossier(); dossiers.push(d); sauver(); ouvrir(d.id); });

// =====================================================================
//  DOSSIER D'UN JUDOKA
// =====================================================================
let courant = null;
function ouvrir(id) {
  courant = dossiers.find(function (d) { return d.id === id; });
  if (!courant) { return; }
  $("vue-liste").hidden = true; $("vue-dossier").hidden = false;
  $("supprimer").textContent = "🗑 Supprimer ce dossier"; delete $("supprimer").dataset.confirme;
  remplirChamps(); afficherDossier(); window.scrollTo(0, 0);
}
$("retour").addEventListener("click", function () { courant = null; $("vue-dossier").hidden = true; $("vue-liste").hidden = false; afficherListe(); window.scrollTo(0, 0); });

// Champs de saisie <-> dossier
const CHAMPS_TEXTE = { prenom: "prenom", nom: "nom", naissance: "naissance", representant: "representant", adresse: "adresse", ville: "ville", telephone: "telephone", email: "email", commentaires: "commentaires", licence: "licence", "sante-date": "santeDate" };
function remplirChamps() {
  Object.keys(CHAMPS_TEXTE).forEach(function (id) { $(id).value = courant[CHAMPS_TEXTE[id]] || ""; });
  $("c2-nom").value = courant.contact2.nom || ""; $("c2-tel").value = courant.contact2.telephone || ""; $("c2-email").value = courant.contact2.email || "";
  $("cotisation").value = courant.cotisation === null ? "" : courant.cotisation;
  $("dan").value = String(courant.dan || 1);
  dessinerChoixCeinture();
}
Object.keys(CHAMPS_TEXTE).forEach(function (id) {
  $(id).addEventListener("input", function () { courant[CHAMPS_TEXTE[id]] = this.value.trim(); if (id === "nom" || id === "prenom" || id === "naissance") { proposerCours(); } changer(); });
});
[["c2-nom", "nom"], ["c2-tel", "telephone"], ["c2-email", "email"]].forEach(function (p) {
  $(p[0]).addEventListener("input", function () { courant.contact2[p[1]] = this.value.trim(); changer(); });
});
$("cotisation").addEventListener("input", function () { courant.cotisation = this.value === "" ? null : Number(this.value); changer(); });
// Ceinture : on touche le dessin de la ceinture
function dessinerChoixCeinture() {
  const zone = $("ceinture"), actuelle = courant.ceinture || "Blanche";
  zone.innerHTML = "";
  ceintures.forEach(function (c) {
    const b = el("button", c.nom === actuelle ? "actif" : ""); b.type = "button";
    b.setAttribute("role", "radio"); b.setAttribute("aria-checked", c.nom === actuelle ? "true" : "false");
    const d = el("span", "ceinture-dessin"); dessinerCeinture(d, c.nom); b.appendChild(d);
    b.appendChild(el("span", "", c.nom.replace("-", " / ").toLowerCase()));
    b.addEventListener("click", function () {
      courant.ceinture = c.nom; courant.dan = c.nom === "Noire" ? Number($("dan").value) : null;
      dessinerChoixCeinture(); changer();
    });
    zone.appendChild(b);
  });
  $("label-dan").hidden = actuelle !== "Noire";
}
$("dan").addEventListener("change", function () { courant.dan = Number(this.value); changer(); });
function proposerCours() { if (!courant.cours) { courant.cours = coursConseille(courant); if (courant.cotisation === null) { courant.cotisation = cotisationCalculee(courant); $("cotisation").value = courant.cotisation === null ? "" : courant.cotisation; } } }

// Pastilles d'options (on touche pour choisir)
function dessinerChoix() {
  document.querySelectorAll(".choix").forEach(function (zone) {
    const champ = zone.dataset.champ, unique = zone.hasAttribute("data-unique");
    zone.innerHTML = "";
    OPTIONS[champ].forEach(function (o) {
      const actif = unique ? courant[champ] === o[0] : !!courant[o[0]];
      const b = el("button", "chip" + (actif ? " actif" : ""), (actif ? "✓ " : "") + o[1]);
      b.type = "button"; b.setAttribute("aria-pressed", actif ? "true" : "false");
      b.addEventListener("click", function () { choisir(champ, unique, o[0]); });
      zone.appendChild(b);
    });
  });
}
function choisir(champ, unique, valeur) {
  if (unique) { courant[champ] = courant[champ] === valeur ? "" : valeur; }
  else { courant[valeur] = !courant[valeur]; }
  if (valeur === "famille" && courant.famille) { courant.licenceSeule = false; }
  if (valeur === "licenceSeule" && courant.licenceSeule) { courant.famille = false; }
  if (valeur === "passOk" && courant.passOk) { courant.passDemande = true; }
  // le tarif suit le cours et les réductions
  if (champ === "cours" || champ === "reductions") {
    const c = cotisationCalculee(courant);
    if (c !== null) { courant.cotisation = c; $("cotisation").value = c; }
  }
  changer();
}

// Enregistre et redessine
function changer() {
  courant.modifieLe = new Date().toISOString();
  sauver(); afficherDossier();
}
// en ligne, le nom saisi est codé quand on quitte le champ
["nom", "prenom", "representant", "c2-nom"].forEach(function (id) {
  $(id).addEventListener("change", function () { if (enLigne()) { remplirChamps(); } });
});
function afficherDossier() {
  const d = courant;
  // en-tête
  const t = $("entete-dossier"); t.innerHTML = "";
  t.appendChild(el("p", "nom-dossier", ((d.prenom || "Prénom") + " " + (d.nom || "NOM")).trim()));
  const infos = [];
  if (d.naissance) { infos.push(dateEnFrancais(d.naissance) + " (" + calculerAge(d.naissance) + " ans)"); infos.push(calculerCategorie(d.naissance)); }
  infos.push("Ceinture " + (d.ceinture === "Noire" ? (NOMS_DAN[d.dan || 1] || "noire") : (d.ceinture || "?").toLowerCase()));
  t.appendChild(el("p", "petit", infos.join(" · ")));
  const conseil = coursConseille(d);
  if (conseil && d.cours && conseil !== d.cours) { t.appendChild(el("p", "alerte-douce", "⚠️ D'après l'année de naissance, le cours habituel est « " + conseil + " ».")); }
  // étapes
  const s = statut(d), et = $("etapes"); et.innerHTML = "";
  [["Dossier", dossierComplet(d)], ["Fiche créée", !!d.ficheId], ["Licence saisie", !!d.licenceSaisie]].forEach(function (e, i, tab) {
    const li = el("li", e[1] ? "fait" : (tab.slice(0, i).every(function (x) { return x[1]; }) ? "encours" : ""), e[0]); et.appendChild(li);
  });
  // aide cotisation
  const calc = cotisationCalculee(d);
  $("cotisation-aide").textContent = calc === null ? "Choisissez un cours pour calculer le tarif." :
    (Number(d.cotisation) === calc ? "Tarif " + SAISON + " appliqué." : "Tarif calculé : " + calc + " € (montant modifié à la main).");
  dessinerChoix();
  // contrôle
  const ul = $("controle"); ul.innerHTML = "";
  controle(d).forEach(function (c) {
    ul.appendChild(el("li", c[1] ? "ok" : (c[2] ? "manque" : "plus-tard"), (c[1] ? "✓ " : (c[2] ? "✗ " : "○ ")) + c[0]));
  });
  // il manque une information d'identité ou de contact : on ouvre le bloc correspondant
  const c = controle(d);
  if (!c[0][1] || !c[5][1] || !c[6][1]) { $("bloc-identite").open = true; }
  const complet = dossierComplet(d), v = $("valider");
  v.disabled = !complet;
  v.textContent = d.ficheId ? "🔄 Mettre à jour la fiche judoka" : "✅ Valider et créer la fiche judoka";
  $("valider-info").textContent = !complet ? "Complétez les points marqués ✗ pour pouvoir valider." :
    (d.ficheId ? "Fiche créée le " + dateEnFrancais(d.valideLe) + ". Un nouveau toucher la met à jour avec ce dossier." : "La fiche sera visible dans « Fiche du judoka » et « Licenciés » sur cet appareil.");
}

// =====================================================================
//  VALIDATION : création ou mise à jour de la fiche judoka
// =====================================================================
function ficheDepuisDossier(d, existante) {
  const modes = [];
  if (d.cheque) { modes.push("cheques"); }
  if (d.virement) { modes.push("virement"); }
  if (d.liquide) { modes.push("especes"); }
  if (d.chequeVacances) { modes.push("chequesvacances"); }
  if (d.passOk) { modes.push("passsport"); }
  const f = Object.assign({ photo: "", entree: "", uv: {}, pointsUV3: "" }, existante || {}, {
    prenom: d.prenom, nom: d.nom, naissance: d.naissance, sexe: d.sexe, cours: d.cours,
    ceinture: d.ceinture || "Blanche", dan: d.ceinture === "Noire" ? (d.dan || 1) : undefined,
    licence: d.licence || (existante && existante.licence) || "",
    contacts: d.representant, email: d.email, telephone: d.telephone,
    adresse: d.adresse, ville: d.ville, contact2: Object.assign({}, d.contact2), commentaires: d.commentaires,
    cotisation: d.cotisation === null ? null : Number(d.cotisation),
    certificat: !!d.sante, certificatMedical: d.sante === "certificat", certificatDate: d.santeDate,
    attestationEntreprise: d.attestationEntreprise, datesCeintures: Object.assign({}, d.datesCeintures),
    reglement: Object.assign({ cheques: [], paiements: {}, relance: "" }, existante && existante.reglement, { recu: estRegle(d), modes: modes })
  });
  delete f.ceintureAVerifier;
  f.validee = manquePourValider(f).length === 0;
  return f;
}
$("valider").addEventListener("click", function () {
  const d = courant;
  if (!dossierComplet(d)) { return; }
  const fiches = lireFiches();
  // fiche déjà liée, sinon même prénom + nom + date de naissance
  let existante = fiches.find(function (f) { return f.id === d.ficheId; }) ||
    fiches.find(function (f) { return norm(f.prenom) === norm(d.prenom) && norm(f.nom) === norm(d.nom) && f.naissance === d.naissance; });
  const fiche = ficheDepuisDossier(d, existante);
  if (existante) { Object.assign(existante, fiche); }
  else { fiche.id = Date.now(); fiches.push(fiche); }
  if (!enregistrerFiches(fiches)) { return; }
  d.ficheId = existante ? existante.id : fiche.id;
  d.valideLe = new Date().toISOString().slice(0, 10);
  changer();
  $("valider-info").textContent = (existante ? "🔄 Fiche mise à jour" : "✅ Fiche créée") + " pour " + d.prenom + " " + d.nom + "." +
    (fiche.validee ? "" : " Il reste à ajouter le n° de licence sur la fiche.");
});

$("supprimer").addEventListener("click", function () {
  const b = this;
  if (!b.dataset.confirme) { b.dataset.confirme = "1"; b.textContent = "Toucher encore pour supprimer (la fiche judoka est gardée)"; return; }
  dossiers = dossiers.filter(function (d) { return d !== courant; });
  sauver(); $("retour").click();
});

// =====================================================================
//  EXPORT : mêmes colonnes que le tableur, pour Excel
// =====================================================================
$("export").addEventListener("click", function () {
  const ouiNon = function (b) { return b ? "VRAI" : "FAUX"; };
  const titres = ["COURS", "NOM", "PRENOM", "SEXE", "DATE DE NAISSANCE", "Nom et Prénom du représentant légal", "Adresse postale", "VILLE 1",
    "Numéro de Téléphone", "Email", "Autre personne à prévenir : Nom et prénom", "Autre personne à prévenir : Téléphone", "Autre personne à prévenir : email",
    "COMMENTAIRES", "COTISATION", "Virement", "Chèque", "Liquide", "Chèque Vacances", "Demande Attestation Entreprise", "Demande Pass'Port", "Pass'Port OK",
    "Certificat Médical", "Attestation sur l'honneur", "DOSSIER COMPLET", "LICENCE SAISIE", "N° LICENCE", "CEINTURE", "Fiche Créée"];
  const lignes = [titres].concat(dossiers.map(function (d) {
    return [d.cours, d.nom, d.prenom, d.sexe, dateEnFrancais(d.naissance), d.representant, d.adresse, d.ville, d.telephone, d.email,
      d.contact2.nom, d.contact2.telephone, d.contact2.email, d.commentaires, d.cotisation === null ? "" : d.cotisation,
      ouiNon(d.virement), ouiNon(d.cheque), ouiNon(d.liquide), ouiNon(d.chequeVacances), ouiNon(d.attestationEntreprise), ouiNon(d.passDemande), ouiNon(d.passOk),
      ouiNon(d.sante === "certificat"), ouiNon(d.sante === "attestation"), ouiNon(dossierComplet(d)), ouiNon(d.licenceSaisie), d.licence,
      d.ceinture === "Noire" ? NOMS_DAN[d.dan || 1] : d.ceinture, d.ficheId ? "OK" : ""];
  }));
  const csv = "﻿" + lignes.map(function (l) { return l.map(function (v) { return '"' + String(v === undefined || v === null ? "" : v).replace(/"/g, '""') + '"'; }).join(";"); }).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "inscriptions-" + SAISON + ".csv"; a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
});

if (enLigne()) {
  const n = el("p", "avertissement", "🔒 Version en ligne : les noms sont enregistrés codés (3 premières lettres du nom + initiale du prénom). Les noms complets restent sur le PC du club.");
  $("vue-liste").insertBefore(n, $("vue-liste").children[1]);
}
afficherListe();
