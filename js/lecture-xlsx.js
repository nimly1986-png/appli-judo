// =====================================================================
//  LECTURE D'UN FICHIER EXCEL (.xlsx) DANS LE NAVIGATEUR
//  Un .xlsx est une archive ZIP de fichiers XML. On l'ouvre ici sans
//  bibliothèque extérieure et sans rien envoyer sur Internet.
//  lireXlsx(fichier) -> Promise de [[cellule, cellule, ...], ...] (1re feuille)
//  Les cellules sont : texte, nombre, booléen (true/false) ou null.
// =====================================================================
async function lireXlsx(fichier) {
  const octets = new Uint8Array(await fichier.arrayBuffer());
  const vue = new DataView(octets.buffer);
  const texte = new TextDecoder("utf-8");

  // 1. Répertoire central du ZIP : la liste des fichiers de l'archive
  let fin = octets.length - 22;
  while (fin >= 0 && vue.getUint32(fin, true) !== 0x06054b50) { fin--; }
  if (fin < 0) { throw new Error("Ce fichier n'est pas un classeur Excel (.xlsx)."); }
  const nombre = vue.getUint16(fin + 10, true);
  let p = vue.getUint32(fin + 16, true);
  const fichiers = {};
  for (let i = 0; i < nombre; i++) {
    const nl = vue.getUint16(p + 28, true), el = vue.getUint16(p + 30, true), cl = vue.getUint16(p + 32, true);
    fichiers[texte.decode(octets.subarray(p + 46, p + 46 + nl))] = {
      methode: vue.getUint16(p + 10, true), taille: vue.getUint32(p + 20, true), debut: vue.getUint32(p + 42, true)
    };
    p += 46 + nl + el + cl;
  }
  async function lire(nom) {
    const f = fichiers[nom];
    if (!f) { return null; }
    const d = f.debut + 30 + vue.getUint16(f.debut + 26, true) + vue.getUint16(f.debut + 28, true);
    const donnees = octets.subarray(d, d + f.taille);
    if (f.methode === 0) { return texte.decode(donnees); }
    const flux = new Blob([donnees]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(flux).text();
  }
  const xml = function (t) { return new DOMParser().parseFromString(t, "application/xml"); };
  const enfants = function (n, nom) { return Array.from(n.getElementsByTagName(nom)); };

  // 2. Textes partagés (Excel range chaque texte une seule fois)
  const partages = [];
  const ss = await lire("xl/sharedStrings.xml");
  if (ss) {
    enfants(xml(ss), "si").forEach(function (si) {
      partages.push(enfants(si, "t").map(function (t) { return t.textContent; }).join(""));
    });
  }

  // 3. Première feuille du classeur
  let chemin = "xl/worksheets/sheet1.xml";
  const wb = await lire("xl/workbook.xml"), rels = await lire("xl/_rels/workbook.xml.rels");
  if (wb && rels) {
    const feuille = enfants(xml(wb), "sheet")[0];
    const rid = feuille && (feuille.getAttribute("r:id") || feuille.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"));
    const lien = enfants(xml(rels), "Relationship").find(function (r) { return r.getAttribute("Id") === rid; });
    if (lien) { const cible = lien.getAttribute("Target"); chemin = cible.startsWith("/") ? cible.slice(1) : "xl/" + cible; }
  }
  const contenu = await lire(chemin);
  if (!contenu) { throw new Error("Feuille introuvable dans le classeur."); }

  // 4. Cellules -> tableau de lignes
  const colonne = function (ref) {
    let n = 0;
    for (const ch of ref.replace(/\d+/g, "")) { n = n * 26 + ch.charCodeAt(0) - 64; }
    return n - 1;
  };
  const lignes = [];
  enfants(xml(contenu), "row").forEach(function (row) {
    const r = Number(row.getAttribute("r")) - 1;
    const ligne = [];
    enfants(row, "c").forEach(function (c) {
      const type = c.getAttribute("t"), v = c.getElementsByTagName("v")[0];
      let val = v ? v.textContent : null;
      if (type === "s") { val = partages[Number(val)]; }
      else if (type === "b") { val = val === "1"; }
      else if (type === "inlineStr") { val = enfants(c, "t").map(function (t) { return t.textContent; }).join(""); }
      else if (type !== "str" && val !== null && val !== "" && !isNaN(val)) { val = Number(val); }
      ligne[colonne(c.getAttribute("r"))] = val;
    });
    lignes[r] = ligne;
  });
  return Array.from(lignes, function (l) { return l || []; });   // Array.from remplit aussi les lignes vides
}

// Nombre de jours Excel -> "AAAA-MM-JJ" ; accepte aussi "JJ/MM/AAAA"
function dateExcel(v) {
  if (v === null || v === undefined || v === "") { return ""; }
  if (typeof v === "number") {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000);
    return d.toISOString().slice(0, 10);
  }
  const m = String(v).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) { return m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0"); }
  if (/^\d{4}-\d{2}-\d{2}/.test(String(v))) { return String(v).slice(0, 10); }
  return "";
}
