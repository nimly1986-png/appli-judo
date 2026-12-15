// =====================================================================
//  VERROU DE L'APPLICATION : identifiant + code personnel
//  - 1re ouverture : on crée son accès sur ce téléphone.
//  - Ensuite : identifiant et code demandés à chaque ouverture de l'appli.
//  Le code n'est jamais enregistré : seulement une empreinte (SHA-256 salée).
//  LIMITE (à ne pas oublier) : c'est un verrou de l'APPAREIL, pas une vraie
//  sécurité. Le site reste public ; les vrais comptes viendront avec le serveur.
//  Ce script est chargé dans le <head> de chaque page, juste après theme.js.
// =====================================================================
(function () {
  "use strict";
  var CLE = "acces", SESSION = "accesOuvert";
  // Déconnexion (bouton de l'accueil) : window.seDeconnecter()
  window.seDeconnecter = function () { try { sessionStorage.removeItem(SESSION); } catch (e) {} location.href = "accueil.html"; };
  var LIBRES = ["confidentialite.html"];        // pages accessibles sans connexion (mentions légales)
  var page = location.pathname.split("/").pop() || "index.html";
  if (LIBRES.indexOf(page) !== -1) { return; }
  try { if (sessionStorage.getItem(SESSION) === "1") { return; } } catch (e) { return; }

  var html = document.documentElement;
  html.classList.add("verrouille");
  var style = document.createElement("style");
  style.textContent =
    "html.verrouille body > *:not(#verrou) { display: none !important; }" +
    "#verrou { position: fixed; inset: 0; z-index: 1000; overflow-y: auto; display: flex; align-items: center; justify-content: center; padding: 24px 18px;" +
    "  background: #f4efe6; color: #1c1c1c; font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }" +
    "#verrou .boite { width: 100%; max-width: 380px; text-align: center; }" +
    "#verrou img { width: 112px; height: 112px; margin: 0 auto 10px; display: block; }" +
    "#verrou h1 { font: 600 26px/1.15 Lora, Georgia, serif; margin: 0 0 4px; letter-spacing: .04em; }" +
    "#verrou .sous { color: #5b554c; font-size: 15px; margin: 0 0 18px; }" +
    "#verrou form { display: grid; gap: 10px; text-align: left; }" +
    "#verrou label { font-weight: 600; font-size: 14px; display: grid; gap: 4px; }" +
    "#verrou input { font: 400 17px Inter, system-ui, sans-serif; padding: 12px 14px; border-radius: 14px; border: 1.5px solid #ddd3c3; background: #fbf8f2; color: #1c1c1c; }" +
    "#verrou input:focus { outline: 2px solid #c8102e; outline-offset: 1px; }" +
    "#verrou button { font: 600 16.5px Inter, system-ui, sans-serif; padding: 14px; border-radius: 999px; border: 0; cursor: pointer; }" +
    "#verrou .principal { background: #1c1c1c; color: #fff; margin-top: 6px; }" +
    "#verrou .lien { background: none; color: #5b554c; text-decoration: underline; font-weight: 400; font-size: 14px; padding: 8px; }" +
    "#verrou .erreur { color: #c8102e; font-size: 14px; min-height: 20px; margin: 2px 0 0; }" +
    "#verrou .note { color: #5b554c; font-size: 12.5px; margin-top: 14px; text-align: center; }" +
    "#verrou .note a { color: #5b554c; }";
  (document.head || html).appendChild(style);

  function lire() { try { return JSON.parse(localStorage.getItem(CLE)); } catch (e) { return null; } }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function empreinte(sel, id, code) {
    var txt = sel + "|" + id.trim().toLowerCase() + "|" + code;
    if (!window.crypto || !crypto.subtle) { return Promise.reject(new Error("crypto")); }
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt)).then(hex);
  }
  function nouveauSel() { var a = new Uint8Array(16); crypto.getRandomValues(a); return hex(a.buffer); }
  function ouvrir() {
    try { sessionStorage.setItem(SESSION, "1"); } catch (e) {}
    var v = document.getElementById("verrou"); if (v) { v.remove(); }
    html.classList.remove("verrouille");
  }
  function el(tag, attrs, texte) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (texte) { e.textContent = texte; }
    return e;
  }
  function champ(libelle, attrs) { var l = el("label", {}, libelle); var i = el("input", attrs); l.appendChild(i); return { label: l, input: i }; }

  function construire() {
    var acces = lire();
    var zone = el("div", { id: "verrou", role: "dialog", "aria-modal": "true", "aria-labelledby": "verrou-titre" });
    var boite = el("div", { "class": "boite" });
    boite.appendChild(el("img", { src: "img/icones/icone-192.png", alt: "Logo du JCO Chandieu" }));
    boite.appendChild(el("h1", { id: "verrou-titre" }, "JCO Chandieu"));
    var sous = el("p", { "class": "sous" }, acces ? "Connectez-vous pour ouvrir l'application." : "Première ouverture : créez votre accès personnel.");
    boite.appendChild(sous);
    var form = el("form", { novalidate: "" });
    var ident = champ("Identifiant", { autocomplete: "username", autocapitalize: "none", spellcheck: "false", placeholder: acces ? "" : "Ex. : famille-dupont" });
    var code = champ("Code personnel (4 à 8 chiffres)", { type: "password", inputmode: "numeric", autocomplete: acces ? "current-password" : "new-password", pattern: "[0-9]*", maxlength: "8" });
    form.appendChild(ident.label); form.appendChild(code.label);
    var code2 = null;
    if (!acces) { code2 = champ("Confirmez le code", { type: "password", inputmode: "numeric", autocomplete: "new-password", pattern: "[0-9]*", maxlength: "8" }); form.appendChild(code2.label); }
    var erreur = el("p", { "class": "erreur", role: "alert" });
    form.appendChild(erreur);
    var bouton = el("button", { type: "submit", "class": "principal" }, acces ? "Se connecter" : "Créer mon accès");
    form.appendChild(bouton);
    boite.appendChild(form);

    var oubli = null;
    if (acces) {
      oubli = el("button", { type: "button", "class": "lien" }, "Code oublié ?");
      boite.appendChild(oubli);
      oubli.addEventListener("click", function () {
        if (!oubli.dataset.etape) {
          oubli.dataset.etape = "1";
          oubli.textContent = "Réinitialiser efface aussi les données de ce téléphone (fiches, agenda…). Toucher encore pour confirmer.";
          return;
        }
        try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
        location.reload();
      });
    }
    var note = el("p", { "class": "note" });
    note.appendChild(document.createTextNode("Ce code protège l'accès à l'application sur ce téléphone. "));
    var lien = el("a", { href: "confidentialite.html" }, "Confidentialité");
    note.appendChild(lien);
    boite.appendChild(note);
    zone.appendChild(boite);
    document.body.appendChild(zone);
    setTimeout(function () { ident.input.focus(); }, 50);

    var essais = 0, bloqueJusqua = 0;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      erreur.textContent = "";
      var id = ident.input.value.trim(), c = code.input.value;
      if (Date.now() < bloqueJusqua) { erreur.textContent = "Trop d'essais. Réessayez dans quelques secondes."; return; }
      if (id.length < 3) { erreur.textContent = "L'identifiant doit faire au moins 3 caractères."; return; }
      if (!/^[0-9]{4,8}$/.test(c)) { erreur.textContent = "Le code doit contenir 4 à 8 chiffres."; return; }
      if (!acces) {
        if (c !== code2.input.value) { erreur.textContent = "Les deux codes ne sont pas identiques."; return; }
        if (/^(\d)\1+$/.test(c) || "0123456789".indexOf(c) !== -1 || "9876543210".indexOf(c) !== -1) { erreur.textContent = "Choisissez un code moins facile à deviner (pas 1234 ni 0000)."; return; }
        var sel = nouveauSel();
        empreinte(sel, id, c).then(function (h) {
          localStorage.setItem(CLE, JSON.stringify({ id: id.toLowerCase(), sel: sel, empreinte: h, creeLe: new Date().toISOString().slice(0, 10) }));
          ouvrir();
        }).catch(function () { erreur.textContent = "Ce navigateur ne permet pas de créer l'accès. Ouvrez l'appli dans Chrome."; });
        return;
      }
      empreinte(acces.sel, id, c).then(function (h) {
        if (h === acces.empreinte && id.toLowerCase() === acces.id) { ouvrir(); return; }
        essais++;
        code.input.value = "";
        if (essais >= 5) { bloqueJusqua = Date.now() + 30000; essais = 0; erreur.textContent = "5 erreurs : attendez 30 secondes."; }
        else { erreur.textContent = "Identifiant ou code incorrect."; }
      }).catch(function () { erreur.textContent = "Ce navigateur ne permet pas la connexion. Ouvrez l'appli dans Chrome."; });
    });
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", construire); } else { construire(); }

})();
