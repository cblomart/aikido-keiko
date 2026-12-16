"use strict";

/* Fichier généré par tools/sketch/build.js — ne pas modifier à la main.
   Les dessins sont des schémas de principe faits pour l'appli (dossier img/).
   Tori porte le hakama (hachuré) ; la flèche verte donne la direction du mouvement.
   Un seul côté est montré : tout se travaille à gauche comme à droite. */

/* identifiant du dessin -> ce qu'il montre */
const DRAWINGS = {
  "att-katate": "Katate-dori : uke saisit le poignet qui lui fait face, d'une seule main",
  "att-ryote": "Ryôte-dori : uke saisit les deux poignets, une main sur chacun",
  "att-morote": "Morote-dori : uke, placé à l'extérieur, tient un seul avant-bras à deux mains",
  "att-shomen": "Shômen uchi : frappe verticale à la tête",
  "att-yokomen": "Yokomen uchi : frappe en diagonale à la tempe",
  "att-tsuki": "Chûdan tsuki : coup de poing au ventre",
  "att-katate-suwari": "Katate-dori à genoux",
  "att-shomen-suwari": "Shômen uchi à genoux",
  "att-katate-hanmi": "Katate-dori, tori à genoux et uke debout",
  "att-ryote-hanmi": "Ryôte-dori, tori à genoux et uke debout : une main sur chaque poignet",
  "att-ryote-zagi": "Ryôte-dori, tous deux en seiza : une main sur chaque poignet",
  "ikkyo": "Ikkyô : contrôle du coude et du poignet, coude poussé vers la tête d'uke",
  "ikkyo-suwari": "Ikkyô à genoux : contrôle du coude et du poignet, coude poussé vers la tête d'uke",
  "nikyo": "Nikyô : la main d'uke plaquée à l'épaule, on coupe vers son centre",
  "nikyo-suwari": "Nikyô à genoux : la main d'uke plaquée à l'épaule, on coupe vers son centre",
  "sankyo": "Sankyô : la main d'uke tenue devant toi et vrillée, c'est son coude qui monte",
  "sankyo-suwari": "Sankyô à genoux : la main d'uke tenue devant toi et vrillée, c'est son coude qui monte",
  "kote": "Kote-gaeshi : le poignet d'uke replié puis rabattu vers l'extérieur, tenu près de ton centre",
  "kote-suwari": "Kote-gaeshi à genoux : le poignet d'uke replié puis rabattu vers l'extérieur, tenu près de ton centre",
  "shiho": "Shihô-nage, vu de derrière uke : sa main ramenée à son épaule, on coupe droit vers le bas",
  "shiho-hanmi": "Shihô-nage, tori à genoux, vu de derrière uke : sa main ramenée à son épaule, on coupe droit vers le bas",
  "tenchi": "Tenchi-nage : une main vers la terre, une vers le ciel",
  "irimi": "Irimi-nage : entré dans le dos d'uke, sa tête contre ton épaule, le bras passe devant son visage et coupe",
  "kaiten": "Kaiten-nage : une main sur la nuque d'uke, l'autre pousse son bras vers l'avant, par-dessus le dos",
  "kaiten-hanmi": "Kaiten-nage, tori à genoux : une main sur la nuque d'uke, l'autre pousse son bras vers l'avant, par-dessus le dos",
  "kokyunage": "Kokyû-nage : entrer à côté d'uke, le bras monte devant lui puis coupe vers l'arrière",
  "udekime": "Ude kime-nage : ton bras sous le coude d'uke, on entre avec tout le corps",
  "kokyuho": "Kokyû-hô : les mains montent depuis le centre, uke bascule sur le côté",
  "ikkyo-osae": "Ikkyô, immobilisation : bras d'uke à plat, un peu plus haut que l'épaule",
  "nikyo-osae": "Nikyô, immobilisation : bras d'uke vertical contre ta poitrine, rotation vers sa tête",
  "sankyo-osae": "Sankyô, immobilisation : bras d'uke vertical, sa main tenue contre toi",
  "kote-osae": "Kote-gaeshi, immobilisation : uke retourné sur le ventre, bras vertical, poignet plié"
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
