"use strict";

/* Fichier généré par tools/sketch/build.js — ne pas modifier à la main.
   Les dessins sont des schémas de principe faits pour l'appli (dossier img/).
   Tori porte le hakama (hachuré), ses bras et ses mains sont grisés ; la loupe agrandit les mains ;
   la flèche verte donne la direction du mouvement.
   Un seul côté est montré (uke attaque à droite) : tout se travaille à gauche comme à droite. */

/* identifiant du dessin -> ce qu'il montre */
const DRAWINGS = {
  "att-katate": "Katate-dori : garde opposée, un pied et une main devant. Ta main est ouverte, pouce en haut ; la sienne se pose sur l'extérieur de ton poignet, pouce par-dessus, doigts par-dessous",
  "att-ryote": "Ryôte-dori : uke entre en fente et saisit les deux poignets, une main sur chacun, de la même façon : paume dehors, pouce par-dessus",
  "att-morote": "Morote-dori (katate ryôte-dori) : ton bras tendu devant, un peu vers le bas. Ses deux mains côte à côte près du poignet, comme sur un manche de sabre : d'abord celle de katate-dori, l'autre juste derrière",
  "att-shomen": "Shômen uchi : uke avance le pied droit et frappe de haut en bas, du tranchant de la main, doigts serrés. Même pied devant ; tes deux mains montent déjà, ouvertes",
  "att-yokomen": "Yokomen uchi : uke avance et frappe en diagonale à la tempe, du tranchant de la main. Le tranchant de ta main avant monte à la rencontre de son avant-bras, l'autre main va vers son visage",
  "att-tsuki": "Chûdan tsuki : uke avance en fente et frappe du poing au ventre, poing fermé, l'autre poing à la hanche",
  "att-katate-suwari": "Katate-dori à genoux : sur les orteils, un genou et une main devant, on n'est pas de face. Même saisie que debout : sa paume sur l'extérieur de ton poignet, pouce par-dessus",
  "att-shomen-suwari": "Shômen uchi à genoux : uke avance un genou et frappe du tranchant de la main ; tu entres du même côté, mains ouvertes levées",
  "att-katate-hanmi": "Katate-dori, toi à genoux et uke debout : ta main offerte devant toi, ouverte, pouce en haut ; il se penche et la saisit par l'extérieur, pouce par-dessus",
  "att-ryote-hanmi": "Ryôte-dori, toi à genoux et uke debout : il descend en fente pour saisir les deux poignets, paume dehors, pouce par-dessus ; tes mains devant toi, ouvertes",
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
  "irimi": "Irimi-nage : entré dans son dos, hanche contre hanche. Ta main gauche à sa nuque amène sa tête contre ton épaule ; ton bras droit monte en arc, main ouverte, passe devant son visage et coupe",
  "kaiten": "Kaiten-nage : ta main droite sur sa nuque, paume vers le bas ; ta main gauche tient son poignet, le monte à la verticale dans son dos, puis le pousse vers l'avant",
  "kaiten-hanmi": "Kaiten-nage, toi à genoux : ta main droite sur sa nuque, paume vers le bas ; ta main gauche monte son poignet à la verticale dans son dos, puis le pousse vers l'avant",
  "kokyunage": "Kokyû-nage : après le tenkan, côte à côte. Ta main saisie reste ouverte, doigts écartés : elle s'étend loin devant puis coupe vers le bas ; uke, qui tient toujours ton poignet, roule vers l'avant",
  "udekime": "Ude kime-nage : ta main droite tient son poignet droit, haut devant ton visage ; ton bras gauche est tendu sous son coude, son bras verrouillé repose dessus ; tu avances et tu étends les deux bras vers l'avant",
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

/* Les pieds. STEPS : schéma des pas vu du dessus -> ce qu'il montre (pieds de tori grisés et numérotés,
   pieds d'uke en blanc, sa ligne d'attaque en pointillé).
   WALK : pour chaque mouvement (section.attaque.technique), le schéma s'il y en a un et le déplacement
   en une phrase. */
const STEPS = {
  "pas-irimi-tenkan": "Irimi-tenkan : 1. ton pied avant entre à l'extérieur du pied d'uke ; 2. tu pivotes sur ce pied et l'autre recule en cercle. Tu finis à côté de lui, tourné comme lui",
  "pas-shiho": "Shihô-nage (omote) : 1. ton pied arrière passe devant uke, bras levés ; 2. tu pivotes sur place, sous son bras ; 3. tu coupes en avançant le pied avant",
  "pas-ikkyo": "Entrée omote (ikkyô, nikyô, sankyô) : 1. ton pied avant entre quand les mains se rencontrent ; 2. grand pas du pied arrière vers son centre, en coupant son bras ; 3. encore un pas, puis à genoux",
  "pas-ryote-ikkyo": "Sur ryôte-dori : 1. tu recules le pied arrière et tu descends, uke est tiré vers l'avant ; 2 et 3. tu remontes, tu prends son bras et tu avances de deux pas en le coupant",
  "pas-tenchi": "Tenchi-nage : 1. ton pied avant part en diagonale, du côté de la main « terre » ; 2. ton pied arrière entre profondément derrière uke, du côté de la main « ciel »",
  "pas-irimi": "Irimi-nage : 1. ton pied arrière entre dans le dos d'uke, à l'extérieur de son bras ; 2. omote : tu avances encore en coupant. Ura : après 1, tenkan, puis un pas en avant pour projeter",
  "pas-tenshin": "Ouverture sur yokomen : tu pivotes sur le pied avant, le pied arrière recule en cercle ; la frappe passe devant toi et tu la rabats vers le bas. Ensuite : entrer dans son dos (irimi-nage) ou prendre la main (kote-gaeshi)",
  "pas-direct": "Entrée directe : 1. ton pied avant entre sur l'attaque, une main sur son avant-bras, l'autre vers son visage ; 2 et 3. tu avances en coupant son bras, comme pour ikkyô"
};
const WALK = {
  "tachi.ryote.ikkyo": {"pic":"pas-ryote-ikkyo","text":"Tu recules en descendant pour tirer uke vers l'avant, tu remontes en levant son bras du tranchant de la main, puis tu coupes et tu avances."},
  "tachi.ryote.nikyo": {"pic":"pas-ryote-ikkyo","text":"Même entrée que sur ikkyô : reculer en descendant, remonter, couper en avançant ; nikyô se place ensuite."},
  "tachi.ryote.shiho": {"pic":"pas-shiho","text":"Un pas devant uke en levant les bras comme un sabre, pivot sous son bras, coupe face à lui."},
  "tachi.ryote.tenchi": {"pic":"pas-tenchi","text":"Un pas en diagonale côté « terre », puis un grand pas derrière lui côté « ciel »."},
  "tachi.katate.sankyo": {"pic":null,"text":"Tu t'ouvres en posant ta main libre sur la sienne, tu recules pour étirer son bras, tu le lèves et tu passes dessous en pivotant : sankyô devant toi, puis tu coupes vers l'avant."},
  "tachi.katate.kote": {"pic":"pas-irimi-tenkan","text":"Irimi-tenkan, tu continues de tourner pour l'emmener, tu te replaces face à lui en reculant un pied, puis tu coupes en avançant."},
  "tachi.katate.kaitenSoto": {"pic":null,"text":"Tu entres avec un atemi au visage, tu lèves le bras saisi et tu pivotes dessous ; tu coupes vers le bas en reculant, main sur sa nuque, puis tu avances pour pousser son bras."},
  "tachi.katate.kokyuNage": {"pic":"pas-irimi-tenkan","text":"Irimi-tenkan, puis ton bras s'étend loin devant et tu coupes en descendant sur la jambe avant."},
  "tachi.morote.ikkyo": {"pic":"pas-irimi-tenkan","text":"Tu descends, irimi-tenkan en levant le bras comme un sabre ; uke est emmené autour de toi, tu coupes et tu prends ikkyô."},
  "tachi.morote.kote": {"pic":"pas-irimi-tenkan","text":"Irimi-tenkan en levant le bras, tu coupes, tu te replaces face à lui et tu prends sa main."},
  "tachi.morote.udeKime": {"pic":"pas-irimi-tenkan","text":"Tenkan en levant le bras pour l'emmener, puis tu entres devant lui, ton bras sous son coude, et tu avances du pied du même côté."},
  "tachi.morote.shiho": {"pic":"pas-shiho","text":"Tu retournes ta main, tranchant levé, un pas devant uke, pivot sous son bras, coupe."},
  "tachi.shomen.nikyo": {"pic":"pas-ikkyo","text":"Entrée d'ikkyô : le pied avant entre, grand pas en coupant son bras. En ura, tu pivotes derrière lui avant de placer la clé."},
  "tachi.shomen.sankyo": {"pic":"pas-ikkyo","text":"Entrée d'ikkyô, contrôle à hauteur de hanche, puis tu prends sankyô et tu passes devant lui."},
  "tachi.shomen.irimiOU": {"pic":"pas-irimi","text":"Omote : tu entres dans son dos et tu coupes tout de suite. Ura : même entrée, tenkan pour le faire tourner, puis un pas en avant."},
  "tachi.yokomen.sankyo": {"pic":"pas-direct","text":"Première forme : entrée directe sur la frappe, tu coupes comme pour ikkyô, puis tu prends sankyô."},
  "tachi.yokomen.irimi": {"pic":"pas-tenshin","text":"Tu t'ouvres en pivotant et tu rabats la frappe vers le bas, puis tu entres dans son dos, tenkan, et tu projettes."},
  "tachi.yokomen.tenchi": {"pic":"pas-tenchi","text":"Entrée directe sur la frappe : une main descend, l'autre monte, grand pas derrière lui."},
  "tachi.yokomen.kote": {"pic":"pas-tenshin","text":"Tu t'ouvres en pivotant et tu rabats la frappe vers le bas, tu prends sa main, puis tu coupes en avançant."},
  "tachi.tsuki.kote": {"pic":"pas-irimi-tenkan","text":"Tu sors de la ligne à l'extérieur du coup (irimi-tenkan), ta main sur son poignet ; tu recules pour l'étirer, puis tu coupes en avançant."},
  "suwari.katate.ikkyo": {"pic":null,"text":"À genoux, les pas se font en shikkô : tu sors de la ligne, puis tu avances vers son centre en coupant son bras."},
  "suwari.katate.nikyo": {"pic":null,"text":"Même entrée que sur ikkyô, en shikkô ; nikyô se place ensuite."},
  "suwari.shomen.nikyo": {"pic":"pas-ikkyo","text":"Les mêmes pas, à genoux (shikkô) : le genou avant entre, grand pas en coupant son bras."},
  "suwari.shomen.sankyo": {"pic":"pas-ikkyo","text":"Les mêmes pas, à genoux (shikkô) : le genou avant entre, grand pas en coupant son bras, puis sankyô."},
  "suwari.shomen.kote": {"pic":null,"text":"À genoux : tu sors de la ligne en pivotant (tenkan en shikkô), tu prends sa main, puis tu coupes en avançant un genou."},
  "hanmi.katate.shiho": {"pic":"pas-shiho","text":"Les mêmes pas, à genoux : tu passes devant uke un genou levé, tu pivotes sous son bras, tu coupes."},
  "hanmi.katate.kaitenUS": {"pic":null,"text":"Uchi : tu avances à genoux sous son bras et tu pivotes. Soto : tu restes à l'extérieur. Ensuite, coupe vers le bas, main sur la nuque, bras poussé vers l'avant."},
  "hanmi.ryote.shiho": {"pic":"pas-shiho","text":"Les mêmes pas, à genoux : tu passes devant uke un genou levé, tu pivotes sous son bras, tu coupes."},
  "zagi.ryote.kokyuHo": {"pic":null,"text":"Pas de déplacement : tu restes en seiza, puis tu suis uke en pivotant sur les genoux, orteils relevés."}
};
