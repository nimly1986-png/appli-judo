// =====================================================================
//  ACCUEIL : fiche récapitulative du judoka, affichée en premier.
//  Nom, catégorie, ceinture et progression, prochaines compétitions,
//  derniers résultats. Les données viennent de cet appareil (fiches saisies
//  par le club) et du calendrier des compétitions.
// =====================================================================
(function () {
  "use strict";
  const zone = document.getElementById("recap");
  if (!zone) { return; }
  const fiches = lireFiches();

  function judokaCourant() {
    if (!fiches.length) { return null; }
    const id = Number(localStorage.getItem("judokaChoisi"));
    return fiches.find(function (f) { return f.id === id; }) || fiches[0];
  }
  function fondCeinture(c) {
    if (c.liseret) { return "linear-gradient(90deg,#fff 40%," + c.couleurs[1] + " 40% 60%,#fff 60%)"; }
    return c.couleurs[1] ? "linear-gradient(90deg," + c.couleurs[0] + " 50%," + c.couleurs[1] + " 50%)" : c.couleurs[0];
  }
  function lien(href, texte, classe) { const a = creer("a", classe || "", texte); a.href = href; return a; }
  function pastilleDate(iso) {
    const d = creer("span", "recap-date");
    const p = String(iso).split("-");
    const mois = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."][Number(p[1]) - 1];
    d.appendChild(creer("b", "", String(Number(p[2]))));
    d.appendChild(creer("span", "", mois));
    return d;
  }
  function dans(iso) {
    const j = enJours(iso);
    return j === 0 ? "aujourd'hui" : (j === 1 ? "demain" : "dans " + j + " jours");
  }

  function vide() {
    zone.innerHTML = "";
    const carte = creer("div", "recap-carte recap-vide");
    carte.appendChild(creer("p", "recap-titre", "Bienvenue au JCO Chandieu !"));
    carte.appendChild(creer("p", "", "La fiche de votre judoka apparaîtra ici dès que le club aura validé son inscription : ceinture, prochaines compétitions et résultats."));
    const actions = creer("div", "recap-actions");
    actions.appendChild(lien("competitions.html", "Voir les compétitions", "bouton"));
    carte.appendChild(actions);
    zone.appendChild(carte);
  }

  function afficher() {
    const f = judokaCourant();
    if (!f) { vide(); return; }
    zone.innerHTML = "";

    // choix du judoka quand la famille en a plusieurs
    if (fiches.length > 1 && fiches.length <= 6) {
      const choix = creer("div", "recap-choix");
      fiches.forEach(function (x) {
        const b = creer("button", "chip" + (x.id === f.id ? " actif" : ""), x.prenom || "Judoka");
        b.type = "button";
        b.setAttribute("aria-pressed", x.id === f.id ? "true" : "false");
        b.addEventListener("click", function () { localStorage.setItem("judokaChoisi", x.id); afficher(); });
        choix.appendChild(b);
      });
      zone.appendChild(choix);
    }

    const c = trouverCeinture(f.ceinture || "Blanche");
    const carte = creer("article", "recap-carte");
    carte.style.setProperty("--ruban", fondCeinture(c));

    // identité
    const tete = creer("div", "recap-tete");
    const avatar = creer("div", "recap-avatar");
    if (f.photo) { const img = creer("img"); img.src = f.photo; img.alt = ""; avatar.appendChild(img); }
    else { avatar.textContent = ((f.prenom || "?").charAt(0) + (f.nom || "").charAt(0)).toUpperCase(); }
    tete.appendChild(avatar);
    const ident = creer("div");
    ident.appendChild(creer("h2", "recap-nom", ((f.prenom || "") + " " + (f.nom || "")).trim()));
    const infos = [];
    if (f.naissance) { infos.push(calculerCategorie(f.naissance)); infos.push(calculerAge(f.naissance) + " ans"); }
    if (f.cours) { infos.push(f.cours); }
    ident.appendChild(creer("p", "recap-infos", infos.join(" · ")));
    tete.appendChild(ident);
    carte.appendChild(tete);

    // ceinture et progression
    const bloc = creer("div", "recap-ceinture");
    const dessin = creer("span", "recap-ceinture-dessin");
    dessin.innerHTML = svgCeinture(c.nom);
    bloc.appendChild(dessin);
    const txt = creer("div");
    const nomC = c.nom === "Noire" && f.dan ? "Ceinture noire " + f.dan + (f.dan === 1 ? "er" : "e") + " dan" : "Ceinture " + c.nom.toLowerCase();
    txt.appendChild(creer("strong", "", nomC));
    const rang = ceintures.findIndex(function (x) { return x.nom === c.nom; });
    const suivante = ceintures[rang + 1];
    txt.appendChild(creer("small", "", suivante ? "Prochaine étape : " + suivante.nom.toLowerCase() : "Bravo, la ceinture noire !"));
    bloc.appendChild(txt);
    carte.appendChild(bloc);
    const prog = creer("div", "progression-ceintures");
    ceintures.forEach(function (x, i) {
      const b = creer("i", i < rang ? "" : (i === rang ? "ici" : "futur"));
      b.style.setProperty("--a", fondCeinture(x)); b.title = x.nom; prog.appendChild(b);
    });
    carte.appendChild(prog);

    // prochaines compétitions
    const prochaines = f.naissance ? toutesLesCompetitions().filter(function (x) { return concerne(x, f) && !estPassee(x); }).slice(0, 3) : [];
    const s1 = creer("section", "recap-section");
    s1.appendChild(creer("h3", "", "Prochaines compétitions"));
    if (!prochaines.length) { s1.appendChild(creer("p", "recap-rien", "Aucune compétition prévue pour sa catégorie pour le moment.")); }
    prochaines.forEach(function (x) {
      const l = creer("a", "recap-ligne"); l.href = "agenda.html";
      l.appendChild(pastilleDate(x.debut));
      const t = creer("span", "recap-ligne-texte");
      t.appendChild(creer("strong", "", x.nom));
      t.appendChild(creer("small", "", (x.lieu || "Lieu à confirmer") + (x.aConfirmer ? " · à confirmer" : "")));
      l.appendChild(t);
      l.appendChild(creer("span", "recap-quand", dans(x.debut)));
      s1.appendChild(l);
    });
    carte.appendChild(s1);

    // derniers résultats
    const bilan = bilanJudoka(f);
    const derniers = bilan.lignes.slice().sort(function (a, b) { return a.c.debut < b.c.debut ? 1 : -1; }).slice(0, 2);
    const s2 = creer("section", "recap-section");
    s2.appendChild(creer("h3", "", "Derniers résultats"));
    if (!derniers.length) { s2.appendChild(creer("p", "recap-rien", "Pas encore de résultat cette saison.")); }
    derniers.forEach(function (l) {
      const ligne = creer("div", "recap-ligne");
      ligne.appendChild(pastilleDate(l.c.debut));
      const t = creer("span", "recap-ligne-texte");
      t.appendChild(creer("strong", "", l.c.nom));
      const comb = [];
      if (Number(l.r.v)) { comb.push(l.r.v + " victoire" + (l.r.v > 1 ? "s" : "")); }
      if (Number(l.r.d)) { comb.push(l.r.d + " défaite" + (l.r.d > 1 ? "s" : "")); }
      t.appendChild(creer("small", "", comb.join(", ") || "Participation"));
      ligne.appendChild(t);
      ligne.appendChild(creer("span", "recap-quand recap-place", texteClassement(l.r.classement)));
      s2.appendChild(ligne);
    });
    if (bilan.combats) { s2.appendChild(creer("p", "recap-rien", "Saison : " + bilan.total.v + " victoire(s) sur " + bilan.combats + " combat(s).")); }
    carte.appendChild(s2);

    const actions = creer("div", "recap-actions");
    actions.appendChild(lien("fiche-judoka.html", "Ma fiche", "bouton"));
    actions.appendChild(lien("agenda.html", "Mon agenda", "bouton secondaire"));
    carte.appendChild(actions);
    zone.appendChild(carte);
  }
  afficher();
})();
