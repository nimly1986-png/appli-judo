# Organisation des fichiers (7 décembre 2026)

| Dossier | Contenu |
|---|---|
| *(racine)* | Les pages de l'application (`.html`). `index.html` est la page d'entrée. `competitions.ics` : calendrier à importer dans un agenda. |
| `css/` | `style.css` : tout le style (marine et or). |
| `js/` | Le code qui fait fonctionner les pages (un fichier par page, plus les fichiers communs : `theme.js`, `judo-commun.js`, `categorie.js`…). |
| `donnees/` | Les informations du club à mettre à jour chaque saison : compétitions, cours et tarifs, équipement, infos, réseaux sociaux, techniques, lexique. |
| `img/` | Logo du club et images. |
| *(racine)* `sw.js`, `manifest.webmanifest` | Appli installable et hors ligne (copie des pages sur le téléphone). |
| `polices/` | Polices du thème Tatami zen (Lora, Inter, kanji), licence libre SIL OFL. |
| `_archive/` | Anciens fichiers qui ne servent plus (gardés au cas où). |

Les pages `admin-*.html` forment l'espace du bureau (protégé par un code sur l'appareil : ce n'est **pas** une vraie sécurité).

**Règles** : aucune donnée personnelle dans ce dossier (voir `.gitignore`) ; aucune information médicale ; toute modification de l'application est d'abord validée par Fabien.
