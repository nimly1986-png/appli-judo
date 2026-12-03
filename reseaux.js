// Affiche les boutons « réseaux sociaux » dans <div id="reseaux"> (liens définis dans reseaux-data.js).
(function () {
  const zone = document.getElementById("reseaux");
  if (!zone || typeof RESEAUX === "undefined") { return; }
  const ICONES = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5A.5.5 0 0 1 14 8z"/>',
    whatsapp: '<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.3-2.300l.8-1-1-2z"/>',
    site: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
  };
  const NOMS = { instagram: "Instagram", facebook: "Facebook", whatsapp: "WhatsApp", site: "Site du club" };
  let n = 0;
  Object.keys(NOMS).forEach(function (k) {
    if (!RESEAUX[k]) { return; }
    const a = document.createElement("a");
    a.className = "reseau reseau-" + k; a.href = RESEAUX[k]; a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", NOMS[k]);
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONES[k] + '</svg><span>' + NOMS[k] + '</span>';
    zone.appendChild(a); n++;
  });
  zone.hidden = n === 0;
})();
