"use strict";

/* Fichier généré par tools/sketch/build.js — ne pas modifier à la main.
   Les dessins sont des schémas de principe faits pour l'appli (dossier img/).
   Tori porte le hakama (hachuré) ; la flèche verte donne la direction du mouvement.
   Un seul côté est montré : tout se travaille à gauche comme à droite. */

/* identifiant du dessin -> ce qu'il montre */
const DRAWINGS = {
  "att-katate": "Katate-dori : chacun en garde, un pied et une main devant ; uke saisit le poignet qui lui fait face",
  "att-ryote": "Ryôte-dori : uke entre en fente et saisit les deux poignets, une main sur chacun",
  "att-morote": "Morote-dori (katate ryôte-dori) : uke tient un seul avant-bras à deux mains, devant son centre",
  "att-shomen": "Shômen uchi : uke avance le pied droit et frappe de haut en bas ; même pied devant, tu lèves déjà les mains",
  "att-yokomen": "Yokomen uchi : uke avance et frappe en diagonale à la tempe ; ta main avant monte à sa rencontre",
  "att-tsuki": "Chûdan tsuki : uke avance en fente et frappe du poing au ventre, l'autre poing à la hanche",
  "att-katate-suwari": "Katate-dori à genoux : sur les orteils, un genou et une main devant, on n'est pas de face",
  "att-shomen-suwari": "Shômen uchi à genoux : uke avance un genou et frappe ; tu entres du même côté, mains levées",
  "att-katate-hanmi": "Katate-dori, toi à genoux et uke debout : la main offerte monte vers lui, un genou devant",
  "att-ryote-hanmi": "Ryôte-dori, toi à genoux et uke debout : il descend en fente pour saisir les deux poignets, tes mains devant toi",
  "att-ryote-zagi": "Ryôte-dori en seiza : face à face, genoux proches, tes mains sur tes cuisses",
  "ikkyo": "Ikkyô : tu restes droit, uke est cassé à hauteur de tes hanches ; son poignet à ta hanche, son coude poussé vers sa tête",
  "ikkyo-suwari": "Ikkyô à genoux : même contrôle, tu avances sur les genoux, son coude poussé vers sa tête",
  "nikyo": "Nikyô (ura) : sa main plaquée à ton épaule avant, son bras en Z ; coudes bas, tu coupes vers son centre",
  "nikyo-suwari": "Nikyô à genoux : sa main plaquée à ton épaule avant, son bras en Z ; tu coupes vers son centre",
  "sankyo": "Sankyô : même placement qu'ikkyô, mais sa main vrillée, doigts vers le haut, est tenue devant ta poitrine ; son coude monte, ton autre bras pèse dessus",
  "sankyo-suwari": "Sankyô à genoux : sa main vrillée tenue devant ta poitrine, son coude monte, ton autre bras pèse dessus",
  "kote": "Kote-gaeshi : sa main repliée vers lui, tenue à deux mains devant ton centre, puis rabattue vers l'extérieur",
  "kote-suwari": "Kote-gaeshi à genoux : sa main repliée vers lui, tenue à deux mains devant ton centre, puis rabattue vers l'extérieur",
  "shiho": "Shihô-nage : après le pivot tu lui fais face ; sa main ramenée derrière son épaule, tu coupes comme avec un sabre",
  "shiho-hanmi": "Shihô-nage, toi à genoux : après le pivot sous son bras tu lui fais face, sa main ramenée derrière son épaule, tu coupes",
  "tenchi": "Tenchi-nage : tu entres tout près d'uke ; une main descend vers la terre, l'autre monte devant son épaule vers le ciel",
  "irimi": "Irimi-nage : entré dans son dos, sa tête contre ton épaule ; ton bras passe devant son visage et coupe",
  "kaiten": "Kaiten-nage : sa nuque tenue vers le bas, son bras monté à la verticale dans son dos, puis poussé vers l'avant",
  "kaiten-hanmi": "Kaiten-nage, toi à genoux : sa nuque tenue vers le bas, son bras monté à la verticale dans son dos, puis poussé vers l'avant",
  "kokyunage": "Kokyû-nage : après le tenkan, côte à côte ; le bras saisi s'étend devant toi puis coupe, uke roule vers l'avant",
  "udekime": "Ude kime-nage : son poignet tenu devant toi, ton autre bras tendu sous son coude ; tu avances, son bras reste verrouillé",
  "kokyuho": "Kokyû-hô : tes deux mains montent depuis le centre vers ses épaules, uke bascule sur le côté",
  "ikkyo-osae": "Ikkyô, immobilisation : genou intérieur à son aisselle, son bras à plat un peu plus haut que l'épaule, tes bras tendus",
  "nikyo-osae": "Nikyô, immobilisation : son bras dressé, serré contre ta poitrine ; tu tournes le buste vers sa tête",
  "sankyo-osae": "Sankyô, immobilisation : son bras dressé, sa main tenue vrillée contre toi, ton autre main à son coude",
  "kote-osae": "Kote-gaeshi, immobilisation : uke retourné sur le ventre, son bras dressé, poignet plié, ton autre main à son coude"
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
