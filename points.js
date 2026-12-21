"use strict";

/* Points d'attention.
   Ce sont des repères généraux de la ligne Aïkikaï, rédigés à partir des critères d'évaluation
   publiés (voir « Ce que le jury regarde » dans l'appli). L'Aïkikaï ne publie pas de critères
   technique par technique : les détails de forme varient d'un professeur à l'autre.
   La référence reste le sensei — corriger ici ce qu'il demande autrement. */

const POINTS = {

  /* Ce que le jury regarde, quel que soit le mouvement. */
  general: [
    ["Shisei", "dos droit, tête haute, épaules relâchées, centre bas. Jamais penché ni cassé à la taille, même en fin de technique."],
    ["Ma-ai", "la bonne distance avant l'attaque, pendant la technique et après la chute."],
    ["Se placer d'abord", "c'est ton déplacement (irimi, tenkan, tai sabaki) qui déséquilibre uke, pas tes bras. Déséquilibrer sans avoir bougé soi-même est une faute de construction."],
    ["Construction", "placement, déséquilibre, puis projection ou immobilisation, sans temps mort entre les trois."],
    ["Unité du corps", "les mains travaillent devant ton centre, hanches et bras partent ensemble, sans raideur."],
    ["Pas d'ouverture", "à chaque instant tu pourrais placer un atemi, et uke ne le peut pas."],
    ["Omote et ura", "deux formes nettement différentes, à gauche comme à droite, jusqu'à ce que le jury dise stop."],
    ["Zanshin et metsuke", "regard large, présence avant, pendant et après. Tu restes vigilant une fois uke au sol."],
    ["Contrôle", "une technique nette mais non traumatisante : la clé se pose progressivement."],
    ["Comme uke", "une attaque juste en distance, en direction et en intensité, et une présence constante jusqu'à la fin."]
  ],

  section: {
    suwari: [
      "Presque jamais de face : un genou et la main du même côté devant, comme une garde debout. Même côté qu'uke sur shômen uchi, côté opposé sur katate-dori.",
      "Sur les orteils (kiza) dès que ça bouge, hanches basses et mobiles.",
      "Se déplacer vraiment en shikko : c'est le genou et la hanche qui entrent, pas seulement les bras.",
      "Dos vertical : ne pas se lever ni se coucher sur uke pour finir."
    ],
    hanmi: [
      "En garde à genoux, un genou et une main devant, sur les orteils : pas assis de face à attendre.",
      "Garder son axe sous uke debout : ne pas se laisser tirer vers le haut ni écraser.",
      "Se servir de la différence de hauteur : amener uke vers le bas, dans son déséquilibre avant.",
      "Déplacements amples en shikko, bras devant le centre, comme une coupe de sabre."
    ],
    tachi: [
      "Hanmi net au départ : un pied et la main du même côté devant, bassin de trois quarts, genoux souples. Même pied qu'uke sur shômen uchi, pied opposé sur katate-dori.",
      "Finir debout et stable, face à uke, prêt pour l'attaque suivante."
    ],
    zagi: [
      "Seiza au départ, sur les orteils au moment de bouger."
    ]
  },

  attack: {
    katate: [
      "La saisie : la paume d'uke sur l'extérieur de ton poignet, son pouce par-dessus, ses doigts par-dessous ; ta main reste ouverte, pouce en haut.",
      "Main ouverte et vivante, coude bas : ne pas tirer ni raidir le bras saisi.",
      "Construction : tu sors de la ligne, un peu sur ta gauche (côté de la main donnée), la main saisie devant ton centre. Ton épaule, la saisie et son épaule font un triangle : tu n'es plus en face d'une attaque directe, un coup de pied par exemple.",
      "Uke garde une saisie franche pendant toute la technique."
    ],
    ryote: [
      "La saisie : chaque main d'uke prend le poignet d'en face, paume dehors, pouce par-dessus.",
      "Construction : même départ que katate-dori, sorti de la ligne ; uke saisit la deuxième main un court instant après la première.",
      "Ne pas lutter contre les deux mains : une main guide, l'autre accompagne.",
      "Prendre le déséquilibre dès le contact, mains devant le centre.",
      "Coudes bas, épaules relâchées."
    ],
    morote: [
      "La saisie : même début que katate-dori, mais un peu plus haut sur l'avant-bras ; l'autre main prend ensuite juste en dessous de la première. Les deux mains du même côté, l'une derrière l'autre dans la longueur de l'avant-bras, toutes les deux le long de l'extérieur de l'avant-bras, comme la main de katate-dori : paume dehors, pouce par-dessus.",
      "Construction : celui qui saisit se place de biais, comme pour katate-dori, à l'extérieur du bras saisi. Le triangle est formé, on n'est pas de face : c'est ce qui le protège d'une frappe.",
      "Saisie forte : ne rien forcer avec le bras saisi, le garder relâché, coude bas.",
      "Bouger le centre et les hanches, se placer à côté d'uke plutôt qu'en face.",
      "La main saisie reste devant toi, doigts ouverts."
    ],
    shomen: [
      "Les mains : uke coupe comme avec un sabre, le bras monte devant lui (il ne part pas en arrière), poignet droit, doigts serrés ; tu le reçois du tranchant, main ouverte, l'autre main vers son coude.",
      "Entrer sur la frappe, ne pas l'attendre ni reculer.",
      "Sortir de la ligne de coupe et prendre le contact tôt, avant que la frappe ne retombe.",
      "Uke frappe vraiment, du centre, vers le haut de la tête."
    ],
    yokomen: [
      "Les mains : ton tranchant sur l'intérieur de son avant-bras, l'autre main ouverte vers son visage.",
      "Ne pas bloquer en opposition : entrer à l'intérieur de la frappe ou l'accompagner en s'ouvrant.",
      "Garder la deuxième main en protection, atemi possible à l'entrée.",
      "Uke coupe en diagonale vers la tempe en avançant, comme avec un sabre : le bras monte devant lui, il ne part pas en arrière, poignet droit."
    ],
    tsuki: [
      "Quitter la ligne : ne jamais rester devant le poing.",
      "Se placer à l'extérieur et prendre le poignet par l'accompagnement, pas en l'attrapant au vol.",
      "Uke donne un coup engagé, en avançant, à hauteur du ventre."
    ]
  },

  tech: {
    ikkyo: [
      "Les mains : l'une sur son poignet, posée par-dessus, contre ta hanche ; l'autre sur son coude, paume dessus. Son poignet plus haut que son coude, son coude plus haut que son épaule.",
      "Pousser le coude vers la tête d'uke pour casser sa posture, sans tirer le bras vers le bas.",
      "Omote : entrer droit dans son centre. Ura : tenkan dans son dos, il tourne autour de toi.",
      "Au sol : uke à plat ventre, son bras un peu plus haut que l'épaule, tes genoux encadrent le bras, dos droit."
    ],
    nikyo: [
      "Même entrée qu'ikkyô : le déséquilibre vient avant la clé.",
      "Ura : sa main plaquée dans le creux de ton épaule du même côté (sa main droite sur ton épaule droite), tenue par ta main de ce côté, coude bas ; ton autre main vient par-dessus sur son poignet. C'est le centre qui descend, pas les bras qui tordent.",
      "Poser la clé progressivement.",
      "Au sol : son épaule entre tes genoux, son bras vertical contre ta poitrine, son poignet pris au creux de ton coude, ton autre main sur son coude ; rotation du buste vers sa tête."
    ],
    sankyo: [
      "Les mains : ta main tient la sienne paume contre paume, comme une poignée de main, ses doigts dépassent vers le haut ; ton autre bras pèse sur son coude.",
      "Passer d'ikkyô à la prise sankyô sans lâcher le contrôle du coude ni rendre son équilibre à uke.",
      "Torsion en spirale : le coude d'uke monte, sa main reste devant ton centre.",
      "Couper vers l'avant et vers le bas pour l'amener au sol, sans le laisser se retourner vers toi.",
      "Au sol : bras vertical, main retournée tenue contre toi, rotation vers sa tête."
    ],
    kote: [
      "Les mains : tes doigts à la base de son pouce, ton pouce sur le dos de sa main ; ton autre main vient par-dessus coiffer ses doigts et les rabat vers lui.",
      "Sortir de la ligne et prolonger le mouvement d'uke : le déséquilibre avant le retournement.",
      "Poignet d'uke bas et près de ton centre, retourné vers l'extérieur en changeant de direction.",
      "C'est le déplacement qui projette, pas la torsion en force.",
      "Au sol : contourner sa tête pour le retourner sur le ventre, coude contrôlé, immobilisation bras vertical."
    ],
    shiho: [
      "Les mains : toutes les deux sur son poignet, l'une contre l'autre, comme sur la poignée d'un sabre ; son bras en extension devant toi.",
      "Lever les mains devant le front et pivoter sous le bras avec les hanches, près d'uke, sans se baisser ni monter les épaules.",
      "Après le pivot : sa main ramenée à son épaule, coude plié, et couper droit vers le bas derrière son épaule, jamais vers l'extérieur.",
      "Garder le contrôle jusqu'au sol, rester droit."
    ],
    tenchi: [
      "Une main vers la terre, une vers le ciel, en même temps.",
      "Main basse : bras tendu le long de ta hanche, doigts écartés vers le sol. Main haute : elle monte en spirale devant sa poitrine, doigts vers le haut, coude bas, par-dessus son épaule.",
      "Entrer profondément sur le côté, pas en face de lui.",
      "C'est l'avancée du corps qui projette : ne pas pousser avec les bras ni se pencher."
    ],
    irimi: [
      "Entrer franchement dans le dos d'uke, hanche contre hanche.",
      "Les mains : l'une tient sa nuque (au col), ton coude devant ta poitrine et l'avant-bras replié vers ton autre épaule ; sa tête vient devant cette épaule, c'est là qu'il perd son axe. L'autre bras monte contre son visage, main ouverte.",
      "Le bras monte en arc devant lui puis coupe vers le bas en avançant le pied : pas un coup de bras en travers du cou.",
      "Rester vertical, ne pas tirer uke en arrière avec la force."
    ],
    kaiten: [
      "Atemi à l'entrée, puis couper le bras d'uke vers le bas et l'arrière : sa tête descend.",
      "Les mains : l'une à plat sur sa nuque, paume vers le bas, garde sa tête basse ; l'autre tient son poignet et monte son bras à la verticale dans son dos.",
      "Projeter vers l'avant en avançant, dans l'axe de son épaule.",
      "Ne pas lâcher la tête trop tôt, rester droit."
    ],
    kokyuNage: [
      "Pas de clé : tout repose sur le placement et le moment.",
      "Absorber en tenkan : uke arrive à côté de toi, tourné du même côté, déjà en déséquilibre vers l'avant.",
      "Le bras saisi, relâché, s'étend devant toi comme un sabre, puis coupe vers l'avant et le bas en avançant, sur l'expiration.",
      "C'est ton avancée qui projette : ne pas tirer uke ni plonger avec lui."
    ],
    udeKime: [
      "Bras d'uke en extension, paume vers le haut ; ta main libre tient son poignet, d'abord haut devant ton visage.",
      "Ton bras saisi passe sous le sien, juste au-dessus du coude, puis les deux bras s'étendent vers l'avant et le bas.",
      "Entrer avec tout le corps vers l'avant, hanche engagée : la projection part du centre.",
      "Ne pas forcer le coude vers le haut : uke doit pouvoir chuter en avant."
    ],
    kokyuHo: [
      "Les mains : doigts ouverts vers le haut, tranchants tournés vers lui, elles montent jusqu'à ses épaules ; bras relâchés, coudes bas.",
      "Monter les mains depuis le centre, en spirale, comme pour lever un sabre.",
      "Avancer les hanches pour déséquilibrer uke sur le côté arrière, sans pousser des épaules.",
      "Le suivre au sol, genoux près de lui, et garder le contrôle un instant."
    ]
  },

  /* Précisions propres à une variante. */
  extra: {
    irimiOU: ["Montrer les deux formes : omote, entrée directe ; ura, avec le tenkan qui fait tourner uke."],
    kaitenUS: ["Montrer les deux formes : uchi, en passant sous le bras d'uke ; soto, en restant à l'extérieur."],
    kaitenSoto: ["Soto : rester à l'extérieur du bras d'uke, sans passer dessous."]
  }
};

POINTS.tech.irimiOU = POINTS.tech.irimi;
POINTS.tech.kaitenUS = POINTS.tech.kaiten;
POINTS.tech.kaitenSoto = POINTS.tech.kaiten;
