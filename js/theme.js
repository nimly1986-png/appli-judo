// Thème : « Tatami zen » (clair) par défaut, « nuit » marine et or au choix (bouton lune).
// Le choix est gardé sur l'appareil.
(function () {
  var racine = document.documentElement;
  function lire() { try { return localStorage.getItem("theme"); } catch (e) { return null; } }
  function ecrire(v) { try { localStorage.setItem("theme", v); } catch (e) {} }
  function appliquer(t) {
    racine.setAttribute("data-theme", t === "dark" ? "dark" : "zen");
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) { m.setAttribute("content", t === "dark" ? "#070a16" : "#f4efe6"); }
  }
  appliquer(lire() || "zen");    // Tatami zen par défaut
  var SOLEIL = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var LUNE = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>';
  // Ciel étoilé fixe (mode sombre)
  document.addEventListener("DOMContentLoaded", function () {
    var c = document.createElement("canvas"); c.id = "ciel"; c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var g = c.getContext("2d");
    function dessiner() {
      var W = c.width = innerWidth, H = c.height = innerHeight;
      if (racine.getAttribute("data-theme") !== "dark") { return; }
      for (var i = 0; i < 90; i++) {
        g.fillStyle = "rgba(255,255,255," + (Math.random() * 0.6 + 0.2) + ")";
        g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 0.9 + 0.2, 0, 6.3); g.fill();
      }
    }
    dessiner(); addEventListener("resize", dessiner);
    new MutationObserver(dessiner).observe(racine, { attributes: true, attributeFilter: ["data-theme"] });
    var b = document.createElement("button");
    b.type = "button";
    b.className = "bouton-theme";
    function maj() {
      var sombre = racine.getAttribute("data-theme") === "dark";
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (sombre ? SOLEIL : LUNE) + "</svg>";
      b.setAttribute("aria-label", sombre ? "Passer en mode clair" : "Passer en mode sombre");
      b.title = b.getAttribute("aria-label");
    }
    b.addEventListener("click", function () {
      var suivant = racine.getAttribute("data-theme") === "dark" ? "zen" : "dark";
      appliquer(suivant); ecrire(suivant); maj();
    });
    maj();
    document.body.appendChild(b);
    rubanCeinture();
  });

  // Ruban de ceinture (fil rouge) : couleur de la ceinture du judoka choisi sur cet appareil.
  // Rien n'est affiché tant qu'aucune fiche n'existe sur l'appareil.
  var COULEURS = {
    "Blanche": ["#ffffff"], "Blanche liseret jaune": ["#ffffff", "#f1c40f", 1], "Blanche-jaune": ["#ffffff", "#f1c40f"],
    "Jaune": ["#f1c40f"], "Jaune-orange": ["#f1c40f", "#e67e22"], "Orange": ["#e67e22"], "Orange-verte": ["#e67e22", "#27ae60"],
    "Verte": ["#27ae60"], "Verte-bleue": ["#27ae60", "#2980b9"], "Bleue": ["#2980b9"], "Marron": ["#7b4a2a"], "Noire": ["#111111"]
  };
  function rubanCeinture() {
    var fiches = [];
    try { fiches = JSON.parse(localStorage.getItem("fiches")) || []; } catch (e) { return; }
    if (!fiches.length) { return; }
    var id = Number(localStorage.getItem("judokaChoisi"));
    var f = fiches.filter(function (x) { return x.id === id; })[0] || (fiches.length === 1 ? fiches[0] : null);
    if (!f) { return; }
    var nom = f.ceinture || "Blanche", c = COULEURS[nom] || COULEURS.Blanche;
    var fond = c[2] ? "linear-gradient(180deg," + c[0] + " 36%," + c[1] + " 36% 64%," + c[0] + " 64%)"
      : (c[1] ? "linear-gradient(90deg," + c[0] + " 50%," + c[1] + " 50%)" : c[0]);
    var r = document.createElement("div");
    r.className = "ruban-ceinture"; r.setAttribute("aria-hidden", "true");
    r.style.setProperty("--ruban", fond);
    var t = document.createElement("span");
    t.textContent = nom === "Noire" && f.dan ? f.dan + (f.dan === 1 ? "er" : "e") + " dan" : nom.replace("Blanche liseret jaune", "Liseret jaune");
    if (nom === "Noire") { t.style.background = "rgba(255,255,255,.85)"; }
    r.appendChild(t);
    document.body.appendChild(r);
    racine.classList.add("avec-ruban");   // le bouton lune se décale pour laisser la place au ruban
  }
})();

// Appli installable et utilisable hors ligne : enregistrement du service worker (sw.js, à la racine).
// Ne fonctionne qu'en https (GitHub Pages) ou sur le PC (Live Server, 127.0.0.1).
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost")) {
  window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
}
