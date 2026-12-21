"use strict";

/* Fichier généré par tools/sketch/build.js — ne pas modifier à la main.
   Les dessins sont des schémas de principe faits pour l'appli (dossier img/).
   Tori porte le hakama (hachuré), ses bras et ses mains sont grisés ;
   la flèche verte donne la direction du mouvement.
   Un seul côté est montré (uke attaque à droite) : tout se travaille à gauche comme à droite. */

/* identifiant du dessin -> ce qu'il montre */
const DRAWINGS = {
  "att-katate": "Katate-dori : tu es sorti de la ligne, un peu sur ta gauche, tourné vers son centre. Ton épaule, la saisie et son épaule font un triangle. Ta main est ouverte devant ton centre ; la sienne se pose sur l'extérieur de ton poignet, pouce par-dessus",
  "att-ryote": "Ryôte-dori : même départ que katate-dori, toi un peu sorti sur ta gauche. Uke saisit ta main avant, puis l'autre un court instant après : une main sur chaque poignet, paume dehors, pouce par-dessus",
  "att-morote": "Morote-dori (katate ryôte-dori) : même début que katate-dori, mais uke saisit un peu plus haut sur ton avant-bras. Il se décale de la ligne, à l'extérieur de ton bras : le triangle est formé, vous n'êtes pas de face. Son autre main prend alors ton poignet, juste en dessous de la première. Ses deux mains sont du même côté, à l'extérieur de ton bras",
  "att-shomen": "Shômen uchi : uke avance le pied droit et coupe de haut en bas, comme avec un sabre. Son bras monte devant lui, il ne part pas en arrière ; la main prolonge l'avant-bras, poignet droit, doigts serrés. Tes deux mains montent déjà, ouvertes",
  "att-yokomen": "Yokomen uchi : uke avance et coupe en diagonale vers ta tempe, comme avec un sabre. Son bras monte devant lui, il ne part pas en arrière ; la main prolonge l'avant-bras, poignet droit. Le tranchant de ta main avant monte à la rencontre de son avant-bras, l'autre main va vers son visage",
  "att-tsuki": "Chûdan tsuki : uke avance en fente et frappe du poing au ventre, poing fermé, l'autre poing à la hanche",
  "att-katate-suwari": "Katate-dori à genoux : sur les orteils, un genou et une main devant. Comme debout, tu es sorti de la ligne, un peu sur ta gauche ; ton épaule, la saisie et son épaule font un triangle",
  "att-shomen-suwari": "Shômen uchi à genoux : uke avance un genou et coupe de haut en bas, comme avec un sabre : bras devant lui, poignet droit, doigts serrés. Tu entres du même côté, mains ouvertes levées",
  "att-katate-hanmi": "Katate-dori, toi à genoux et uke debout : tu es sorti de la ligne, un peu sur ta gauche, ta main ouverte devant ton centre ; il se penche et la saisit par l'extérieur, pouce par-dessus",
  "att-ryote-hanmi": "Ryôte-dori, toi à genoux et uke debout : même départ que katate-dori, toi un peu sorti sur ta gauche. Il descend en fente, saisit ta main avant, puis l'autre un court instant après",
  "att-ryote-zagi": "Ryôte-dori en seiza : face à face, genoux proches. Les mains se rejoignent à mi-distance, à hauteur du plexus ; les tiennes ouvertes, pouces en haut, les siennes par-dessus, coudes un peu ouverts",
  "ikkyo": "Ikkyô : tu restes droit, uke est cassé à hauteur de tes hanches. Ta main droite sur son poignet, posée par-dessus, contre ta hanche ; ta main gauche sur son coude, paume dessus, qui le pousse vers sa tête",
  "ikkyo-suwari": "Ikkyô à genoux : même contrôle. Ta main droite sur son poignet, posée par-dessus ; ta main gauche sur son coude ; tu avances sur les genoux",
  "nikyo": "Nikyô (ura) : sa main plaquée dans le creux de ton épaule du même côté, tenue par ta main droite, coude bas ; ta main gauche vient par-dessus sur son poignet et coupe vers son centre. Son bras fait un Z",
  "nikyo-suwari": "Nikyô à genoux : sa main plaquée dans le creux de ton épaule du même côté, tenue par ta main droite ; ta main gauche par-dessus sur son poignet ; tu coupes vers son centre",
  "sankyo": "Sankyô : même placement qu'ikkyô. Ta main droite tient sa main vrillée devant ta poitrine, ses doigts dépassent vers le haut ; son coude monte, ton bras gauche pèse dessus",
  "sankyo-suwari": "Sankyô à genoux : ta main droite tient sa main vrillée devant ta poitrine, ses doigts dépassent vers le haut ; son coude monte, ton bras gauche pèse dessus",
  "kote": "Kote-gaeshi : ta main gauche tient sa main droite, doigts à la base de son pouce, ton pouce sur le dos de sa main ; ta main droite se pose sur ses doigts et les rabat vers lui, puis vers l'extérieur",
  "kote-suwari": "Kote-gaeshi à genoux : ta main gauche tient sa main droite, ton pouce sur le dos de sa main ; ta main droite se pose sur ses doigts et les rabat vers lui, puis vers l'extérieur",
  "shiho": "Shihô-nage : après le pivot tu lui fais face. Tes deux mains tiennent son poignet l'une contre l'autre, comme une poignée de sabre ; sa main ramenée derrière son épaule, tu coupes",
  "shiho-hanmi": "Shihô-nage, toi à genoux : après le pivot sous son bras tu lui fais face. Tes deux mains sur son poignet, comme une poignée de sabre ; sa main ramenée derrière son épaule, tu coupes",
  "tenchi": "Tenchi-nage : tu entres tout près d'uke. Main « terre » : bras tendu le long de ta hanche, doigts écartés vers le sol ; main « ciel » : elle monte devant sa poitrine jusqu'au-dessus de son épaule, doigts vers le haut. Il tient toujours tes deux poignets",
  "irimi": "Irimi-nage : hanche contre hanche, tournés en sens opposés, sa tête devant ton épaule droite. Ta main gauche tient sa nuque : coude devant ta poitrine, avant-bras replié vers ton épaule droite. Ton bras droit monte contre son visage, en arc au-dessus de sa tête, puis coupe devant toi en avançant",
  "kaiten": "Kaiten-nage : ta main droite sur sa nuque, paume vers le bas ; ta main gauche tient son poignet, le monte à la verticale dans son dos, puis le pousse vers l'avant",
  "kaiten-hanmi": "Kaiten-nage, toi à genoux : ta main droite sur sa nuque, paume vers le bas ; ta main gauche monte son poignet à la verticale dans son dos, puis le pousse vers l'avant",
  "kokyunage": "Kokyû-nage : après le tenkan, côte à côte. Ta main saisie reste ouverte, doigts écartés : elle s'étend loin devant puis coupe vers le bas ; uke, qui tient toujours ton poignet, roule vers l'avant",
  "udekime": "Ude kime-nage : ta main droite tient son poignet droit, haut devant ton visage ; ton épaule gauche est sous son bras, ton bras gauche tendu sous son coude : son bras verrouillé repose dessus. Tu avances et tu étends les deux bras vers l'avant",
  "kokyuho": "Kokyû-hô : tes deux mains montent depuis le centre, doigts vers le haut, tranchants vers lui, jusqu'à ses épaules ; ses coudes se soulèvent, il bascule sur le côté",
  "ikkyo-osae": "Ikkyô, immobilisation : son bras à plat, paume vers le haut, un peu plus haut que l'épaule. Ton genou intérieur à son aisselle ; bras tendus, ta main gauche à plat juste au-dessus de son coude, la droite sur son poignet",
  "nikyo-osae": "Nikyô, immobilisation : son épaule entre tes genoux, son bras dressé contre ta poitrine. Son poignet est pris dans le creux de ton coude, ton autre main ramène son coude contre toi ; tu tournes le buste vers sa tête",
  "sankyo-osae": "Sankyô, immobilisation : son bras dressé, sa main tenue vrillée contre ta poitrine, ton autre main, en tranchant, sur son coude",
  "kote-osae": "Kote-gaeshi, immobilisation : uke retourné sur le ventre, son bras dressé à la verticale. Ta main droite pèse sur sa main pliée, paume vers le bas, l'autre tient son coude"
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
  "tachi.ryote.ikkyo": "Tu recules en descendant pour tirer uke vers l'avant, tu remontes en levant son bras du tranchant de la main, puis tu coupes et tu avances.",
  "tachi.ryote.nikyo": "Même entrée que sur ikkyô : reculer en descendant, remonter, couper en avançant ; nikyô se place ensuite.",
  "tachi.ryote.shiho": "Un pas devant uke en levant les bras comme un sabre, pivot sous son bras, coupe face à lui.",
  "tachi.ryote.tenchi": "Un pas en diagonale côté « terre », puis un grand pas derrière lui côté « ciel ».",
  "tachi.katate.sankyo": "Tu t'ouvres en posant ta main libre sur la sienne, tu recules pour étirer son bras, tu le lèves et tu passes dessous en pivotant : sankyô devant toi, puis tu coupes vers l'avant.",
  "tachi.katate.kote": "Irimi-tenkan, tu continues de tourner pour l'emmener, tu te replaces face à lui en reculant un pied, puis tu coupes en avançant.",
  "tachi.katate.kaitenSoto": "Tu entres avec un atemi au visage, tu lèves le bras saisi et tu pivotes dessous ; tu coupes vers le bas en reculant, main sur sa nuque, puis tu avances pour pousser son bras.",
  "tachi.katate.kokyuNage": "Irimi-tenkan, puis ton bras s'étend loin devant et tu coupes en descendant sur la jambe avant.",
  "tachi.morote.ikkyo": "Tu descends, irimi-tenkan en levant le bras comme un sabre ; uke est emmené autour de toi, tu coupes et tu prends ikkyô.",
  "tachi.morote.kote": "Irimi-tenkan en levant le bras, tu coupes, tu te replaces face à lui et tu prends sa main.",
  "tachi.morote.udeKime": "Tenkan en levant le bras pour l'emmener, puis tu entres devant lui, ton bras sous son coude, et tu avances du pied du même côté.",
  "tachi.morote.shiho": "Tu retournes ta main, tranchant levé, un pas devant uke, pivot sous son bras, coupe.",
  "tachi.shomen.nikyo": "Entrée d'ikkyô : le pied avant entre, grand pas en coupant son bras. En ura, tu pivotes derrière lui avant de placer la clé.",
  "tachi.shomen.sankyo": "Entrée d'ikkyô, contrôle à hauteur de hanche, puis tu prends sankyô et tu passes devant lui.",
  "tachi.shomen.irimiOU": "Omote : tu entres dans son dos et tu coupes tout de suite. Ura : même entrée, tenkan pour le faire tourner, puis un pas en avant.",
  "tachi.yokomen.sankyo": "Première forme : entrée directe sur la frappe, tu coupes comme pour ikkyô, puis tu prends sankyô.",
  "tachi.yokomen.irimi": "Tu t'ouvres en pivotant et tu rabats la frappe vers le bas, puis tu entres dans son dos, tenkan, et tu projettes.",
  "tachi.yokomen.tenchi": "Entrée directe sur la frappe : une main descend, l'autre monte, grand pas derrière lui.",
  "tachi.yokomen.kote": "Tu t'ouvres en pivotant et tu rabats la frappe vers le bas, tu prends sa main, puis tu coupes en avançant.",
  "tachi.tsuki.kote": "Tu sors de la ligne à l'extérieur du coup (irimi-tenkan), ta main sur son poignet ; tu recules pour l'étirer, puis tu coupes en avançant.",
  "suwari.katate.ikkyo": "À genoux, les pas se font en shikkô : tu sors de la ligne, puis tu avances vers son centre en coupant son bras.",
  "suwari.katate.nikyo": "Même entrée que sur ikkyô, en shikkô ; nikyô se place ensuite.",
  "suwari.shomen.nikyo": "Les mêmes pas, à genoux (shikkô) : le genou avant entre, grand pas en coupant son bras.",
  "suwari.shomen.sankyo": "Les mêmes pas, à genoux (shikkô) : le genou avant entre, grand pas en coupant son bras, puis sankyô.",
  "suwari.shomen.kote": "À genoux : tu sors de la ligne en pivotant (tenkan en shikkô), tu prends sa main, puis tu coupes en avançant un genou.",
  "hanmi.katate.shiho": "Les mêmes pas, à genoux : tu passes devant uke un genou levé, tu pivotes sous son bras, tu coupes.",
  "hanmi.katate.kaitenUS": "Uchi : tu avances à genoux sous son bras et tu pivotes. Soto : tu restes à l'extérieur. Ensuite, coupe vers le bas, main sur la nuque, bras poussé vers l'avant.",
  "hanmi.ryote.shiho": "Les mêmes pas, à genoux : tu passes devant uke un genou levé, tu pivotes sous son bras, tu coupes.",
  "zagi.ryote.kokyuHo": "Pas de déplacement : tu restes en seiza, puis tu suis uke en pivotant sur les genoux, orteils relevés."
};
