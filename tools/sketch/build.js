"use strict";

/* Génère les dessins dans ../../img : node build.js */

const fs = require("fs");
const path = require("path");
const { renderScene, warnings } = require("./rig.js");
const { scenes } = require("./scenes.js");
const { collisions } = require("./collide.js");
const { solveAll } = require("./rig.js");
const moves = require("./deplacements.js");

const out = path.join(__dirname, "..", "..", "img");
fs.mkdirSync(out, { recursive: true });
let total = 0;
const index = {};
for (const s of scenes) {
  const { svg } = renderScene({ id: s.id, ...s.build() });
  fs.writeFileSync(path.join(out, s.id + ".svg"), svg);
  total += svg.length;
  index[s.id] = s.title;
}
/* contrôle physique : aucun membre ne doit traverser un corps */
for (const s of scenes) {
  const sc = { id: s.id, ...s.build() };
  for (const c of collisions(sc, solveAll(sc))) warnings.push(s.id + " — " + c.text);
}
const jsMap = (o) => Object.entries(o).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n");
const lines = Object.entries(index).map(([id, title]) => `  ${JSON.stringify(id)}: ${JSON.stringify(title)}`).join(",\n");
const js = `"use strict";

/* Fichier généré par tools/sketch/build.js — ne pas modifier à la main.
   Les dessins sont des schémas de principe faits pour l'appli (dossier img/).
   Tori porte le hakama (hachuré), ses bras et ses mains sont grisés ; la loupe agrandit les mains ;
   la flèche verte donne la direction du mouvement.
   Un seul côté est montré (uke attaque à droite) : tout se travaille à gauche comme à droite. */

/* identifiant du dessin -> ce qu'il montre */
const DRAWINGS = {
${lines}
};

/* Trois emplacements par mouvement : l'attaque, la prise, puis la finale.
   La finale ne concerne que les techniques qui se terminent par une immobilisation. */
const PICS = {
  attack: {
    suwari: { katate: "att-katate-suwari", shomen: "att-shomen-suwari" },
    hanmi: { katate: "att-katate-hanmi", ryote: "att-ryote-hanmi" },
    tachi: { katate: "att-katate", ryote: "att-ryote", morote: "att-morote", shomen: "att-shomen", yokomen: "att-yokomen", tsuki: "att-tsuki" },
    zagi: { ryote: "att-ryote-zagi" }
  },
  prise: {
    suwari: { ikkyo: "ikkyo-suwari", nikyo: "nikyo-suwari", sankyo: "sankyo-suwari", kote: "kote-suwari" },
    hanmi: { shiho: "shiho-hanmi", kaiten: "kaiten-hanmi" },
    tachi: { ikkyo: "ikkyo", nikyo: "nikyo", sankyo: "sankyo", kote: "kote", shiho: "shiho", tenchi: "tenchi", irimi: "irimi", kaiten: "kaiten", kokyuNage: "kokyunage", udeKime: "udekime" },
    zagi: { kokyuHo: "kokyuho" }
  },
  finale: { ikkyo: "ikkyo-osae", nikyo: "nikyo-osae", sankyo: "sankyo-osae", kote: "kote-osae" },
  /* Variantes qui partagent les dessins d'une technique. */
  same: { irimiOU: "irimi", kaitenUS: "kaiten", kaitenSoto: "kaiten" }
};

/* Le déplacement de chaque mouvement (section.attaque.technique), en une phrase. */
const WALK = {
${jsMap(moves)}
};
`;
fs.writeFileSync(path.join(__dirname, "..", "..", "images.js"), js);
/* Tableau des références (images arrêtées qui ont servi à poser chaque dessin). */
const refs = JSON.parse(fs.readFileSync(path.join(__dirname, "references.json"), "utf8"));
const start = (t) => Math.floor(parseFloat(t.replace(",", ".")));
let md = `# Références des dessins

Chaque position a été posée, puis contrôlée, sur des images arrêtées de vidéos de Christian Tissier et,
quand le plan est plus lisible, de François Pichereau (même ligne). Les vidéos ne sont ni copiées ni
reproduites : elles ont seulement servi à vérifier les placements (garde, distance, hauteur des mains,
orientation des corps). Fichier généré par \`build.js\` à partir de \`references.json\`.

| Dessin | Ce qu'il montre | Référence (instant en secondes) |
| --- | --- | --- |
`;
for (const s of scenes) {
  const list = (refs[s.id] || []).map(([who, what, t, v]) => `${who}, « ${what} », ${t} s — [vidéo](https://www.youtube.com/watch?v=${v}&t=${start(t)}s)`);
  if (!list.length) warnings.push(s.id + " : pas de référence");
  md += `| \`${s.id}\` | ${s.title.split(" : ")[0]} | ${list.join("<br>")} |\n`;
}
fs.writeFileSync(path.join(__dirname, "references.md"), md);
console.log(scenes.length + " dessins, " + Math.round(total / 1024) + " Ko au total");
if (warnings.length) console.log([...new Set(warnings)].join("\n"));
