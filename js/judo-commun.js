// =====================================================================
//  CODE COMMUN aux pages "Fiche du judoka" et "Espace administrateur".
//  On l'écrit une seule fois ici, et les deux pages l'utilisent.
// =====================================================================

// ----- Données à vérifier et modifier selon la saison / la fédération -----
const categories = [
  { nom: "Baby judo", de: 2021, a: 2023 },
  { nom: "Mini-Poussin", de: 2019, a: 2020 },
  { nom: "Poussin", de: 2017, a: 2018 },
  { nom: "Benjamin", de: 2015, a: 2016 },
  { nom: "Minime", de: 2013, a: 2014 },
  { nom: "Cadet", de: 2010, a: 2012 },
  { nom: "Junior", de: 2007, a: 2009 },
  { nom: "Senior", de: 1900, a: 2006 }
];

// Un emoji par catégorie d'âge, pour que les menus et les puces se lisent d'un coup d'œil
const ICONES_CATEGORIES = {
  "Baby judo": "🐣", "Mini-Poussin": "🐥", "Poussin": "🐤", "Benjamin": "🦊",
  "Minime": "🐯", "Cadet": "🦅", "Junior": "🔥", "Senior": "🥋", "Vétéran": "🎖️"
};
// "🦊 Benjamin (2015–2016)" ; avecAnnees=false donne "🦊 Benjamin"
function libelleCategorie(nom, avecAnnees) {
  const ic = (ICONES_CATEGORIES[nom] || "🥋") + " " + nom;
  const c = categories.find(function (x) { return x.nom === nom; });
  if (avecAnnees === false || !c || nom === "Senior") { return ic; }
  return ic + " (" + c.de + (c.a !== c.de ? "–" + c.a : "") + ")";
}

const ceintures = [
  { nom: "Blanche", couleurs: ["#ffffff"] },
  { nom: "Blanche liseret jaune", couleurs: ["#ffffff", "#f1c40f"], liseret: true },
  { nom: "Blanche-jaune", couleurs: ["#ffffff", "#f1c40f"] },
  { nom: "Jaune", couleurs: ["#f1c40f"] },
  { nom: "Jaune-orange", couleurs: ["#f1c40f", "#e67e22"] },
  { nom: "Orange", couleurs: ["#e67e22"] },
  { nom: "Orange-verte", couleurs: ["#e67e22", "#27ae60"] },
  { nom: "Verte", couleurs: ["#27ae60"] },
  { nom: "Verte-bleue", couleurs: ["#27ae60", "#2980b9"] },
  { nom: "Bleue", couleurs: ["#2980b9"] },
  { nom: "Marron", couleurs: ["#7b4a2a"] },
  { nom: "Noire", couleurs: ["#111111"] }
];

// ----- Grades : dan, UV (unités de valeur) -----
const NOMS_DAN = ["", "1er dan", "2e dan", "3e dan", "4e dan", "5e dan", "6e dan", "7e dan"];
const UV_LIBELLES = { UV1: "Kata", UV2: "Technique", UV3: "Efficacité", UV4: "Engagement" };
// UV à valider pour passer le grade visé : 4 UV jusqu'au 4e dan, 2 UV du 5e au 7e dan
function uvDuGrade(danVise) { return danVise <= 4 ? ["UV1", "UV2", "UV3", "UV4"] : ["UV1", "UV2"]; }
// Grade que prépare le judoka : 1er dan pour une ceinture marron, dan suivant pour une ceinture noire (null sinon)
function gradeVise(fiche) {
  if (fiche.ceinture === "Marron") { return 1; }
  if (fiche.ceinture === "Noire") { const d = Math.max(1, Number(fiche.dan) || 1); return d < 7 ? d + 1 : null; }
  return null;
}
function dateEnFrancais(iso) { return iso ? String(iso).split("-").reverse().join("/") : ""; }
// Ce qui manque pour qu'une fiche soit « complète » (liste vide = la fiche peut être validée)
function manquePourValider(f) {
  const m = [];
  if (!f.licence) { m.push("numéro de licence"); }
  if (!f.certificat) { m.push("certificat médical / attestation"); }
  if (!(f.reglement && f.reglement.recu)) { m.push("règlement reçu"); }
  if (!f.email && !f.telephone) { m.push("e-mail ou téléphone du responsable"); }
  return m;
}
function reglementRecu(f) { return !!(f.reglement && f.reglement.recu); }

// ----- Protection des noms -----
// Version en ligne (GitHub Pages) : aucun nom complet n'est enregistré.
// NOM -> 3 premières lettres, prénom -> initiale (ex. « DUPONT Marie » -> « DUP » « M. »).
// Sur le PC (Live Server, adresse 127.0.0.1 ou réseau local), les noms restent complets.
function enLigne() {
  const h = location.hostname;
  return !(h === "" || h === "localhost" || h === "127.0.0.1" || h === "[::1]" ||
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h));
}
function nomCode(nom) { return String(nom || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase(); }
function prenomCode(prenom) { const t = String(prenom || "").trim(); return t ? t.charAt(0).toUpperCase() + "." : ""; }
// « Nom Prénom » d'une autre personne (représentant, contact) -> « NOM P. »
function personneCodee(texte) {
  const mots = String(texte || "").trim().split(/\s+/).filter(Boolean);
  if (!mots.length) { return ""; }
  return nomCode(mots[0]) + (mots[1] ? " " + prenomCode(mots[1]) : "");
}
function estCodeNom(nom, prenom) { return String(nom || "").length <= 3 && String(prenom || "").length <= 2; }
// Code les noms d'une fiche ou d'un dossier (seulement en ligne) ; renvoie l'objet
function coderNoms(x) {
  if (!enLigne() || !x) { return x; }
  if (!estCodeNom(x.nom, x.prenom)) { x.nom = nomCode(x.nom); x.prenom = prenomCode(x.prenom); }
  ["contacts", "representant"].forEach(function (k) { if (x[k] && x[k].length > 6) { x[k] = personneCodee(x[k]); } });
  if (x.contact2 && x.contact2.nom && x.contact2.nom.length > 6) { x.contact2.nom = personneCodee(x.contact2.nom); }
  return x;
}

// ----- Lire et enregistrer les fiches (dans le navigateur de l'appareil) -----
function lireFiches() {
  try {
    const liste = JSON.parse(localStorage.getItem("fiches")) || [];
    // les anciennes fiches n'avaient pas d'identifiant : on leur en donne un
    let modifie = false;
    liste.forEach(function (f, i) {
      if (!f.id) { f.id = Date.now() + i; modifie = true; }
      // RGPD (minimisation) : le poids n'est plus collecté ; on efface celui des anciennes fiches
      if ("poids" in f) { delete f.poids; modifie = true; }
    });
    if (modifie) { localStorage.setItem("fiches", JSON.stringify(liste)); }
    return liste;
  } catch (erreur) {
    return [];
  }
}

function enregistrerFiches(liste) {
  liste.forEach(coderNoms);           // en ligne : jamais de nom complet enregistré
  try {
    localStorage.setItem("fiches", JSON.stringify(liste));
    return true;
  } catch (erreur) {
    alert("Impossible d'enregistrer : le stockage de l'appareil est plein ou bloqué.");
    return false;
  }
}

// ----- Calculs -----
// "2015-04-12" -> [2015, 4, 12]
function decouperDate(dateNaissance) {
  return dateNaissance.split("-").map(Number);
}

function calculerCategorie(dateNaissance) {
  if (!dateNaissance) { return "—"; }
  const annee = decouperDate(dateNaissance)[0];
  for (const c of categories) {
    if (annee >= c.de && annee <= c.a) { return c.nom; }
  }
  return "Hors grille";
}

function calculerAge(dateNaissance) {
  if (!dateNaissance) { return null; }
  const [annee, mois, jour] = decouperDate(dateNaissance);
  const aujourdhui = new Date();
  let age = aujourdhui.getFullYear() - annee;
  const avantAnniversaire =
    aujourdhui.getMonth() + 1 < mois ||
    (aujourdhui.getMonth() + 1 === mois && aujourdhui.getDate() < jour);
  if (avantAnniversaire) { age = age - 1; }
  return age;
}

function trouverCeinture(nom) {
  for (const c of ceintures) {
    if (c.nom === nom) { return c; }
  }
  return ceintures[0];
}

// Colore un élément avec la couleur (ou les deux couleurs) d'une ceinture
function colorer(element, nomCeinture) {
  const ceinture = trouverCeinture(nomCeinture);
  if (ceinture.liseret) {            // ceinture blanche avec une fine bande jaune au milieu
    element.style.background = "linear-gradient(90deg, #ffffff 40%, " + ceinture.couleurs[1] + " 40% 60%, #ffffff 60%)";
  } else if (ceinture.couleurs.length === 1) {
    element.style.background = ceinture.couleurs[0];
  } else {
    element.style.background =
      "linear-gradient(90deg, " + ceinture.couleurs[0] + " 50%, " + ceinture.couleurs[1] + " 50%)";
  }
}

// Dessin d'une ceinture de judo (nœud et deux pans) aux couleurs du grade.
// Bicolore : une couleur à gauche, l'autre à droite. Liseret : bande jaune au milieu.
let numeroCeinture = 0;
function svgCeinture(nomCeinture) {
  const c = trouverCeinture(nomCeinture), id = "grad-ceinture-" + (++numeroCeinture);
  const c1 = c.couleurs[0], c2 = c.couleurs[1] || c1;
  const degrade = c.liseret
    ? '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset=".36" stop-color="' + c1 + '"/><stop offset=".36" stop-color="' + c2 + '"/><stop offset=".64" stop-color="' + c2 + '"/><stop offset=".64" stop-color="' + c1 + '"/></linearGradient>'
    : '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="56" y2="0"><stop offset=".5" stop-color="' + c1 + '"/><stop offset=".5" stop-color="' + c2 + '"/></linearGradient>';
  const t = ' fill="url(#' + id + ')" stroke="#7d7d88" stroke-width="1" stroke-linejoin="round"';
  return '<svg class="dessin-ceinture" viewBox="0 0 56 27" role="img" aria-label="Ceinture ' + c.nom.toLowerCase() + '"><defs>' + degrade + '</defs>' +
    '<rect x="1" y="3" width="54" height="7" rx="2"' + t + '/>' +
    '<polygon points="24,10 19,25 25,25 28,11"' + t + '/>' +
    '<polygon points="28,11 31,25 37,25 32,10"' + t + '/>' +
    '<rect x="22" y="1" width="12" height="11" rx="2.5"' + t + '/></svg>';
}
// Place le dessin de ceinture dans un élément
function dessinerCeinture(element, nomCeinture) { element.innerHTML = svgCeinture(nomCeinture); element.style.background = "none"; }

// ----- Petits outils pour créer des éléments de page -----
function creer(balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) { element.className = classe; }
  if (texte !== undefined) { element.textContent = texte; }
  return element;
}

// "2019" -> "Au club depuis 2019 (7 ans)"
function texteAnciennete(anneeEntree) {
  const annee = Number(anneeEntree);
  if (!annee) { return ""; }
  const ans = new Date().getFullYear() - annee;
  if (ans < 0) { return ""; }
  const duree = ans === 0 ? "première année" : ans + (ans > 1 ? " ans" : " an");
  return "Au club depuis " + annee + " (" + duree + ")";
}

// ----- La fiche récapitulative d'un judoka -----
function creerCarte(fiche) {
  const carte = creer("article", "carte-judoka");

  const photo = creer("div", "carte-photo");
  if (fiche.photo) {
    const image = creer("img");
    image.src = fiche.photo;
    image.alt = "Photo de " + fiche.prenom;
    photo.appendChild(image);
  } else {
    photo.textContent = "🥋";
  }
  carte.appendChild(photo);

  const nomComplet = ((fiche.prenom || "") + " " + (fiche.nom || "")).trim();
  carte.appendChild(creer("h2", "carte-nom", nomComplet || "—"));

  if (fiche.validee) { carte.appendChild(creer("p", "badge-complete", "✅ Fiche judoka complète")); }
  if (!reglementRecu(fiche)) { carte.appendChild(creer("p", "alerte-fiche", "⚠ Règlement non reçu")); }

  const puces = creer("div", "puces");
  puces.appendChild(creer("span", "puce", "🏷️ " + calculerCategorie(fiche.naissance)));
  const age = calculerAge(fiche.naissance);
  if (age !== null) { puces.appendChild(creer("span", "puce", "🎂 " + age + " ans")); }
  carte.appendChild(puces);

  const ligneCeinture = creer("div", "ceinture-ligne");
  const visuel = creer("span", "ceinture-dessin");
  dessinerCeinture(visuel, fiche.ceinture);
  ligneCeinture.appendChild(visuel);
  ligneCeinture.appendChild(creer("span", "", "Ceinture " + (fiche.ceinture || "blanche").toLowerCase()));
  carte.appendChild(ligneCeinture);

  // progression : toutes les ceintures, de la blanche à la noire ; celle du judoka est entourée
  const rang = ceintures.findIndex(function (c) { return c.nom === (fiche.ceinture || "Blanche"); });
  const prog = creer("div", "progression-ceintures");
  ceintures.forEach(function (c, i) {
    const b = creer("i", i < rang ? "" : (i === rang ? "ici" : "futur"));
    b.style.setProperty("--a", c.liseret ? "linear-gradient(90deg,#fff 40%," + c.couleurs[1] + " 40% 60%,#fff 60%)"
      : (c.couleurs[1] ? "linear-gradient(90deg," + c.couleurs[0] + " 50%," + c.couleurs[1] + " 50%)" : c.couleurs[0]));
    b.title = c.nom; prog.appendChild(b);
  });
  carte.appendChild(prog);
  const suivante = ceintures[rang + 1];
  const leg = creer("div", "progression-legende");
  leg.appendChild(creer("span", "", "Blanche"));
  leg.appendChild(creer("span", "", suivante ? "Prochaine : " + suivante.nom.toLowerCase() : "Ceinture noire"));
  leg.appendChild(creer("span", "", "Noire"));
  carte.appendChild(leg);

  // licence et ancienneté dans le club
  const anciennete = texteAnciennete(fiche.entree);
  if (fiche.licence || anciennete) {
    const infos = creer("div", "carte-infos");
    if (fiche.licence) { infos.appendChild(creer("p", "", "🪪 Licence n° " + fiche.licence)); }
    if (anciennete) { infos.appendChild(creer("p", "", "🏠 " + anciennete)); }
    carte.appendChild(infos);
  }

  // grade : dan obtenu et UV validées pour le grade suivant
  const vise = gradeVise(fiche);
  if (fiche.ceinture === "Noire" || vise) {
    const bloc = creer("div", "carte-grade");
    if (fiche.ceinture === "Noire") {
      const d = Math.max(1, Number(fiche.dan) || 1);
      let t = "🥋 " + NOMS_DAN[d];
      if (fiche.danDate) {
        const ans = new Date().getFullYear() - Number(String(fiche.danDate).slice(0, 4));
        t += " depuis le " + dateEnFrancais(fiche.danDate) + (ans > 0 ? " (" + ans + (ans > 1 ? " ans" : " an") + " de grade)" : "");
      }
      bloc.appendChild(creer("p", "", t));
    }
    if (vise) {
      bloc.appendChild(creer("p", "petit", "Vers le " + NOMS_DAN[vise] + " : unités de valeur"));
      const uvs = creer("div", "puces");
      const acquises = fiche.uv || {};
      uvDuGrade(vise).forEach(function (u) {
        let t = (acquises[u] ? "✅ " : "⬜ ") + u + " " + UV_LIBELLES[u];
        if (u === "UV3" && !acquises[u] && fiche.pointsUV3) { t += " (" + fiche.pointsUV3 + "/100 pts)"; }
        uvs.appendChild(creer("span", "puce", t));
      });
      bloc.appendChild(uvs);
    }
    carte.appendChild(bloc);
  }

  if (fiche.contacts || fiche.email || fiche.telephone) {
    const contacts = creer("div", "carte-contacts");
    contacts.appendChild(creer("strong", "", "Responsable légal / contacts"));
    if (fiche.contacts) { contacts.appendChild(creer("p", "", fiche.contacts)); }
    if (fiche.telephone) { contacts.appendChild(creer("p", "", "📞 " + fiche.telephone)); }
    if (fiche.email) { contacts.appendChild(creer("p", "", "✉️ " + fiche.email)); }
    carte.appendChild(contacts);
  }

  // bilan sportif de la saison (si des résultats ont été saisis par l'administrateur)
  if (typeof bilanJudoka === "function" && fiche.id) {
    const b = bilanJudoka(fiche);
    if (b.combats > 0) {
      const ligne = creer("p", "carte-bilan", "🏅 Saison : " + b.total.v + " V · " + b.total.d + " D · " + b.total.n + " N");
      carte.appendChild(ligne);
    }
  }

  // prochaine échéance de compétition, en bas à droite de la fiche
  // (seulement si les scripts des compétitions sont chargés sur la page)
  if (typeof prochaineEcheance === "function") {
    const c = prochaineEcheance(fiche);
    if (c) {
      const bloc = creer("div", "carte-prochaine");
      bloc.appendChild(creer("small", "", "Prochaine échéance"));
      bloc.appendChild(creer("strong", "", (c.type === "interclub" ? "🤼 " : "🏆 ") + c.nom));
      const j = enJours(c.debut);
      bloc.appendChild(creer("span", "", dateCourte(c.debut) + (j > 0 ? " · dans " + j + (j > 1 ? " jours" : " jour") : " · en cours")));
      bloc.appendChild(creer("span", "statut " + (estInscrit(fiche, c) ? "ok" : "attente"),
        estInscrit(fiche, c) ? "✅ Inscription validée" : "⏳ Inscription non validée"));
      carte.appendChild(bloc);
    }
  }
  return carte;
}

// ----- Photo : recadrée en carré et réduite (pour ne pas saturer la mémoire) -----
function redimensionnerPhoto(fichier, taille) {
  return new Promise(function (resolu, echec) {
    const lecteur = new FileReader();
    lecteur.onerror = echec;
    lecteur.onload = function () {
      const image = new Image();
      image.onerror = echec;
      image.onload = function () {
        const cote = Math.min(image.width, image.height);
        const toile = document.createElement("canvas");
        toile.width = taille;
        toile.height = taille;
        toile.getContext("2d").drawImage(
          image,
          (image.width - cote) / 2, (image.height - cote) / 2, cote, cote,
          0, 0, taille, taille
        );
        resolu(toile.toDataURL("image/jpeg", 0.8));
      };
      image.src = lecteur.result;
    };
    lecteur.readAsDataURL(fichier);
  });
}
