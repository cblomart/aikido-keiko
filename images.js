"use strict";

/* Images d'illustration : uniquement des fichiers sous licence libre de Wikimedia Commons,
   affichés depuis Commons avec leur auteur et leur licence.
   Pour ajouter une photo du dojo : la déposer dans le dossier img/ et ajouter une entrée ici
   avec src: "img/nom-du-fichier.jpg". */

const W = "https://upload.wikimedia.org/wikipedia/commons/";
const T = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";
const C = "https://commons.wikimedia.org/wiki/File:";

const BYSA2 = ["CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/"];
const BYSA3 = ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"];
const BYSA4 = ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"];
const BY2 = ["CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"];

const IMAGES = {
  ikkyoSchema: {
    src: T + "6/6e/Aikido_ikkyo_omote_ura.svg/960px-Aikido_ikkyo_omote_ura.svg.png",
    page: C + "Aikido_ikkyo_omote_ura.svg", w: 640, h: 302,
    author: "Christophe Dang Ngoc Chan, Mathieu", lic: BYSA3,
    alt: "Schéma d'ikkyô, formes omote et ura"
  },
  ikkyoFin: {
    src: W + "a/a1/Ikkyo.jpg",
    page: C + "Ikkyo.jpg", w: 640, h: 492,
    author: "dokiai", lic: BYSA2,
    alt: "Immobilisation finale d'ikkyô, uke à plat ventre"
  },
  nikyoOmote: {
    src: W + "f/f6/Nikyo_omote.jpeg",
    page: C + "Nikyo_omote.jpeg", w: 640, h: 514,
    author: "Christelle Fillonneau", lic: BYSA3,
    alt: "Nikyô omote : tori contrôle le poignet d'uke"
  },
  nikyoControle: {
    src: W + "d/d6/Aikido_Nikkyo.jpg",
    page: C + "Aikido_Nikkyo.jpg", w: 640, h: 480,
    author: "tharso", lic: BYSA2,
    alt: "Contrôle de nikyô, uke amené vers le sol"
  },
  nikyoFin: {
    src: T + "3/32/Tecnica_de_Control_%28Nikyo%29_de_Aikido_en_Kaizen_Dojo.jpg/960px-Tecnica_de_Control_%28Nikyo%29_de_Aikido_en_Kaizen_Dojo.jpg",
    page: C + "Tecnica_de_Control_(Nikyo)_de_Aikido_en_Kaizen_Dojo.jpg", w: 640, h: 854,
    author: "Norkiña", lic: BYSA4,
    alt: "Immobilisation finale de nikyô au sol"
  },
  sankyo: {
    src: T + "e/ed/Sanky%C5%8D.jpg/960px-Sanky%C5%8D.jpg",
    page: C + "Sanky%C5%8D.jpg", w: 640, h: 426,
    author: "Truthsayer9", lic: BYSA3,
    alt: "Christian Tissier applique sankyô à Bruno Gonzalez"
  },
  shihoMouvement: {
    src: T + "3/35/Aikido_at_the_Japanese_Garden_04.jpg/960px-Aikido_at_the_Japanese_Garden_04.jpg",
    page: C + "Aikido_at_the_Japanese_Garden_04.jpg", w: 640, h: 480,
    author: "Neil", lic: BY2,
    alt: "Shihô-nage debout, en extérieur"
  },
  shihoHanmi: {
    src: W + "e/e3/Shihonage.jpg",
    page: C + "Shihonage.jpg", w: 640, h: 661,
    author: "Magyar Balázs", lic: BYSA3,
    alt: "Projection de shihô-nage en hanmi handachi, tori à genoux"
  },
  irimiEntree: {
    src: T + "0/05/CsiDojo_ohs07.jpg/960px-CsiDojo_ohs07.jpg",
    page: C + "CsiDojo_ohs07.jpg", w: 640, h: 425,
    author: "PetrohsW", lic: BYSA4,
    alt: "Irimi-nage : entrée de tori"
  },
  irimiMouvement: {
    src: T + "6/61/CsiDojo_ohs12.jpg/960px-CsiDojo_ohs12.jpg",
    page: C + "CsiDojo_ohs12.jpg", w: 640, h: 425,
    author: "PetrohsW", lic: BYSA4,
    alt: "Irimi-nage : tori contrôle uke contre lui"
  },
  irimiFin: {
    src: T + "0/03/Juan_Carlos_Santurde_05.jpg/960px-Juan_Carlos_Santurde_05.jpg",
    page: C + "Juan_Carlos_Santurde_05.jpg", w: 640, h: 426,
    author: "MJ Elices", lic: BYSA2,
    alt: "Projection d'irimi-nage, uke en chute"
  },
  tenchi: {
    src: T + "8/8f/Ai_Ki_Do.jpg/960px-Ai_Ki_Do.jpg",
    page: C + "Ai_Ki_Do.jpg", w: 640, h: 640,
    author: "Gisela Giardino", lic: BYSA2,
    alt: "Tenchi-nage, image en noir et blanc très contrastée"
  },
  kaitenFin: {
    src: T + "b/b6/Aikido_%2816689974647%29.jpg/960px-Aikido_%2816689974647%29.jpg",
    page: C + "Aikido_(16689974647).jpg", w: 640, h: 485,
    author: "lettawren", lic: BY2,
    alt: "Projection de kaiten-nage, uke en chute avant"
  },
  ryote: {
    src: W + "5/58/Ryote_dori.jpg",
    page: C + "Ryote_dori.jpg", w: 640, h: 426,
    author: "dokiai", lic: BYSA2,
    alt: "Ryôte-dori : uke saisit les deux poignets de tori"
  }
};

/* Par attaque et par technique : [rôle affiché, image]. */
const PICS = {
  attack: {
    ryote: [["Attaque", "ryote"]]
  },
  tech: {
    ikkyo: [["Mouvement", "ikkyoSchema"], ["Fin", "ikkyoFin"]],
    nikyo: [["Mouvement", "nikyoOmote"], ["Contrôle", "nikyoControle"], ["Fin", "nikyoFin"]],
    sankyo: [["Mouvement", "sankyo"]],
    shiho: [["Mouvement", "shihoMouvement"], ["Fin, en hanmi handachi", "shihoHanmi"]],
    tenchi: [["Mouvement", "tenchi"]],
    irimi: [["Entrée", "irimiEntree"], ["Mouvement", "irimiMouvement"], ["Fin", "irimiFin"]],
    kaiten: [["Fin", "kaitenFin"]]
  }
};
PICS.tech.irimiOU = PICS.tech.irimi;
PICS.tech.kaitenUS = PICS.tech.kaiten;
PICS.tech.kaitenSoto = PICS.tech.kaiten;
