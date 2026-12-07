// =====================================================================
//  GARDE « PERSONNES IDENTIFIÉES » des pages administrateur.
//  Premier passage sur cet appareil : on choisit un code (4 caractères ou plus), gardé sous forme d'empreinte
//  SHA-256 dans cet appareil. Ensuite, le code est demandé à chaque nouvelle ouverture de l'appli.
//  LIMITE À CONNAÎTRE : c'est un verrou d'appareil, pas une vraie sécurité. Les pages sont publiques et
//  les fiches des judokas ne sont que sur cet appareil. La vraie identification (compte par personne)
//  demandera un serveur / une base de données.
// =====================================================================
(function () {
  function ok() { try { return sessionStorage.getItem("adminOk") === "1"; } catch (e) { return false; } }
  if (ok()) { return; }
  var st = document.createElement("style");
  st.textContent = "body > *:not(#garde-admin):not(.bouton-theme){display:none !important}";
  document.head.appendChild(st);
  function sha(t) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode("jco-chandieu|" + t)).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    var existant = null; try { existant = localStorage.getItem("adminPin"); } catch (e) {}
    var d = document.createElement("div"); d.id = "garde-admin"; d.className = "garde-admin";
    d.innerHTML = '<img src="img/logo-filigrane.webp" alt="JCO Chandieu"><h1>Espace réservé</h1>' +
      '<p>' + (existant ? "Entrez votre code pour accéder à l'espace du club." : "Première ouverture sur cet appareil : choisissez un code d'accès (4 caractères minimum).") + '</p>' +
      '<input id="garde-code" type="password" autocomplete="off" inputmode="text" placeholder="Code">' +
      '<p id="garde-msg" class="garde-msg" role="alert"></p>' +
      '<button type="button" id="garde-ok" class="bouton">' + (existant ? "Entrer" : "Créer mon code") + '</button>' +
      '<a class="bouton secondaire" href="accueil.html">⬅ Retour à l\'accueil</a>';
    document.body.appendChild(d);
    var champ = d.querySelector("#garde-code"), msg = d.querySelector("#garde-msg");
    function valider() {
      var v = champ.value;
      if (v.length < 4) { msg.textContent = "Le code doit faire au moins 4 caractères."; return; }
      sha(v).then(function (h) {
        if (!existant) { try { localStorage.setItem("adminPin", h); } catch (e) {} }
        else if (h !== existant) { msg.textContent = "Code incorrect."; champ.value = ""; return; }
        try { sessionStorage.setItem("adminOk", "1"); } catch (e) {}
        location.reload();
      });
    }
    d.querySelector("#garde-ok").addEventListener("click", valider);
    champ.addEventListener("keydown", function (e) { if (e.key === "Enter") { valider(); } });
    champ.focus();
  });
})();
