"use strict";

/* Les scènes. Repère : x vers la droite, y vers le haut, z vers l'observateur.
   Orientation d'un personnage : 0 = regarde vers +x, 180 = vers -x, 90 = s'éloigne de l'observateur.
   T = tori (hakama hachuré), U = uke.
   Tout est montré sur le bras droit d'uke : il saisit ou frappe de la main droite, pied droit devant.
   Chaque position a été posée d'après des images arrêtées de vidéos de référence (Christian Tissier
   et, pour les plans plus lisibles, François Pichereau) : voir references.md.
   Les mains (quelle main, de quel côté se pose la paume, où passent le pouce et les doigts) viennent
   des gros plans relevés dans NOTES-mains-pieds.md ; la loupe de chaque dessin les montre agrandies. */

const { add, sub, mul, mix, norm } = require("./rig.js");
const { person, hanmi, seiza, kiza, kneeUp, grip, press } = require("./pose.js");

const scenes = [];
/* Les bras restent en trait plein même du côté éloigné : ce sont eux qui font la technique. */
const scene = (id, title, build) => scenes.push({
  id, title,
  build: () => { const sc = build(); if (sc.strongArms === undefined) sc.strongArms = true; return sc; }
});

const LOW = [-0.3, -1, 0.4];          /* coude vers le bas */
const DOWN = [0, -1, 0], UP = [0, 1, 0];
const BLADE = [-0.6, 0.8, 0];         /* main ouverte, doigts vers le haut et vers le partenaire (pour qui regarde vers -x) */

/* Saisie d'un poignet de tori (katate-dori, ryôte-dori) : la paume d'uke se pose sur l'extérieur du
   poignet, le pouce passe par-dessus, les doigts par-dessous. */
const outside = (side) => (c) => add(mul(c.T.C.l, side === "L" ? 1 : -1), [0, 0.45, 0]);
const hold = (side, o = {}) => grip("T", "wrist" + side, "E" + side, o.t ?? 0.12, { over: outside(side), fingers: DOWN, pole: [-0.2, -0.4, 1], ...o });
/* Main offerte : ouverte, doigts tendus vers uke, pouce vers le haut (paume vers l'intérieur). */
const offer = (to, hand, o = {}) => ({ to, pole: LOW, hand, pose: "spread", ...o });
const loupe = (at, o = {}) => ({ at, r: 0.135, ...o });

/* ================= ATTAQUES ================= */

/* Réf. : F. Pichereau, « katate dori sankyo », 5,0 à 5,5 s (gros plan des mains). Garde opposée, chacun un
   pied et une main devant, bras presque tendus, mains à hauteur de poitrine. */
scene("att-katate", "Katate-dori : garde opposée, un pied et une main devant. Ta main est ouverte, pouce en haut ; la sienne se pose sur l'extérieur de ton poignet, pouce par-dessus, doigts par-dessous", () => {
  const T = hanmi(person("T", 1.22, 0, 180, { y: 0.93 }), "L", { len: 0.54 });
  T.armL = offer(T.b(0.59, 0.15, 1.17), [-1, -0.12, 0]);
  const U = hanmi(person("U", 0, 0, 0, { y: 0.92, lean: 4 }), "R", { len: 0.56 });
  U.armR = hold("L");
  return { figs: [T, U], cam: { az: 180, el: 16 }, zoom: loupe((c) => c.T.wristL) };
});

/* Réf. : F. Pichereau, « ryote dori ikyo », 5,2 à 5,5 s. Uke entre en fente, bras tendus. */
scene("att-ryote", "Ryôte-dori : uke entre en fente et saisit les deux poignets, une main sur chacun, de la même façon : paume dehors, pouce par-dessus", () => {
  const T = hanmi(person("T", 1.06, 0, 180, { y: 0.94 }), "L", { len: 0.46, turn: 12 });
  T.armL = offer(T.b(0.49, 0.15, 1.10), [-1, -0.2, 0]);
  T.armR = offer(T.b(0.44, -0.15, 1.10), [-1, -0.2, 0]);
  const U = hanmi(person("U", 0, 0, 0, { y: 0.86, lean: 12 }), "R", { len: 0.72, turn: 4 });
  U.armR = hold("L");
  U.armL = hold("R");
  return { figs: [T, U], cam: { az: 170, el: 34 }, zoom: loupe((c) => mix(c.T.wristL, c.T.wristR, 0.5), { r: 0.21, k: 1.7 }) };
});

/* Réf. : F. Pichereau, « katate ryote dori kote gaeshi », 5,5 à 6,1 s (gros plan) et « katate ryote dori ikyo »,
   5,8 s. Le bras de tori est tendu vers l'avant et un peu vers le bas. Les deux mains d'uke sont côte à
   côte près du poignet : d'abord celle de katate-dori, l'autre juste derrière ; pouces dessus, comme sur
   un manche de sabre. Uke a devant le pied du côté de la première main. */
scene("att-morote", "Morote-dori (katate ryôte-dori) : ton bras tendu devant, un peu vers le bas. Ses deux mains côte à côte près du poignet, comme sur un manche de sabre : d'abord celle de katate-dori, l'autre juste derrière", () => {
  const T = hanmi(person("T", 1.10, 0, 180, { y: 0.93 }), "L", { len: 0.50 });
  T.armL = offer(T.b(0.50, 0.15, 1.02), [-0.8, -0.6, 0], { pole: [-0.2, -0.4, 1] });
  const U = hanmi(person("U", 0.12, 0.13, 0, { y: 0.88, lean: 10 }), "R", { len: 0.62, turn: -4 });
  U.armR = hold("L", { t: 0.08 });
  U.armL = grip("T", "wristL", "EL", 0.43, { over: (c) => add(mul(c.T.C.l, -1), [0, 0.45, 0]), fingers: DOWN, pole: [-0.2, -0.4, 1] });
  return { figs: [T, U], cam: { az: 215, el: 18 }, zoom: loupe((c) => mix(c.T.wristL, c.T.EL, 0.28), { r: 0.16, k: 2.1 }) };
});

/* Réf. : C. Tissier, « shomen uchi ikkyo omote », 1,6 à 2,2 s ; F. Pichereau, « shomen uchi nikyo », 4,7 à 5,1 s.
   Même pied devant des deux côtés. Uke frappe du tranchant de la main, doigts serrés. */
scene("att-shomen", "Shômen uchi : uke avance le pied droit et frappe de haut en bas, du tranchant de la main, doigts serrés. Même pied devant ; tes deux mains montent déjà, ouvertes", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.87, lean: 6 }), "R", { len: 0.70 });
  U.armR = { to: U.b(0.20, -0.14, 1.82), pole: [1, 0.2, 0.6], hand: [0.3, 1, 0], palm: [0, 0, -1], pose: "blade" };
  U.armL = { to: U.b(0.10, 0.20, 0.92) };
  const T = hanmi(person("T", 1.30, 0, 180, { y: 0.90 }), "R", { len: 0.50 });
  T.armR = { to: T.b(0.40, -0.04, 1.26), pole: LOW, hand: BLADE, palm: [0, 0, 1], pose: "blade" };
  T.armL = { to: T.b(0.28, 0.10, 1.02), pole: LOW, hand: [-0.8, 0.5, 0], palm: [0, 1, -0.6], pose: "open" };
  return {
    figs: [T, U], cam: { az: 325, el: 16 },
    arrows: [(c) => [add(c.U.handR, [0.06, 0.04, 0]), [0.74, 1.95, 0.1], add(c.T.Hc, [-0.13, 0.17, 0])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.12 })
  };
});

/* Réf. : C. Tissier, « yokomen uchi ikkyo omote », 1,0 à 4,7 s. Au moment de la frappe, pieds opposés.
   Le tranchant de la main avant de tori monte à la rencontre de l'avant-bras, l'autre main vers le visage. */
scene("att-yokomen", "Yokomen uchi : uke avance et frappe en diagonale à la tempe, du tranchant de la main. Le tranchant de ta main avant monte à la rencontre de son avant-bras, l'autre main va vers son visage", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.88, lean: 5 }), "R", { len: 0.66 });
  U.armR = { to: U.b(0.04, -0.40, 1.74), pole: [-0.2, 0.1, 1], hand: [0.35, 0.9, -0.25], palm: [-0.5, 0.2, -1], pose: "blade" };
  U.armL = { to: U.b(0.30, 0.10, 1.00), pole: LOW };
  const T = hanmi(person("T", 1.28, 0, 180, { y: 0.92 }), "L", { len: 0.48 });
  T.armL = { to: T.b(0.38, 0.14, 1.24), pole: LOW, hand: BLADE, palm: [0, 0, -1], pose: "blade" };
  T.armR = { to: T.b(0.28, -0.08, 1.14), pole: LOW, hand: [-0.5, 0.85, 0], palm: [-1, -0.3, 0], pose: "open" };
  return {
    figs: [T, U], cam: { az: 230, el: 16 },
    arrows: [(c) => [add(c.U.handR, [0.05, 0.04, 0.03]), [0.70, 1.86, 0.52], add(c.T.Hc, [-0.06, 0.03, 0.14])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.12 })
  };
});

/* Réf. : C. Tissier, « chudan tsuki kote gaeshi », 2,2 à 2,8 s ; F. Pichereau, même technique, 4,0 s. */
scene("att-tsuki", "Chûdan tsuki : uke avance en fente et frappe du poing au ventre, poing fermé, l'autre poing à la hanche", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.80, lean: 10 }), "R", { len: 0.84, turn: 20 });
  U.armR = { to: U.b(0.64, -0.06, 1.06), pole: [-0.2, -1, 0.3], pose: "fist", palm: [0, -1, 0] };
  U.armL = { to: U.b(-0.04, 0.22, 0.94), pole: [-1, 0, 0.3], pose: "fist", palm: [0, 1, 0] };
  const T = hanmi(person("T", 1.10, 0, 180, { y: 0.93 }), "L", { len: 0.46 });
  return {
    figs: [T, U], cam: { az: 220, el: 24 },
    arrows: [(c) => [add(c.U.ER, [-0.02, 0.12, -0.02]), add(c.U.handR, [0.18, 0.08, -0.02])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.11 })
  };
});

/* Réf. : F. Pichereau, « suwari waza ai hanmi katate dori ikyo », 5,0 à 5,5 s (même posture, ici en garde
   opposée). À genoux sur les orteils, un genou devant, bras tendus vers le bas. */
scene("att-katate-suwari", "Katate-dori à genoux : sur les orteils, un genou et une main devant, on n'est pas de face. Même saisie que debout : sa paume sur l'extérieur de ton poignet, pouce par-dessus", () => {
  const T = kiza(person("T", 1.08, 0, 180), "L");
  T.armL = offer(T.b(0.50, 0.15, 0.56), [-1, -0.25, 0]);
  T.armR = { to: T.b(0.16, -0.20, 0.42), pole: LOW, hand: [-1, -0.2, 0], palm: DOWN };
  const U = kiza(person("U", 0, 0, 0, { lean: 8 }), "R");
  U.armR = hold("L");
  U.armL = { to: U.b(0.18, 0.20, 0.42), pole: LOW, hand: [1, -0.2, 0], palm: DOWN };
  return { figs: [T, U], cam: { az: 180, el: 16 }, zoom: loupe((c) => c.T.wristL) };
});

/* Réf. : C. Tissier, « suwari waza shomen uchi ikkyo », 7,8 à 8,2 s ; F. Pichereau, « suwari waza shomen
   uchi nikyo », 4,5 s. Uke avance un genou en frappant, tori entre du même côté. */
scene("att-shomen-suwari", "Shômen uchi à genoux : uke avance un genou et frappe du tranchant de la main ; tu entres du même côté, mains ouvertes levées", () => {
  const U = kneeUp(person("U", 0, 0, 0, { lean: 6 }), "R", { rise: 0.8, fwd: 0.38 });
  U.armR = { to: U.b(0.20, -0.14, 1.42), pole: [1, 0.2, 0.6], hand: [0.3, 1, 0], palm: [0, 0, -1], pose: "blade" };
  U.armL = { to: U.b(0.14, 0.20, 0.52) };
  const T = kiza(person("T", 1.16, 0, 180), "R", { rise: 0.5 });
  T.armR = { to: T.b(0.38, -0.04, 0.92), pole: LOW, hand: BLADE, palm: [0, 0, 1], pose: "blade" };
  T.armL = { to: T.b(0.26, 0.10, 0.70), pole: LOW, hand: [-0.8, 0.5, 0], palm: [0, 1, -0.6], pose: "open" };
  return {
    figs: [T, U], cam: { az: 315, el: 16 },
    arrows: [(c) => [add(c.U.handR, [0.06, 0.04, 0]), [0.66, 1.55, 0.1], add(c.T.Hc, [-0.13, 0.17, 0])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.12 })
  };
});

/* Réf. : F. Pichereau, « hanmi hantachi katate dori shihoo nage », 5,6 à 6,0 s. */
scene("att-katate-hanmi", "Katate-dori, toi à genoux et uke debout : ta main offerte devant toi, ouverte, pouce en haut ; il se penche et la saisit par l'extérieur, pouce par-dessus", () => {
  const T = kiza(person("T", 0.97, 0, 180), "L");
  T.armL = offer(T.b(0.50, 0.15, 0.80), [-1, 0.05, 0]);
  T.armR = { to: T.b(0.16, -0.20, 0.42), pole: LOW, hand: [-1, -0.2, 0], palm: DOWN };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.90, lean: 22, head: { pitch: -14 } }), "R", { len: 0.56 });
  U.armR = hold("L");
  return { figs: [T, U], cam: { az: 180, el: 16 }, zoom: loupe((c) => c.T.wristL) };
});

/* Réf. : F. Pichereau, « hanmi hantachi ryote dori shihoo nage », 5,4 s. */
scene("att-ryote-hanmi", "Ryôte-dori, toi à genoux et uke debout : il descend en fente pour saisir les deux poignets, paume dehors, pouce par-dessus ; tes mains devant toi, ouvertes", () => {
  const T = kiza(person("T", 1.00, 0, 180), "L", { turn: 12, rise: 0.25 });
  T.armL = offer(T.b(0.46, 0.15, 0.84), [-0.9, 0.35, 0]);
  T.armR = offer(T.b(0.44, -0.15, 0.84), [-0.9, 0.35, 0]);
  const U = hanmi(person("U", 0, 0, 0, { y: 0.80, lean: 26, head: { pitch: -14 } }), "R", { len: 0.80, turn: 8 });
  U.armR = hold("L");
  U.armL = hold("R");
  return { figs: [T, U], cam: { az: 180, el: 30 }, zoom: loupe((c) => mix(c.T.wristL, c.T.wristR, 0.5), { r: 0.21, k: 1.7 }) };
});

/* Réf. : F. Pichereau, « seiza, ryote dori, kokyu hoo », 3,1 à 4,4 s. Ici seulement, on est vraiment de face.
   Les mains se rejoignent à mi-distance, à hauteur du plexus, bras à demi tendus. */
scene("att-ryote-zagi", "Ryôte-dori en seiza : face à face, genoux proches. Les mains se rejoignent à mi-distance, à hauteur du plexus ; les tiennes ouvertes, pouces en haut, les siennes par-dessus, coudes un peu ouverts", () => {
  const T = seiza(person("T", 0.96, 0, 180, { lean: 6 }));
  T.armL = offer(T.b(0.38, 0.16, 0.60), [-1, 0.12, 0]);
  T.armR = offer(T.b(0.38, -0.16, 0.60), [-1, 0.12, 0]);
  const U = seiza(person("U", 0, 0, 0, { lean: 14 }));
  U.armR = hold("L", { pole: [-0.1, 0.3, 1] });
  U.armL = hold("R", { pole: [-0.1, 0.3, 1] });
  return { figs: [T, U], cam: { az: 225, el: 30 }, zoom: loupe((c) => mix(c.T.wristL, c.T.wristR, 0.5), { r: 0.21, k: 1.7 }) };
});

/* ================= PRISES ================= */

/* Uke cassé vers l'avant, debout, tourné vers +x. */
function bent(x, z, o = {}) {
  const U = person("U", x, z, 0, { y: o.y ?? 0.84, pitch: o.pitch ?? 60, lean: o.lean ?? 50, head: { pitch: o.head ?? -10 } });
  U.legL = { to: U.b(0.10, 0.16, 0.08), foot: 10 };
  U.legR = { to: U.b(-0.22, -0.14, 0.08), foot: -20 };
  return U;
}

/* Ikkyô : la main droite sur le poignet, posée par-dessus, la gauche sur le coude, paume dessus. */
function ikkyoHands(T) {
  T.armR = grip("U", "wristR", "ER", 0.10, { over: [0, 1, 0.15], fingers: [0.8, 0, 0.5], pole: [-0.4, -0.3, 1] });
  T.armR.maxBend = 100;
  T.armL = grip("U", "ER", "SR", 0.03, { r: 0.048, over: [0, 1, 0], fingers: [0.8, 0, 0.5], pole: [-0.4, -0.3, 1] });
  T.armL.maxBend = 100;
}

/* Réf. : C. Tissier, « yokomen uchi ikkyo omote », 23,5 à 25,5 s (démonstration lente) et « shomen uchi ikkyo
   omote », 3,3 à 3,7 s. Tori debout et droit, bras presque tendus vers le bas ; uke cassé à côté de lui. */
scene("ikkyo", "Ikkyô : tu restes droit, uke est cassé à hauteur de tes hanches. Ta main droite sur son poignet, posée par-dessus, contre ta hanche ; ta main gauche sur son coude, paume dessus, qui le pousse vers sa tête", () => {
  const T = hanmi(person("T", 0, 0, 0, { y: 0.90, lean: 8 }), "L", { len: 0.50, turn: 8 });
  const U = bent(0, -0.56);
  U.armR = { to: [0.20, 0.90, 0.10], poleW: [0.5, 1, 0], palm: [-0.3, 1, 0.2], pose: "relax" };
  U.armL = { to: U.b(0.52, 0.16, 0.30), pole: [0, 0, 1] };
  ikkyoHands(T);
  return {
    figs: [T, U], cam: { az: 80, el: 16 },
    arrows: [(c) => [add(c.U.ER, [0, 0.20, 0]), add(c.U.ER, [0.14, 0.10, -0.06]), add(c.U.SR, [0.16, -0.02, -0.04])]],
    zoom: loupe((c) => mix(c.U.wristR, c.U.ER, 0.5), { r: 0.21, k: 1.7 })
  };
});

/* Réf. : C. Tissier, « suwari waza shomen uchi ikkyo », 8,8 s. */
scene("ikkyo-suwari", "Ikkyô à genoux : même contrôle. Ta main droite sur son poignet, posée par-dessus ; ta main gauche sur son coude ; tu avances sur les genoux", () => {
  const T = kiza(person("T", 0, 0, 0, { lean: 10 }), "L", { rise: 0.45, turn: 10 });
  const U = kiza(person("U", -0.05, -0.56, 0, { lean: 40, head: { pitch: -10 } }), null, { y: 0.34, back: 0.34 });
  U.pitch = 62;
  U.armR = { to: [0.20, 0.46, 0.10], poleW: [0.5, 1, 0], palm: [-0.3, 1, 0.2], pose: "relax" };
  U.armL = { to: U.b(0.50, 0.14, 0.05), pole: [0, 0, 1] };
  ikkyoHands(T);
  return {
    figs: [T, U], cam: { az: 70, el: 20 },
    arrows: [(c) => [add(c.U.ER, [0, 0.20, 0]), add(c.U.ER, [0.14, 0.10, -0.06]), add(c.U.SR, [0.16, -0.02, -0.04])]],
    zoom: loupe((c) => mix(c.U.wristR, c.U.ER, 0.5), { r: 0.21, k: 1.7 })
  };
});

/* Nikyô ura : la main droite d'uke est plaquée dans le creux de l'épaule droite de tori (même côté), paume
   vers lui, doigts vers l'extérieur ; la main droite de tori la recouvre, avant-bras vertical, coude bas ;
   la main gauche vient par-dessus saisir le poignet, avant-bras en travers de la poitrine. */
function nikyoHands(T, U) {
  U.armR = { to: (c) => add(c.T.SR, [-0.088, -0.045, 0.06]), poleW: [1, -1, 0.3], hand: [0, 0.1, -1], palm: [1, 0, 0], pose: "open", bent: true };
  T.armR = press("U", (c) => add(c.U.palmR, mul(c.U.hnR, -0.018)), (c) => mul(c.U.hnR, -1), { fingers: [0, 1, -0.35], along: 0.055, part: "hand_palmR", poleW: [-0.4, -1, -0.3] });
  T.armR.bent = true;
  T.armL = grip("U", "wristR", "ER", 0.20, { over: [-1, 0.25, 0], fingers: [0, 0, -1], pole: [0.2, -0.2, 1] });
}

/* Réf. : C. Tissier, « shomen uchi nikyo ura », 20,4 à 21,6 s. Tori debout, côté droit vers uke ; uke un
   genou au sol, main libre au tapis. */
scene("nikyo", "Nikyô (ura) : sa main plaquée dans le creux de ton épaule du même côté, tenue par ta main droite, coude bas ; ta main gauche vient par-dessus sur son poignet et coupe vers son centre. Son bras fait un Z", () => {
  const T = hanmi(person("T", 0.98, 0.34, 180, { y: 0.84, lean: 16 }), "R", { len: 0.62, turn: 26 });
  const U = kiza(person("U", 0.30, 0, 0, { lean: 22, head: { pitch: 18 } }), "R", { turn: 12, rise: 0.7 });
  nikyoHands(T, U);
  U.armL = { to: U.b(0.22, 0.26, 0.42), pole: [-0.4, -0.2, 1] };
  return {
    figs: [T, U], cam: { az: 285, el: 30 },
    arrows: [(c) => [add(c.U.wristR, [-0.10, 0.10, 0.10]), add(c.U.wristR, [-0.22, -0.04, 0.10]), add(c.U.ER, [-0.20, -0.16, 0.06])]],
    zoom: loupe((c) => add(c.T.SR, [-0.08, -0.06, 0.04]), { r: 0.17, k: 2.0 })
  };
});

/* Réf. : F. Pichereau, « suwari waza shomen uchi nikyo », 46,6 à 48,6 s (gros plan 47,2 à 48,4 s). */
scene("nikyo-suwari", "Nikyô à genoux : sa main plaquée dans le creux de ton épaule du même côté, tenue par ta main droite ; ta main gauche par-dessus sur son poignet ; tu coupes vers son centre", () => {
  const T = kiza(person("T", 0.98, 0.32, 180, { lean: 12 }), "R", { rise: 0.7, turn: 26 });
  const U = kiza(person("U", 0.24, 0, 0, { y: 0.36, lean: 46, head: { pitch: 10 } }), "R", { turn: 12 });
  nikyoHands(T, U);
  U.armL = { to: U.b(0.30, 0.26, 0.26), pole: [-0.4, -0.2, 1] };
  return {
    figs: [T, U], cam: { az: 285, el: 30 },
    arrows: [(c) => [add(c.U.wristR, [-0.10, 0.10, 0.10]), add(c.U.wristR, [-0.22, -0.04, 0.10]), add(c.U.ER, [-0.20, -0.14, 0.06])]],
    zoom: loupe((c) => add(c.T.SR, [-0.08, -0.06, 0.04]), { r: 0.17, k: 2.0 })
  };
});

/* Sankyô (fin de la forme omote) : la main droite de tori tient la main d'uke, paume contre paume, comme
   une poignée de main, les doigts d'uke dépassent vers le haut ; le bras gauche pèse sur le coude. */
function sankyoHands(T) {
  T.armR = grip("U", "wristR", "knuckR", 0.62, { r: 0.034, over: (c) => c.U.hnR, fingers: [0.2, 0, -1], pole: [-0.2, -0.3, 1] });
  T.armL = press("U", (c) => add(c.U.ER, [0, 0.05, 0]), [-0.2, 1, 0.1], { fingers: [1, -0.1, -0.3], part: "uarmR", pose: "cup", pole: [-0.2, 0.3, 1] });
  T.armL.maxBend = 95;
}

/* Réf. : C. Tissier, « shomen uchi sankyo omote », 6,2 à 6,8 s ; F. Pichereau, « katate dori sankyo », 9,5 à 10,2 s. */
scene("sankyo", "Sankyô : même placement qu'ikkyô. Ta main droite tient sa main vrillée devant ta poitrine, ses doigts dépassent vers le haut ; son coude monte, ton bras gauche pèse dessus", () => {
  const T = hanmi(person("T", 0, 0, 0, { y: 0.90, lean: 6 }), "L", { len: 0.50, turn: 8 });
  const U = bent(0.02, -0.48, { pitch: 55, lean: 45 });
  U.armR = { to: [0.24, 1.12, -0.06], poleW: [0.8, 1, 0], hand: [0, 1, 0], palm: [1, 0, -0.2], pose: "open", bent: true };
  U.armL = { to: U.b(0.52, 0.16, 0.30), pole: [0, 0, 1] };
  sankyoHands(T);
  return {
    figs: [T, U], cam: { az: 80, el: 20 },
    arrows: [(c) => [add(c.U.ER, [0.02, 0.18, 0]), add(c.U.ER, [0.20, 0.12, -0.04]), add(c.U.SR, [0.22, -0.02, -0.02])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.15, k: 2.2 })
  };
});

/* Réf. : F. Pichereau, « suwari waza shomen uchi sankyo », 8,8 s. */
scene("sankyo-suwari", "Sankyô à genoux : ta main droite tient sa main vrillée devant ta poitrine, ses doigts dépassent vers le haut ; son coude monte, ton bras gauche pèse dessus", () => {
  const T = kiza(person("T", 0, 0, 0, { lean: 6 }), "L", { rise: 0.6, turn: 10 });
  const U = kiza(person("U", -0.03, -0.48, 0, { lean: 40, head: { pitch: -10 } }), null, { y: 0.34, back: 0.34 });
  U.pitch = 58;
  U.armR = { to: [0.22, 0.74, -0.06], poleW: [0.8, 1, 0], hand: [0, 1, 0], palm: [1, 0, -0.2], pose: "open", bent: true };
  U.armL = { to: U.b(0.48, 0.14, 0.05), pole: [0, 0, 1] };
  sankyoHands(T);
  return {
    figs: [T, U], cam: { az: 80, el: 20 },
    arrows: [(c) => [add(c.U.ER, [0.02, 0.18, 0]), add(c.U.ER, [0.20, 0.12, -0.04]), add(c.U.SR, [0.22, -0.02, -0.02])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.15, k: 2.2 })
  };
});

/* Kote-gaeshi : la main gauche de tori tient la main droite d'uke, doigts autour de la base de son pouce
   (côté paume), pouce sur le dos de sa main ; la main droite se pose sur le dos de ses doigts et les
   rabat vers lui, puis vers l'extérieur et le bas. */
function koteHands(T, U, at) {
  U.armR = { to: at, pole: [0.5, -1, 0.3], hand: [-0.85, 0.40, 0.30], palm: [-0.4, -0.85, -0.2], pose: "blade", bent: true };
  T.armL = grip("U", "wristR", "knuckR", 0.50, { r: 0.032, over: (c) => add(c.U.htR, mul(c.U.hnR, -0.35)), fingers: DOWN, pole: [0.2, -1, 0.3] });
  /* la main droite vient par-dessus coiffer le bout des doigts d'uke : le dos de sa main, avec le pouce de
     tori, reste visible */
  T.armR = press("U", (c) => add(add(c.U.wristR, mul(c.U.hdR, 0.15)), mul(c.U.hnR, -0.016)), (c) => mul(c.U.hnR, -1), { fingers: (c) => c.U.hdR, along: 0.04, part: "hand_palmR", pose: "cup", pole: [0.2, 1, 0.5] });
  T.armR.maxBend = 85;
}

/* Réf. : F. Pichereau, « katate dori kote gaeshi », 8,0 à 9,3 s ; C. Tissier, « chudan tsuki kote gaeshi », 3,6 s.
   Tori face à uke, un peu à l'extérieur du bras tenu ; il avance le pied avant en coupant. */
scene("kote", "Kote-gaeshi : ta main gauche tient sa main droite, doigts à la base de son pouce, ton pouce sur le dos de sa main ; ta main droite se pose sur ses doigts et les rabat vers lui, puis vers l'extérieur", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.80, lean: -10, side: -12, twist: -25, head: { pitch: -6 } }), "R", { len: 0.50, turn: 10 });
  U.armL = { to: U.b(0.10, 0.34, 1.02) };
  const T = hanmi(person("T", 0.84, 0.36, 165, { y: 0.90, lean: 6 }), "R", { len: 0.50, turn: 18 });
  koteHands(T, U, [0.36, 1.12, 0.26]);
  return {
    figs: [T, U], cam: { az: 290, el: 20 },
    arrows: [(c) => [add(c.U.handR, [0.02, 0.14, 0]), add(c.U.handR, [-0.16, 0.12, 0.26]), add(c.U.handR, [-0.34, -0.36, 0.36])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.15, k: 2.2 })
  };
});

/* Réf. : F. Pichereau, « suwari waza shomen uchi kote gaeshi », 7,7 et 17,0 s. */
scene("kote-suwari", "Kote-gaeshi à genoux : ta main gauche tient sa main droite, ton pouce sur le dos de sa main ; ta main droite se pose sur ses doigts et les rabat vers lui, puis vers l'extérieur", () => {
  const U = kiza(person("U", 0, 0, 0, { lean: -8, side: -12, twist: -25, head: { pitch: -6 } }), "R", { rise: 0.8, turn: 10 });
  U.armL = { to: U.b(0.10, 0.34, 0.62) };
  const T = kiza(person("T", 0.84, 0.36, 165, { lean: 6 }), "R", { rise: 0.3, turn: 18 });
  koteHands(T, U, [0.36, 0.76, 0.26]);
  return {
    figs: [T, U], cam: { az: 290, el: 20 },
    arrows: [(c) => [add(c.U.handR, [0.02, 0.14, 0]), add(c.U.handR, [-0.16, 0.12, 0.26]), add(c.U.handR, [-0.34, -0.30, 0.36])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.15, k: 2.2 })
  };
});

/* Shihô-nage : les deux mains de tori tiennent le poignet d'uke l'une contre l'autre, comme une poignée
   de sabre, pouces dessus. */
function shihoHands(T) {
  T.armR = grip("U", "wristR", "ER", 0.06, { over: [0.2, 0.7, -1], fingers: DOWN, pole: [0, -1, 0.5], slide: 50 });
  T.armL = grip("U", "wristR", "ER", 0.36, { over: [0.2, 0.7, 1], fingers: DOWN, pole: [0, -1, 0.5], slide: 50 });
  T.armR.maxBend = 82; T.armL.maxBend = 82;
}

/* Réf. : F. Pichereau, « ryote dori shihoo nage », 8,8 à 11,0 s. Après le pivot sous le bras, tori fait face
   à uke, un peu du côté du bras tenu, pied gauche devant ; la main d'uke est ramenée derrière son épaule,
   coude pointé vers tori, et tori coupe devant lui comme avec un sabre. */
scene("shiho", "Shihô-nage : après le pivot tu lui fais face. Tes deux mains tiennent son poignet l'une contre l'autre, comme une poignée de sabre ; sa main ramenée derrière son épaule, tu coupes", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -20, head: { pitch: -8 } }), "R", { len: 0.46, turn: 6 });
  U.armR = { to: (c, j) => add(j.SR, [0.06, 0.13, 0.06]), pole: [1, 1, 0.3], hand: [-0.8, -0.3, -0.3], pose: "relax", bent: true };
  const T = hanmi(person("T", 0.56, 0.18, 180, { y: 0.86, lean: 14 }), "L", { len: 0.62, turn: 6 });
  shihoHands(T);
  return {
    figs: [T, U], cam: { az: -20, el: 24 },
    arrows: [(c) => [add(c.U.wristR, [0.10, 0.14, 0.06]), add(c.U.wristR, [-0.12, 0.18, 0.06]), add(c.U.wristR, [-0.30, -0.42, 0.06])]],
    zoom: loupe((c) => add(c.U.wristR, [0.05, 0.02, 0]), { r: 0.15, k: 2.2 })
  };
});

/* Réf. : F. Pichereau, « hanmi hantachi katate dori shihoo nage », 8,4 à 9,4 s et 13,4 à 13,8 s. */
scene("shiho-hanmi", "Shihô-nage, toi à genoux : après le pivot sous son bras tu lui fais face. Tes deux mains sur son poignet, comme une poignée de sabre ; sa main ramenée derrière son épaule, tu coupes", () => {
  /* uke a le pied gauche devant : sa jambe droite, du côté de tori, est en arrière et laisse la place */
  const U = hanmi(person("U", 0, 0, 0, { y: 0.58, lean: -38, head: { pitch: -6 } }), "L", { len: 0.60, turn: 6, wid: 0.24 });
  U.armR = { to: (c, j) => add(j.SR, [0.06, 0.11, 0.06]), pole: [1, 1, 0.3], hand: [-0.8, -0.3, -0.3], pose: "relax", bent: true };
  const T = kneeUp(person("T", 0.41, 0.27, 180, { lean: 14 }), "L", { rise: 0.95, turn: 6 });
  shihoHands(T);
  return {
    figs: [T, U], cam: { az: 340, el: 24 },
    arrows: [(c) => [add(c.U.wristR, [0.10, 0.14, 0.06]), add(c.U.wristR, [-0.12, 0.18, 0.06]), add(c.U.wristR, [-0.30, -0.36, 0.06])]],
    zoom: loupe((c) => add(c.U.wristR, [0.05, 0.02, 0]), { r: 0.15, k: 2.2 })
  };
});

/* Réf. : C. Tissier, « katate dori tenchi nage », 8,2 à 10,0 s et « yokomen uchi tenchi nage », 3,2 à 3,7 s.
   Tori entre tout contre uke. Main « terre » : bras tendu vers le bas le long de sa propre hanche, doigts
   écartés vers le sol ; main « ciel » : monte entre les deux jusqu'au-dessus de l'épaule d'uke, doigts
   vers le haut, coude bas. */
scene("tenchi", "Tenchi-nage : tu entres tout près d'uke. Main « terre » : bras tendu le long de ta hanche, doigts écartés vers le sol ; main « ciel » : elle monte devant sa poitrine jusqu'au-dessus de son épaule, doigts vers le haut. Il tient toujours tes deux poignets", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -22, side: -16, head: { pitch: -8 } }), "R", { len: 0.44, turn: 6 });
  const T = hanmi(person("T", 0.34, 0.42, 143, { y: 0.82, lean: 14 }), "R", { len: 0.66, turn: 12 });
  T.armL = { to: [0.07, 0.76, 0.50], pole: [-0.6, 0.1, 1], hand: [-0.12, -1, 0.08], palm: [0.8, 0, 0.6], pose: "spread" };
  T.armR = { to: [-0.07, 1.57, -0.02], pole: [0.3, -1, 0.4], hand: [-0.35, 0.93, -0.1], palm: [-0.7, -0.2, 0.7], pose: "spread" };
  U.armR = grip("T", "wristL", "EL", 0.12, { over: [-1, 0, -0.2], fingers: [0, 0, 1], pole: [0, -0.3, 1] });
  U.armR.maxBend = 80;
  U.armL = grip("T", "wristR", "ER", 0.12, { over: [-1, 0.2, -0.4], pole: [0, -1, 0.2], slide: 60 });
  U.armL.maxBend = 80;
  return {
    figs: [T, U], cam: { az: 300, el: 36 },
    arrows: [
      (c) => [add(c.T.ER, [0.06, 0.02, -0.10]), add(c.T.handR, [0.0, 0.22, -0.08])],
      (c) => [add(c.T.EL, [0.0, -0.02, 0.14]), add(c.T.handL, [-0.04, -0.24, 0.10])]
    ],
    zoom: [loupe((c) => c.T.wristL, { r: 0.13 }), loupe((c) => c.T.wristR, { r: 0.13 })]
  };
});

/* Réf. : F. Pichereau, « shomen uchi irimi nage », 6,6 à 7,2 s (gros plans image par image).
   Tori et uke sont hanche contre hanche, tournés en sens opposés ; uke est cassé vers l'arrière, la tête
   DEVANT l'épaule droite de tori. La main gauche de tori tient sa nuque : le coude gauche part devant la
   poitrine, l'avant-bras revient vers l'épaule droite (un bras ne traverse pas la poitrine). Le bras droit
   monte tout près de son visage, en arc au-dessus de sa tête, puis coupe vers l'avant.
   Vu de trois quarts face, du côté gauche de tori : chaque bras se voit partir de son épaule. */
scene("irimi", "Irimi-nage : hanche contre hanche, tournés en sens opposés, sa tête devant ton épaule droite. Ta main gauche tient sa nuque : coude devant ta poitrine, avant-bras replié vers ton épaule droite. Ton bras droit monte contre son visage, en arc au-dessus de sa tête, puis coupe devant toi en avançant", () => {
  const U = hanmi(person("U", 0.31, 0.50, 180, { y: 0.80, lean: -20, side: -15, head: { pitch: -12, roll: -8 } }), "R", { len: 0.44, turn: 0, wid: 0.2 });
  U.armR = { to: [0.12, 0.84, 0.34] };
  U.armL = { to: [0.30, 0.82, 0.84], pole: [0.3, -0.3, 1], pose: "relax" };
  const T = hanmi(person("T", 0.30, 0.0, 0, { y: 0.84, lean: 2, twist: -12, head: { yaw: 4 } }), "R", { len: 0.84, turn: 0, wid: 0.36 });
  T.armR = { to: (c) => add(c.T.SR, [0.20, 0.47, 0.17]), pole: [-0.6, 0.6, -0.5], hand: [0.7, 0.35, 0.6], palm: [0.4, -0.9, 0], pose: "spread" };
  T.armL = press("U", (c) => add(c.U.N, [0.055, 0.03, -0.01]), [1, -0.2, -0.2], { fingers: [0, 0.15, 1], along: 0.05, part: "neck", pose: "cup", pole: [1, -0.25, 0.1] });
  return {
    figs: [T, U], cam: { az: 106, el: 26 },
    arrows: [(c) => [add(c.T.handR, [0.06, 0.07, 0.02]), add(c.T.handR, [0.30, 0.0, 0.06]), add(c.T.handR, [0.42, -0.30, 0.08])]],
    zoom: loupe((c) => add(c.U.N, [0.05, 0.04, -0.04]), { r: 0.17, k: 1.9 })
  };
});

/* Kaiten-nage : la main libre (droite) sur la nuque, paume vers le bas ; la main qui était saisie (gauche)
   tient le poignet d'uke, le monte à la verticale dans son dos et le pousse vers l'avant. */
function kaitenHands(T) {
  T.armL = grip("U", "wristR", "ER", 0.13, { over: [-1, 0, 0.25], fingers: [0, 0, -1], pole: [0.2, -0.6, 1] });
  T.armR = press("U", (c) => add(c.U.N, [0.03, 0.055, 0.02]), [0, 1, 0.2], { fingers: [-0.2, 0, -1], along: 0.02, part: "neck", pose: "cup", pole: [0.2, -0.3, 1] });
  T.armR.maxBend = 80;
}

/* Réf. : F. Pichereau, « katate dori soto kaiten nage », 10,6 à 12,4 s. Uke cassé, tête en bas ; tori, à
   son flanc, en garde large et basse. */
scene("kaiten", "Kaiten-nage : ta main droite sur sa nuque, paume vers le bas ; ta main gauche tient son poignet, le monte à la verticale dans son dos, puis le pousse vers l'avant", () => {
  const U = bent(0, 0, { y: 0.86, pitch: 50, lean: 44, head: 14 });
  U.armR = { to: [0.42, 1.38, 0.14], poleW: [0, 0.2, 1], pose: "relax" };
  U.armL = { to: U.b(0.46, 0.20, 0.50) };
  const T = hanmi(person("T", 0.64, 0.65, 104, { y: 0.78, lean: 30 }), "L", { len: 0.70, turn: 8 });
  kaitenHands(T);
  return {
    figs: [T, U], cam: { az: 180, el: 20 },
    arrows: [(c) => [add(c.U.wristR, [0.02, 0.18, 0]), add(c.U.wristR, [0.32, 0.14, -0.04]), add(c.U.Hc, [0.40, -0.10, 0])]],
    zoom: loupe((c) => add(c.U.N, [0.03, 0.06, 0]), { r: 0.15, k: 2.0 })
  };
});

/* Réf. : F. Pichereau, « hanmi hantachi katate dori soto kaiten nage », 15,4 s. */
scene("kaiten-hanmi", "Kaiten-nage, toi à genoux : ta main droite sur sa nuque, paume vers le bas ; ta main gauche monte son poignet à la verticale dans son dos, puis le pousse vers l'avant", () => {
  const U = bent(0, 0, { y: 0.74, pitch: 62, lean: 50, head: 14 });
  U.legL = { to: U.b(0.16, 0.18, 0.08), foot: 10 };
  U.legR = { to: U.b(-0.34, -0.16, 0.08), foot: -20 };
  U.armR = { to: [0.42, 1.12, 0.12], poleW: [0, 0.2, 1], pose: "relax" };
  U.armL = { to: U.b(0.46, 0.20, 0.30) };
  const T = kneeUp(person("T", 0.64, 0.60, 104, { lean: 24 }), "L", { rise: 0.85, turn: 8 });
  kaitenHands(T);
  return {
    figs: [T, U], cam: { az: 180, el: 16 },
    arrows: [(c) => [add(c.U.wristR, [0.02, 0.18, 0]), add(c.U.wristR, [0.32, 0.14, -0.04]), add(c.U.Hc, [0.40, -0.10, 0])]],
    zoom: loupe((c) => add(c.U.N, [0.03, 0.06, 0]), { r: 0.15, k: 2.0 })
  };
});

/* Réf. : F. Pichereau, « katate dori kokyu nage », 7,0 à 8,8 s. Après le tenkan, tori et uke sont côte à
   côte ; la main saisie, ouverte, doigts écartés, s'étend devant puis coupe vers l'avant et le bas. */
scene("kokyunage", "Kokyû-nage : après le tenkan, côte à côte. Ta main saisie reste ouverte, doigts écartés : elle s'étend loin devant puis coupe vers le bas ; uke, qui tient toujours ton poignet, roule vers l'avant", () => {
  const T = hanmi(person("T", 0, 0, 0, { y: 0.76, lean: 30 }), "L", { len: 0.86, turn: 10 });
  T.armL = { to: T.b(0.58, 0.12, 0.76), pole: [-0.2, 0.3, 1], hand: [0.8, -0.6, 0], palm: [-0.5, -0.8, 0.2], pose: "spread" };
  T.armR = { to: T.b(0.06, -0.28, 0.78) };
  const U = bent(-0.33, -0.46, { y: 0.78, pitch: 56, lean: 50, head: 22 });
  U.armR = grip("T", "wristL", "EL", 0.12, { over: [0, 0.2, -1], fingers: [0.75, 0.64, 0], pole: [0, 0.3, 1] });
  U.armR.maxBend = 75;
  U.armL = { to: U.b(0.48, 0.18, 0.20) };
  return {
    figs: [T, U], cam: { az: 70, el: 26 },
    arrows: [(c) => [add(c.T.EL, [0, 0.20, 0]), add(c.T.handL, [0.10, 0.18, 0]), add(c.T.handL, [0.34, -0.26, 0])]],
    zoom: loupe((c) => c.T.wristL, { r: 0.14 })
  };
});

/* Réf. : F. Pichereau, « katate ryote dori ude kime nage », 10,0 à 10,7 s. Tori est devant uke, tourné comme
   lui ; sa main droite tient le poignet droit d'uke, haut devant son visage ; son bras gauche (celui qui
   était saisi) est tendu vers l'avant sous le coude d'uke ; il avance le pied gauche et étend les bras. */
scene("udekime", "Ude kime-nage : ta main droite tient son poignet droit, haut devant ton visage ; ton épaule gauche est sous son bras, ton bras gauche tendu sous son coude : son bras verrouillé repose dessus. Tu avances et tu étends les deux bras vers l'avant", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.92, lean: 10, side: -8 }), "R", { len: 0.40, turn: 4 });
  U.armR = { to: [0.52, 1.515, 0.51], poleW: [0, 1, 0], palm: [0, 1, 0], pose: "relax" };
  U.armL = { to: U.b(0.12, 0.24, 0.95) };
  /* tori est contre le flanc droit d'uke, l'épaule gauche engagée sous son bras : le poignet tenu arrive devant son épaule droite */
  const T = hanmi(person("T", 0.20, 0.55, 0, { y: 0.85, lean: 8 }), "L", { len: 0.74, turn: 6 });
  T.armR = grip("U", "wristR", "ER", 0.10, { over: [0.1, -0.2, 1], fingers: UP, pole: [0, -1, 0.5] });
  T.armR.maxBend = 75;
  T.armL = { to: [0.70, 1.36, 0.22], poleW: [0, -1, 0], hand: [1, 0.05, -0.1], palm: [0, -1, 0.3], pose: "blade" };
  return {
    figs: [T, U], cam: { az: 100, el: 28 },
    arrows: [(c) => [add(c.T.EL, [0, 0.16, -0.04]), add(c.T.handL, [0.24, 0.10, -0.06])]],
    zoom: loupe((c) => c.U.wristR, { r: 0.14 })
  };
});

/* Réf. : F. Pichereau, « seiza, ryote dori, kokyu hoo », 4,8 à 5,6 s. Les deux tranchants de tori montent,
   doigts vers le haut, jusqu'aux épaules d'uke, dont les coudes se soulèvent. */
scene("kokyuho", "Kokyû-hô : tes deux mains montent depuis le centre, doigts vers le haut, tranchants vers lui, jusqu'à ses épaules ; ses coudes se soulèvent, il bascule sur le côté", () => {
  const T = seiza(person("T", 0, 0, 0, { y: 0.37, lean: 14 }));
  const U = seiza(person("U", 0.92, 0, 180, { lean: -14, side: 10 }));
  T.armL = { to: [0.56, 0.86, -0.15], pole: LOW, hand: [0.5, 0.86, 0], palm: [0, 0, 1], pose: "blade" };
  T.armR = { to: [0.56, 0.84, 0.15], pole: LOW, hand: [0.5, 0.86, 0], palm: [0, 0, -1], pose: "blade" };
  U.armL = grip("T", "wristR", "ER", 0.14, { over: [0.2, 0, 1], fingers: [-1, 0.4, 0], pole: [0, 0.6, 1] });
  U.armR = grip("T", "wristL", "EL", 0.14, { over: [0.2, 0, -1], fingers: [-1, 0.4, 0], pole: [0, 0.6, 1] });
  return {
    figs: [T, U], cam: { az: 60, el: 30 },
    arrows: [(c) => [add(c.T.handR, [-0.05, 0.16, 0.05]), add(c.U.Hc, [-0.05, 0.3, 0.1]), add(c.U.Hc, [0.35, 0.05, 0.3])]],
    zoom: loupe((c) => c.T.wristR, { r: 0.14 })
  };
});

/* ================= FINALES (immobilisations) ================= */

function prone() {
  const U = person("U", 0, 0, 0, { y: 0.12, pitch: 90, head: { yaw: 80, pitch: -10 } });
  U.legL = { to: [-0.905, 0.07, -0.13], foot: "back" };
  U.legR = { to: [-0.905, 0.07, 0.13], foot: "back" };
  U.armL = { to: [0.36, 0.05, -0.42], pole: [0, 1, 0], palm: DOWN };
  return U;
}

/* Réf. : C. Tissier, « yokomen uchi ikkyo omote », 30 à 36 s. Bras d'uke à plat, paume vers le haut, un peu
   plus haut que la ligne des épaules. Tori en kiza le long du bras : genou intérieur à l'aisselle, genou
   extérieur vers le poignet, bras tendus, main gauche à plat au-dessus du coude, main droite sur le poignet. */
scene("ikkyo-osae", "Ikkyô, immobilisation : son bras à plat, paume vers le haut, un peu plus haut que l'épaule. Ton genou intérieur à son aisselle ; bras tendus, ta main gauche à plat juste au-dessus de son coude, la droite sur son poignet", () => {
  const U = prone();
  U.armR = { to: [0.58, 0.06, 0.72], pole: [0, 1, 0], palm: [0, 1, 0], pose: "relax" };
  const T = kiza(person("T", 0.10, 0.57, 0, { lean: 70 }), null, { a: 20 });
  T.armL = press("U", (c) => add(mix(c.U.ER, c.U.SR, 0.20), [0, 0.046, 0]), UP, { fingers: [1, 0, 0.25], part: "uarmR", pose: "open" });
  T.armR = press("U", (c) => add(mix(c.U.wristR, c.U.ER, 0.06), [0, 0.032, 0]), UP, { fingers: [1, 0, 0.1], part: "farmR", pose: "open" });
  T.armL.maxBend = 100; T.armR.maxBend = 100;
  return { figs: [T, U], cam: { az: 110, el: 26 }, zoom: loupe((c) => mix(c.U.wristR, c.U.ER, 0.55), { r: 0.21, k: 1.7 }) };
});

/* Réf. : C. Tissier, « shomen uchi nikyo ura », 27,6 à 30,6 s. Tori à genoux du côté du bras, tourné vers le dos
   d'uke, l'épaule d'uke entre ses genoux ; le bras d'uke est dressé contre sa poitrine, le poignet pris
   dans le creux de son coude gauche (côté pieds d'uke), sa main droite au coude d'uke. */
scene("nikyo-osae", "Nikyô, immobilisation : son épaule entre tes genoux, son bras dressé contre ta poitrine. Son poignet est pris dans le creux de ton coude, ton autre main ramène son coude contre toi ; tu tournes le buste vers sa tête", () => {
  const U = prone();
  U.armR = { to: [0.44, 0.62, 0.34], pole: [0, 0, 1], pose: "relax" };
  const T = kiza(person("T", 0.47, 0.66, 90, { lean: 22, twist: -20 }), null, { a: 16 });
  T.armL = { to: (c, j) => add(j.N, [0.10, -0.13, -0.13]), poleW: [-0.3, -1, -0.8], hand: [1, 0.3, 0], palm: [0, 0, 1], pose: "relax" };
  T.armR = press("U", (c) => add(c.U.ER, [0.035, 0, -0.035]), [1, 0, -1], { fingers: [-0.6, 0.1, -0.8], part: "uarmR", pose: "cup", pole: [0, -0.6, 1] });
  T.armR.maxBend = 85;
  return {
    figs: [T, U], cam: { az: 170, el: 22 },
    arrows: [(c) => [add(c.T.N, [-0.05, 0.24, 0]), add(c.T.N, [0.2, 0.32, 0]), add(c.T.N, [0.4, 0.12, 0])]],
    zoom: loupe((c) => add(c.U.ER, [0, 0.10, 0.02]), { r: 0.19, k: 1.8 })
  };
});

/* Réf. : C. Tissier, « shomen uchi sankyo omote », 10,0 à 12,0 s. */
scene("sankyo-osae", "Sankyô, immobilisation : son bras dressé, sa main tenue vrillée contre ta poitrine, ton autre main, en tranchant, sur son coude", () => {
  const U = prone();
  U.armR = { to: (c) => add(c.T.N, [-0.06, -0.20, -0.16]), pole: [0, 0, 1], hand: [0, 1, 0.2], palm: [1, 0, 0], pose: "open", bent: true };
  const T = kiza(person("T", 0.47, 0.66, 90, { lean: 34, twist: -15 }), null, { a: 16 });
  T.armR = grip("U", "wristR", "knuckR", 0.62, { r: 0.034, over: (c) => c.U.hnR, fingers: [-1, 0, 0], pole: [0, -0.6, 1] });
  T.armR.maxBend = 80;
  T.armL = press("U", (c) => add(c.U.ER, [0, 0, -0.05]), [0, 0.2, -1], { fingers: [0.9, -0.3, 0], part: "uarmR", pose: "blade", pole: [0, -0.6, 1] });
  T.armL.maxBend = 80;
  return {
    figs: [T, U], cam: { az: 170, el: 26 },
    arrows: [(c) => [add(c.T.N, [-0.05, 0.24, 0]), add(c.T.N, [0.2, 0.32, 0]), add(c.T.N, [0.4, 0.12, 0])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.16, k: 2.0 })
  };
});

/* Réf. : F. Pichereau, « katate dori kote gaeshi », 10,4 à 14,6 s et « chudan tsuki kote gaeshi », 8,8 s.
   Uke retourné sur le ventre ; tori à genoux contre son épaule, bras d'uke vertical, une main sur le coude,
   l'autre sur la main pliée, paume vers le bas. */
scene("kote-osae", "Kote-gaeshi, immobilisation : uke retourné sur le ventre, son bras dressé à la verticale. Ta main droite pèse sur sa main pliée, paume vers le bas, l'autre tient son coude", () => {
  const U = prone();
  U.armR = { to: [0.50, 0.60, 0.26], pole: [0, 0, 1], hand: [0.7, -0.1, -0.7], palm: [0.3, -0.9, 0.3], pose: "relax", bent: true };
  const T = kiza(person("T", 0.80, 0.56, 140, { lean: 24 }), null, { a: 16, rise: 0.25 });
  T.armR = press("U", (c) => add(c.U.palmR, mul(c.U.hnR, -0.02)), (c) => mul(c.U.hnR, -1), { fingers: (c, j) => j.Y.f, along: 0.055, part: "hand_palmR", pose: "cup" });
  T.armR.maxBend = 90;
  T.armL = press("U", (c) => add(c.U.ER, [0.045, 0, 0.02]), [1, 0, 0.4], { fingers: [0, -0.3, -1], part: "uarmR", pose: "cup" });
  T.armL.maxBend = 90;
  return {
    figs: [T, U], cam: { az: 200, el: 24 },
    arrows: [(c) => [add(c.U.handR, [0.0, 0.32, 0.05]), add(c.U.handR, [0.0, 0.10, 0.0])]],
    zoom: loupe((c) => c.U.palmR, { r: 0.15, k: 2.0 })
  };
});

module.exports = { scenes };
