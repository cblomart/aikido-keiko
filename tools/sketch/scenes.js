"use strict";

/* Les scènes. Repère : x vers la droite, y vers le haut, z vers l'observateur.
   Orientation d'un personnage : 0 = regarde vers +x, 180 = vers -x, 90 = s'éloigne de l'observateur.
   T = tori (hakama hachuré), U = uke.
   Tout est montré sur le bras droit d'uke : il saisit ou frappe de la main droite, pied droit devant.
   Chaque position a été posée d'après des images arrêtées de vidéos de référence (Christian Tissier
   et, pour les plans plus lisibles, François Pichereau) : voir references.md. */

const { add, mix } = require("./rig.js");
const { person, hanmi, seiza, kiza, kneeUp, grab, grip, cover } = require("./pose.js");

const scenes = [];
/* Les bras restent en trait plein même du côté éloigné : ce sont eux qui font la technique. */
const scene = (id, title, build) => scenes.push({
  id, title,
  build: () => { const sc = build(); if (sc.strongArms === undefined) sc.strongArms = true; return sc; }
});

const LOW = [-0.3, -1, 0.4];          /* coude vers le bas */
const BLADE = [-0.6, 0.8, 0];         /* main ouverte, doigts vers le haut et vers le partenaire (pour qui regarde vers -x) */

/* ================= ATTAQUES ================= */

/* Réf. : F. Pichereau, « katate dori sankyo », 5,0 s. Garde opposée, chacun un pied et une main devant,
   bras presque tendus, mains à hauteur de poitrine. */
scene("att-katate", "Katate-dori : chacun en garde, un pied et une main devant ; uke saisit le poignet qui lui fait face", () => {
  const T = hanmi(person("T", 1.16, 0, 180, { y: 0.93 }), "L", { len: 0.54 });
  T.armL = { to: T.b(0.56, 0.03, 1.20), pole: LOW, hand: [-1, 0.25, 0] };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.92, lean: 4 }), "R", { len: 0.56 });
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.5] });
  return { figs: [T, U], cam: { az: 190, el: 14 } };
});

/* Réf. : F. Pichereau, « ryote dori ikyo », 5,0 s. Uke entre en fente, bras tendus. */
scene("att-ryote", "Ryôte-dori : uke entre en fente et saisit les deux poignets, une main sur chacun", () => {
  const T = hanmi(person("T", 0.93, 0, 180, { y: 0.94 }), "L", { len: 0.46, turn: 12 });
  T.armL = { to: T.b(0.40, 0.13, 1.14), pole: LOW, hand: [-1, 0.3, 0] };
  T.armR = { to: T.b(0.38, -0.13, 1.14), pole: LOW, hand: [-1, 0.3, 0] };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.86, lean: 12 }), "R", { len: 0.72, turn: 8 });
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.6] });
  U.armL = grip("T", "wristR", "ER", 0.17, { pole: [-0.2, -1, 0.6] });
  return { figs: [T, U], cam: { az: 200, el: 20 } };
});

/* Réf. : F. Pichereau, « katate ryote dori ikyo », 6,0 s. Uke presque en face, légèrement à l'extérieur
   du bras, tient l'avant-bras devant son propre centre. La main au poignet est celle du même côté que
   le bras de tori, l'autre est plus près du coude ; le pied avant d'uke est du côté de cette seconde main. */
scene("att-morote", "Morote-dori (katate ryôte-dori) : uke tient un seul avant-bras à deux mains, devant son centre", () => {
  const T = hanmi(person("T", 1.02, 0, 180, { y: 0.93, head: { yaw: 8 } }), "R", { len: 0.48 });
  T.armR = { to: T.b(0.54, -0.04, 1.08), pole: LOW, hand: [-1, 0.1, 0] };
  const U = hanmi(person("U", 0.16, -0.26, -24, { y: 0.90, lean: 6 }), "L", { len: 0.52, turn: 16 });
  U.armR = grip("T", "wristR", "ER", 0.13, { pole: [-0.2, -1, 0.5] });
  U.armL = grip("T", "wristR", "ER", 0.60, { pole: [-0.2, -1, 0.5] });
  return { figs: [T, U], cam: { az: -8, el: 20 } };
});

/* Réf. : C. Tissier, « shomen uchi ikkyo omote », 1,6 à 2,2 s. Même pied devant des deux côtés. */
scene("att-shomen", "Shômen uchi : uke avance le pied droit et frappe de haut en bas ; même pied devant, tu lèves déjà les mains", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.87, lean: 6 }), "R", { len: 0.70 });
  U.armR = { to: U.b(0.20, -0.14, 1.82), pole: [1, 0.2, 0.6], hand: [0.3, 1, 0] };
  U.armL = { to: U.b(0.10, 0.20, 0.92) };
  const T = hanmi(person("T", 1.30, 0, 180, { y: 0.90 }), "R", { len: 0.50 });
  T.armR = { to: T.b(0.40, -0.04, 1.26), pole: LOW, hand: BLADE };
  T.armL = { to: T.b(0.28, 0.10, 1.02), pole: LOW, hand: [-0.8, 0.5, 0] };
  return {
    figs: [T, U], cam: { az: 20, el: 12 },
    arrows: [(c) => [add(c.U.handR, [0.06, 0.04, 0]), [0.74, 1.95, 0.1], add(c.T.Hc, [-0.13, 0.17, 0])]]
  };
});

/* Réf. : C. Tissier, « yokomen uchi ikkyo omote », 1,0 à 3,4 s. Au moment de la frappe, pieds opposés. */
scene("att-yokomen", "Yokomen uchi : uke avance et frappe en diagonale à la tempe ; ta main avant monte à sa rencontre", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.88, lean: 5 }), "R", { len: 0.66 });
  U.armR = { to: U.b(0.04, -0.40, 1.74), pole: [-0.2, 0.1, 1], hand: [0.2, 1, 0.2] };
  U.armL = { to: U.b(0.30, 0.10, 1.00), pole: LOW };
  const T = hanmi(person("T", 1.28, 0, 180, { y: 0.92 }), "L", { len: 0.48 });
  T.armL = { to: T.b(0.38, 0.14, 1.24), pole: LOW, hand: BLADE };
  T.armR = { to: T.b(0.24, -0.10, 1.02), pole: LOW, hand: [-0.8, 0.5, 0] };
  return {
    figs: [T, U], cam: { az: 48, el: 20 },
    arrows: [(c) => [add(c.U.handR, [0.05, 0.04, 0.03]), [0.70, 1.86, 0.52], add(c.T.Hc, [-0.06, 0.03, 0.14])]]
  };
});

/* Réf. : C. Tissier, « chudan tsuki kote gaeshi », 2,2 à 2,8 s. */
scene("att-tsuki", "Chûdan tsuki : uke avance en fente et frappe du poing au ventre, l'autre poing à la hanche", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.80, lean: 10 }), "R", { len: 0.84, turn: 20 });
  U.armR = { to: U.b(0.64, -0.06, 1.06), pole: [-0.2, -1, 0.3], fist: true };
  U.armL = { to: U.b(-0.04, 0.22, 0.94), pole: [-1, 0, 0.3], fist: true };
  const T = hanmi(person("T", 1.10, 0, 180, { y: 0.93 }), "L", { len: 0.46 });
  return {
    figs: [T, U], cam: { az: 160, el: 12 },
    arrows: [(c) => [add(c.U.ER, [-0.02, 0.12, -0.02]), add(c.U.handR, [0.18, 0.08, -0.02])]]
  };
});

/* Réf. : F. Pichereau, « suwari waza ai hanmi katate dori ikyo », 5,0 à 5,5 s (même posture, ici en garde
   opposée). À genoux sur les orteils, un genou devant, bras tendus vers le bas. */
scene("att-katate-suwari", "Katate-dori à genoux : sur les orteils, un genou et une main devant, on n'est pas de face", () => {
  const T = kiza(person("T", 1.12, 0, 180), "L");
  T.armL = { to: T.b(0.50, 0.03, 0.52), pole: LOW, hand: [-1, 0.1, 0] };
  T.armR = { to: T.b(0.16, -0.20, 0.42), pole: LOW };
  const U = kiza(person("U", 0, 0, 0, { lean: 8 }), "R");
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.5] });
  U.armL = { to: U.b(0.18, 0.20, 0.42), pole: LOW };
  return { figs: [T, U], cam: { az: 190, el: 16 } };
});

/* Réf. : C. Tissier, « suwari waza shomen uchi ikkyo », 7,8 à 8,2 s ; F. Pichereau, « suwari waza shomen
   uchi nikyo », 4,5 s. Uke avance un genou en frappant, tori entre du même côté. */
scene("att-shomen-suwari", "Shômen uchi à genoux : uke avance un genou et frappe ; tu entres du même côté, mains levées", () => {
  const U = kneeUp(person("U", 0, 0, 0, { lean: 6 }), "R", { rise: 0.8, fwd: 0.38 });
  U.armR = { to: U.b(0.20, -0.14, 1.42), pole: [1, 0.2, 0.6], hand: [0.3, 1, 0] };
  U.armL = { to: U.b(0.14, 0.20, 0.52) };
  const T = kiza(person("T", 1.16, 0, 180), "R", { rise: 0.5 });
  T.armR = { to: T.b(0.38, -0.04, 0.92), pole: LOW, hand: BLADE };
  T.armL = { to: T.b(0.26, 0.10, 0.70), pole: LOW, hand: [-0.8, 0.5, 0] };
  return {
    figs: [T, U], cam: { az: 20, el: 14 },
    arrows: [(c) => [add(c.U.handR, [0.06, 0.04, 0]), [0.66, 1.55, 0.1], add(c.T.Hc, [-0.13, 0.17, 0])]]
  };
});

/* Réf. : F. Pichereau, « hanmi hantachi katate dori shihoo nage », 5,6 à 6,0 s. */
scene("att-katate-hanmi", "Katate-dori, toi à genoux et uke debout : la main offerte monte vers lui, un genou devant", () => {
  const T = kiza(person("T", 1.03, 0, 180), "L");
  T.armL = { to: T.b(0.46, 0.03, 0.98), pole: LOW, hand: [-0.9, 0.45, 0] };
  T.armR = { to: T.b(0.16, -0.20, 0.42), pole: LOW };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.92, lean: 14, head: { pitch: -12 } }), "R", { len: 0.54 });
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.5] });
  return { figs: [T, U], cam: { az: 190, el: 14 } };
});

/* Réf. : F. Pichereau, « hanmi hantachi ryote dori shihoo nage », 5,4 s. */
scene("att-ryote-hanmi", "Ryôte-dori, toi à genoux et uke debout : il descend en fente pour saisir les deux poignets, tes mains devant toi", () => {
  const T = kiza(person("T", 0.95, 0, 180), "L", { turn: 12, rise: 0.25 });
  T.armL = { to: T.b(0.36, 0.13, 0.96), pole: LOW, hand: BLADE };
  T.armR = { to: T.b(0.34, -0.13, 0.96), pole: LOW, hand: BLADE };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.80, lean: 26, head: { pitch: -14 } }), "R", { len: 0.80, turn: 8 });
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.6] });
  U.armL = grip("T", "wristR", "ER", 0.17, { pole: [-0.2, -1, 0.6] });
  return { figs: [T, U], cam: { az: 200, el: 20 } };
});

/* Réf. : F. Pichereau, « seiza, ryote dori, kokyu hoo », 3,1 s. Ici seulement, on est vraiment de face. */
scene("att-ryote-zagi", "Ryôte-dori en seiza : face à face, genoux proches, tes mains sur tes cuisses", () => {
  const T = seiza(person("T", 0.92, 0, 180));
  T.armL = { to: T.b(0.38, 0.14, 0.42), pole: LOW, hand: [-1, 0.05, 0] };
  T.armR = { to: T.b(0.38, -0.14, 0.42), pole: LOW, hand: [-1, 0.05, 0] };
  const U = seiza(person("U", 0, 0, 0, { lean: 14 }));
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.6] });
  U.armL = grip("T", "wristR", "ER", 0.17, { pole: [-0.2, -1, 0.6] });
  return { figs: [T, U], cam: { az: 200, el: 20 } };
});

/* ================= PRISES ================= */

/* Uke cassé vers l'avant, debout, tourné vers +x. */
function bent(x, z, o = {}) {
  const U = person("U", x, z, 0, { y: o.y ?? 0.84, pitch: o.pitch ?? 60, lean: o.lean ?? 50, head: { pitch: o.head ?? -10 } });
  U.legL = { to: U.b(0.10, 0.16, 0.08), foot: 10 };
  U.legR = { to: U.b(-0.22, -0.14, 0.08), foot: -20 };
  return U;
}

/* Réf. : C. Tissier, « shomen uchi ikkyo omote », 3,3 à 3,7 s et « yokomen uchi ikkyo omote », 24,5 s.
   Tori debout et droit ; uke cassé à côté de lui, tourné dans le même sens. Le bras d'uke passe devant
   les hanches de tori : poignet à la hanche, coude poussé devant, épaule d'uke plus basse que son coude. */
scene("ikkyo", "Ikkyô : tu restes droit, uke est cassé à hauteur de tes hanches ; son poignet à ta hanche, son coude poussé vers sa tête", () => {
  const T = hanmi(person("T", 0, 0, 0, { y: 0.90, lean: 8 }), "L", { len: 0.50, turn: 8 });
  const U = bent(0, -0.56);
  U.armR = { to: [0.20, 0.90, 0.10], poleW: [0.5, 1, 0] };
  U.armL = { to: U.b(0.52, 0.16, 0.30), pole: [0, 0, 1] };
  T.armR = grip("U", "wristR", "ER", 0.12, { from: [0, 1, 0.3] });
  T.armL = grip("U", "ER", "SR", 0.06, { r: 0.062, from: [0, 1, 0] });
  return {
    figs: [T, U], cam: { az: 70, el: 14 },
    arrows: [(c) => [add(c.U.ER, [0, 0.16, 0]), add(c.U.ER, [0.14, 0.06, -0.06]), add(c.U.SR, [0.16, -0.04, -0.04])]]
  };
});

/* Réf. : C. Tissier, « suwari waza shomen uchi ikkyo », 8,8 s. */
scene("ikkyo-suwari", "Ikkyô à genoux : même contrôle, tu avances sur les genoux, son coude poussé vers sa tête", () => {
  const T = kiza(person("T", 0, 0, 0, { lean: 10 }), "L", { rise: 0.45, turn: 10 });
  const U = kiza(person("U", -0.05, -0.56, 0, { lean: 40, head: { pitch: -10 } }), null, { y: 0.34, back: 0.34 });
  U.pitch = 62;
  U.armR = { to: [0.20, 0.46, 0.10], poleW: [0.5, 1, 0] };
  U.armL = { to: U.b(0.50, 0.14, 0.05), pole: [0, 0, 1] };
  T.armR = grip("U", "wristR", "ER", 0.12, { from: [0, 1, 0.3] });
  T.armL = grip("U", "ER", "SR", 0.06, { r: 0.062, from: [0, 1, 0] });
  return {
    figs: [T, U], cam: { az: 55, el: 16 },
    arrows: [(c) => [add(c.U.ER, [0, 0.16, 0]), add(c.U.ER, [0.14, 0.06, -0.06]), add(c.U.SR, [0.16, -0.04, -0.04])]]
  };
});

/* Réf. : C. Tissier, « shomen uchi nikyo ura », 20,5 à 21,5 s. Uke à genoux, son bras en Z ; sa main
   est plaquée à l'épaule avant de tori, tenue par la main droite, la gauche serre le poignet par-dessus. */
scene("nikyo", "Nikyô (ura) : sa main plaquée à ton épaule avant, son bras en Z ; coudes bas, tu coupes vers son centre", () => {
  const T = hanmi(person("T", 0.92, 0.12, 180, { y: 0.84, lean: 18 }), "L", { len: 0.74, turn: 12 });
  const U = kiza(person("U", 0.17, 0, 0, { lean: 24, head: { pitch: 14 } }), "R", { turn: 12 });
  U.armR = { to: (c) => add(c.T.SL, [-0.15, -0.05, -0.01]), pole: [0.3, -1, 0.3], hand: [1, 0.35, 0.1] };
  U.armL = { to: U.b(0.20, 0.20, 0.44), pole: LOW };
  T.armR = cover("U", "R", { pole: [0.3, -1, 0.4] });
  T.armL = grip("U", "wristR", "ER", 0.42, { pole: [0.3, -1, 0.5] });
  return {
    figs: [T, U], cam: { az: -45, el: 20 },
    arrows: [(c) => [add(c.U.wristR, [0.0, 0.05, 0.2]), add(mix(c.U.wristR, c.U.ER, 0.5), [-0.02, 0, 0.26]), add(c.U.ER, [-0.04, -0.22, 0.14])]]
  };
});

/* Réf. : F. Pichereau, « suwari waza shomen uchi nikyo », 46,6 à 48,6 s. */
scene("nikyo-suwari", "Nikyô à genoux : sa main plaquée à ton épaule avant, son bras en Z ; tu coupes vers son centre", () => {
  const T = kiza(person("T", 0.84, 0.10, 180, { lean: 12 }), "L", { rise: 0.6, turn: 12 });
  const U = kiza(person("U", 0.10, 0, 0, { y: 0.36, lean: 52, head: { pitch: 10 } }), "R", { turn: 12 });
  U.armR = { to: (c) => add(c.T.SL, [-0.15, -0.05, -0.01]), pole: [0.3, -1, 0.3], hand: [1, 0.35, 0.1] };
  U.armL = { to: U.b(0.28, 0.21, 0.19), pole: [0, 0, 1] };
  T.armR = cover("U", "R", { pole: [0.3, -1, 0.4] });
  T.armL = grip("U", "wristR", "ER", 0.42, { pole: [0.3, -1, 0.5] });
  return {
    figs: [T, U], cam: { az: -45, el: 20 },
    arrows: [(c) => [add(c.U.wristR, [0.0, 0.05, 0.2]), add(mix(c.U.wristR, c.U.ER, 0.5), [-0.02, 0, 0.26]), add(c.U.ER, [-0.04, -0.20, 0.14])]]
  };
});

/* Réf. : C. Tissier, « shomen uchi sankyo omote », 6,2 à 6,8 s ; F. Pichereau, « katate dori sankyo », 9,9 s.
   Même placement qu'ikkyô : tori droit, uke cassé à côté de lui. Mais la main d'uke, vrillée, doigts vers
   le haut, est montée devant la poitrine de tori : le coude d'uke devient le point le plus haut de son bras,
   et l'autre bras de tori pèse dessus. (Tori prend ensuite le sankyô de l'autre main pour passer devant.) */
scene("sankyo", "Sankyô : même placement qu'ikkyô, mais sa main vrillée, doigts vers le haut, est tenue devant ta poitrine ; son coude monte, ton autre bras pèse dessus", () => {
  const T = hanmi(person("T", 0, 0, 0, { y: 0.90, lean: 6 }), "L", { len: 0.50, turn: 8 });
  const U = bent(0.02, -0.48, { pitch: 55, lean: 45 });
  U.armR = { to: [0.24, 1.12, -0.06], poleW: [0.8, 1, 0], hand: [0, 1, 0] };
  U.armL = { to: U.b(0.52, 0.16, 0.30), pole: [0, 0, 1] };
  T.armR = grip("U", "wristR", "handR", 0.6, { r: 0.056, pole: [0.2, -1, 0.5] });
  T.armL = grip("U", "ER", "SR", 0.05, { r: 0.062, from: [0, 1, 0.2], pole: [0.2, -0.4, 1] });
  return {
    figs: [T, U], cam: { az: 70, el: 14 },
    arrows: [(c) => [add(c.U.ER, [0.02, 0.14, 0]), add(c.U.ER, [0.20, 0.10, -0.04]), add(c.U.SR, [0.22, -0.04, -0.02])]]
  };
});

/* Réf. : F. Pichereau, « suwari waza shomen uchi sankyo », 8,8 s. */
scene("sankyo-suwari", "Sankyô à genoux : sa main vrillée tenue devant ta poitrine, son coude monte, ton autre bras pèse dessus", () => {
  const T = kiza(person("T", 0, 0, 0, { lean: 6 }), "L", { rise: 0.6, turn: 10 });
  const U = kiza(person("U", -0.03, -0.48, 0, { lean: 40, head: { pitch: -10 } }), null, { y: 0.34, back: 0.34 });
  U.pitch = 58;
  U.armR = { to: [0.22, 0.74, -0.06], poleW: [0.8, 1, 0], hand: [0, 1, 0] };
  U.armL = { to: U.b(0.48, 0.14, 0.05), pole: [0, 0, 1] };
  T.armR = grip("U", "wristR", "handR", 0.6, { r: 0.056, pole: [0.2, -1, 0.5] });
  T.armL = grip("U", "ER", "SR", 0.05, { r: 0.062, from: [0, 1, 0.2], pole: [0.2, -0.4, 1] });
  return {
    figs: [T, U], cam: { az: 55, el: 16 },
    arrows: [(c) => [add(c.U.ER, [0.02, 0.14, 0]), add(c.U.ER, [0.20, 0.10, -0.04]), add(c.U.SR, [0.22, -0.04, -0.02])]]
  };
});

/* Réf. : F. Pichereau, « katate dori kote gaeshi », 8,8 à 9,2 s ; C. Tissier, « chudan tsuki kote gaeshi », 3,6 s.
   Tori face à uke, un peu à l'extérieur du bras tenu ; la main d'uke, repliée vers lui, est tenue à deux
   mains devant le centre de tori, puis rabattue vers l'extérieur et le bas. */
scene("kote", "Kote-gaeshi : sa main repliée vers lui, tenue à deux mains devant ton centre, puis rabattue vers l'extérieur", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.80, lean: -10, side: -12, twist: -25, head: { pitch: -6 } }), "R", { len: 0.50, turn: 10 });
  U.armR = { to: [0.36, 1.12, 0.26], pole: [0.5, -1, 0.3], hand: [-0.5, 0.6, 0.6] };
  U.armL = { to: U.b(0.10, 0.34, 1.02) };
  const T = hanmi(person("T", 0.84, 0.36, 165, { y: 0.90, lean: 6 }), "R", { len: 0.50, turn: 18 });
  T.armL = grip("U", "wristR", "ER", 0.08, { pole: [0.3, -1, 0.5] });
  T.armR = cover("U", "R", { pole: [0.3, -1, 0.5] });
  return {
    figs: [T, U], cam: { az: 10, el: 14 },
    arrows: [(c) => [add(c.U.handR, [0.02, 0.12, 0]), add(c.U.handR, [-0.16, 0.10, 0.26]), add(c.U.handR, [-0.34, -0.36, 0.36])]]
  };
});

/* Réf. : F. Pichereau, « suwari waza shomen uchi kote gaeshi », 7,7 et 17,0 s. */
scene("kote-suwari", "Kote-gaeshi à genoux : sa main repliée vers lui, tenue à deux mains devant ton centre, puis rabattue vers l'extérieur", () => {
  const U = kiza(person("U", 0, 0, 0, { lean: -8, side: -12, twist: -25, head: { pitch: -6 } }), "R", { rise: 0.8, turn: 10 });
  U.armR = { to: [0.36, 0.76, 0.26], pole: [0.5, -1, 0.3], hand: [-0.5, 0.6, 0.6] };
  U.armL = { to: U.b(0.10, 0.34, 0.62) };
  const T = kiza(person("T", 0.84, 0.36, 165, { lean: 6 }), "R", { rise: 0.3, turn: 18 });
  T.armL = grip("U", "wristR", "ER", 0.08, { pole: [0.3, -1, 0.5] });
  T.armR = cover("U", "R", { pole: [0.3, -1, 0.5] });
  return {
    figs: [T, U], cam: { az: 10, el: 16 },
    arrows: [(c) => [add(c.U.handR, [0.02, 0.12, 0]), add(c.U.handR, [-0.16, 0.10, 0.26]), add(c.U.handR, [-0.34, -0.30, 0.36])]]
  };
});

/* Réf. : F. Pichereau, « ryote dori shihoo nage », 10,0 à 10,4 s. Après le pivot sous le bras, tori fait
   face à uke, un peu du côté du bras tenu ; la main d'uke est ramenée derrière son épaule, coude vers le
   haut, et tori coupe devant lui comme avec un sabre. */
scene("shiho", "Shihô-nage : après le pivot tu lui fais face ; sa main ramenée derrière son épaule, tu coupes comme avec un sabre", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -20, head: { pitch: -8 } }), "R", { len: 0.46, turn: 6 });
  U.armR = { to: (c, j) => add(j.SR, [0.06, 0.13, 0.06]), pole: [1, 1, 0.3] };
  const T = hanmi(person("T", 0.58, 0.18, 180, { y: 0.86, lean: 14 }), "L", { len: 0.62, turn: 6 });
  T.armL = grip("U", "wristR", "ER", 0.30, { pole: [0, -1, 0.5] });
  T.armR = grip("U", "wristR", "ER", 0.06, { pole: [0, -1, 0.5] });
  return {
    figs: [T, U], cam: { az: 12, el: 12 },
    arrows: [(c) => [add(c.U.wristR, [0.10, 0.12, 0.06]), add(c.U.wristR, [-0.12, 0.16, 0.06]), add(c.U.wristR, [-0.30, -0.42, 0.06])]]
  };
});

/* Réf. : F. Pichereau, « hanmi hantachi katate dori shihoo nage », 13,4 à 13,8 s. */
scene("shiho-hanmi", "Shihô-nage, toi à genoux : après le pivot sous son bras tu lui fais face, sa main ramenée derrière son épaule, tu coupes", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.66, lean: -30, head: { pitch: -10 } }), "R", { len: 0.60, turn: 6 });
  U.armR = { to: (c, j) => add(j.SR, [0.06, 0.11, 0.06]), pole: [1, 1, 0.3] };
  const T = kneeUp(person("T", 0.48, 0.18, 180, { lean: 12 }), "L", { rise: 0.95, turn: 6 });
  T.armL = grip("U", "wristR", "ER", 0.30, { pole: [0, -1, 0.5] });
  T.armR = grip("U", "wristR", "ER", 0.06, { pole: [0, -1, 0.5] });
  return {
    figs: [T, U], cam: { az: 12, el: 12 },
    arrows: [(c) => [add(c.U.wristR, [0.10, 0.12, 0.06]), add(c.U.wristR, [-0.12, 0.16, 0.06]), add(c.U.wristR, [-0.30, -0.36, 0.06])]]
  };
});

/* Réf. : C. Tissier, « katate dori tenchi nage », 9,2 s. Tori entre très près, hanche contre hanche. */
scene("tenchi", "Tenchi-nage : tu entres tout près d'uke ; une main descend vers la terre, l'autre monte devant son épaule vers le ciel", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -22, head: { pitch: -8 } }), "R", { len: 0.44, turn: 6 });
  const T = hanmi(person("T", 0.36, 0.40, 143, { y: 0.82, lean: 12 }), "R", { len: 0.66, turn: 12 });
  T.armL = { to: [0.0, 0.78, 0.58], pole: [-0.2, 0.2, 1], hand: [-0.3, -1, 0.2] };
  T.armR = { to: [0.0, 1.58, -0.06], pole: [0.3, -1, 0.4], hand: [-0.5, 0.85, -0.2] };
  U.armR = grip("T", "wristL", "EL", 0.17);
  U.armL = grip("T", "wristR", "ER", 0.17);
  return {
    figs: [T, U], cam: { az: 105, el: 16 },
    arrows: [
      (c) => [add(c.T.ER, [0.06, 0.02, -0.10]), add(c.T.handR, [0.0, 0.20, -0.08])],
      (c) => [add(c.T.EL, [0.0, -0.02, 0.14]), add(c.T.handL, [-0.04, -0.22, 0.10])]
    ]
  };
});

/* Réf. : F. Pichereau, « shomen uchi irimi nage », 7,2 s ; C. Tissier, « shomen uchi irimi nage ».
   Tori est entré derrière l'épaule d'uke, hanche contre hanche ; une main tient la nuque, l'autre bras
   passe devant le visage d'uke et coupe vers l'avant de tori. */
scene("irimi", "Irimi-nage : entré dans son dos, sa tête contre ton épaule ; ton bras passe devant son visage et coupe", () => {
  const U = hanmi(person("U", -0.05, 0.42, 180, { y: 0.82, lean: -30, head: { pitch: -12 } }), "L", { len: 0.5, turn: 6 });
  U.armL = { to: U.b(0.30, 0.28, 1.20) };
  U.armR = { to: U.b(0.20, -0.20, 1.00) };
  const T = hanmi(person("T", 0.30, 0.02, 0, { y: 0.86, lean: 8 }), "R", { len: 0.62, turn: 16 });
  T.armR = { to: (c) => add(c.U.N, [-0.08, 0.10, 0.18]), pole: [0, 1, 0.4] };
  T.armL = { to: grab((c) => add(c.U.N, [0.08, 0.05, -0.04]), 0.05), pole: [0.3, -1, 0.5] };
  return {
    figs: [T, U], cam: { az: 28, el: 18 },
    arrows: [(c) => [add(c.U.N, [-0.22, 0.10, 0.10]), add(c.U.Hc, [0.0, 0.40, 0.05]), add(c.U.Hc, [0.45, -0.10, 0.05])]]
  };
});

/* Réf. : F. Pichereau, « katate dori soto kaiten nage », 11,4 à 11,9 s. Uke cassé, tête en bas ; tori, à
   son flanc, pèse sur la nuque et monte le bras d'uke à la verticale dans son dos, puis le pousse vers l'avant. */
scene("kaiten", "Kaiten-nage : sa nuque tenue vers le bas, son bras monté à la verticale dans son dos, puis poussé vers l'avant", () => {
  const U = bent(0, 0, { y: 0.86, pitch: 50, lean: 44, head: 14 });
  U.armR = { to: [0.42, 1.38, 0.14], poleW: [0, 0.2, 1] };
  U.armL = { to: U.b(0.46, 0.20, 0.50) };
  const T = hanmi(person("T", 0.66, 0.69, 104, { y: 0.78, lean: 30 }), "L", { len: 0.70, turn: 8 });
  T.armL = grip("U", "wristR", "ER", 0.17, { pole: [0.2, -0.6, 1] });
  T.armR = { to: grab((c) => add(c.U.N, [0.03, 0.08, 0.02]), 0.05), pole: [0.2, -0.5, 1] };
  return {
    figs: [T, U], cam: { az: 155, el: 16 },
    arrows: [(c) => [add(c.U.wristR, [0.02, 0.16, 0]), add(c.U.wristR, [0.32, 0.12, -0.04]), add(c.U.Hc, [0.40, -0.10, 0])]]
  };
});

/* Réf. : F. Pichereau, « hanmi hantachi katate dori soto kaiten nage », 15,4 s. */
scene("kaiten-hanmi", "Kaiten-nage, toi à genoux : sa nuque tenue vers le bas, son bras monté à la verticale dans son dos, puis poussé vers l'avant", () => {
  const U = bent(0, 0, { y: 0.74, pitch: 62, lean: 50, head: 14 });
  U.legL = { to: U.b(0.16, 0.18, 0.08), foot: 10 };
  U.legR = { to: U.b(-0.34, -0.16, 0.08), foot: -20 };
  U.armR = { to: [0.42, 1.12, 0.12], poleW: [0, 0.2, 1] };
  U.armL = { to: U.b(0.46, 0.20, 0.30) };
  const T = kneeUp(person("T", 0.66, 0.64, 104, { lean: 22 }), "L", { rise: 0.85, turn: 8 });
  T.armL = grip("U", "wristR", "ER", 0.17, { pole: [0.2, -0.6, 1] });
  T.armR = { to: grab((c) => add(c.U.N, [0.03, 0.08, 0.02]), 0.05), pole: [0.2, -0.5, 1] };
  return {
    figs: [T, U], cam: { az: 155, el: 16 },
    arrows: [(c) => [add(c.U.wristR, [0.02, 0.16, 0]), add(c.U.wristR, [0.32, 0.12, -0.04]), add(c.U.Hc, [0.40, -0.10, 0])]]
  };
});

/* Réf. : F. Pichereau, « katate dori kokyu nage », 7,8 à 9,0 s. Après le tenkan, tori et uke sont côte à
   côte, tournés du même côté ; le bras saisi s'étend devant puis coupe vers l'avant et le bas, uke roule. */
scene("kokyunage", "Kokyû-nage : après le tenkan, côte à côte ; le bras saisi s'étend devant toi puis coupe, uke roule vers l'avant", () => {
  const T = hanmi(person("T", 0, 0, 0, { y: 0.76, lean: 30 }), "L", { len: 0.86, turn: 10 });
  T.armL = { to: T.b(0.58, 0.12, 0.76), pole: [-0.2, 0.3, 1], hand: [0.8, -0.6, 0] };
  T.armR = { to: T.b(0.06, -0.28, 0.78) };
  const U = bent(0.0, -0.50, { y: 0.78, pitch: 56, lean: 50, head: 22 });
  U.armR = grip("T", "wristL", "EL", 0.17);
  U.armL = { to: U.b(0.48, 0.18, 0.20) };
  return {
    figs: [T, U], cam: { az: 155, el: 14 },
    arrows: [(c) => [add(c.T.EL, [0, 0.18, 0]), add(c.T.handL, [0.10, 0.16, 0]), add(c.T.handL, [0.34, -0.26, 0])]]
  };
});

/* Réf. : F. Pichereau, « katate ryote dori ude kime nage », 10,4 à 10,8 s. Tori est devant uke, tourné
   comme lui ; il tient son poignet devant et passe l'autre bras sous son coude, puis avance. */
scene("udekime", "Ude kime-nage : son poignet tenu devant toi, ton autre bras tendu sous son coude ; tu avances, son bras reste verrouillé", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.95, lean: 6 }), "R", { len: 0.40, turn: 4 });
  U.armR = { to: [0.52, 1.13, 0.28], poleW: [0, -1, 0] };
  const T = hanmi(person("T", 0.26, 0.46, 0, { y: 0.80, lean: 12 }), "L", { len: 0.74, turn: 10 });
  T.armR = grip("U", "wristR", "ER", 0.12, { pole: [0, -1, 0.4] });
  T.armL = { to: [0.84, 1.50, 0.14], poleW: [0, -1, 0], hand: [0.8, 0.5, -0.2] };
  return {
    figs: [T, U], cam: { az: 150, el: 24 },
    arrows: [(c) => [add(c.T.EL, [0, 0.14, -0.04]), add(c.T.handL, [0.22, 0.16, -0.06])]]
  };
});

/* Réf. : F. Pichereau, « seiza, ryote dori, kokyu hoo », 5,2 s. */
scene("kokyuho", "Kokyû-hô : tes deux mains montent depuis le centre vers ses épaules, uke bascule sur le côté", () => {
  const T = seiza(person("T", 0, 0, 0, { y: 0.36, lean: 12 }));
  const U = seiza(person("U", 0.92, 0, 180, { lean: -16, side: 10 }));
  T.armL = { to: [0.50, 0.95, -0.14], pole: LOW, hand: [0.6, 0.8, 0] };
  T.armR = { to: [0.50, 0.92, 0.16], pole: LOW, hand: [0.6, 0.8, 0] };
  U.armL = grip("T", "wristR", "ER", 0.17);
  U.armR = grip("T", "wristL", "EL", 0.17);
  return {
    figs: [T, U], cam: { az: 20, el: 14 },
    arrows: [(c) => [add(c.T.handR, [-0.05, 0.14, 0.05]), add(c.U.Hc, [-0.05, 0.3, 0.1]), add(c.U.Hc, [0.35, 0.05, 0.3])]]
  };
});

/* ================= FINALES (immobilisations) ================= */

function prone() {
  const U = person("U", 0, 0, 0, { y: 0.12, pitch: 90, head: { yaw: 80, pitch: -10 } });
  U.legL = { to: [-0.905, 0.07, -0.13], foot: "back" };
  U.legR = { to: [-0.905, 0.07, 0.13], foot: "back" };
  U.armL = { to: [0.36, 0.05, -0.42], pole: [0, 1, 0] };
  return U;
}

/* Réf. : C. Tissier, « yokomen uchi ikkyo omote », 34,0 s. Tori en kiza le long du bras : genou intérieur
   à l'aisselle, genou extérieur vers le poignet, bras tendus, une main au coude et une au poignet. */
scene("ikkyo-osae", "Ikkyô, immobilisation : genou intérieur à son aisselle, son bras à plat un peu plus haut que l'épaule, tes bras tendus", () => {
  const U = prone();
  U.armR = { to: [0.58, 0.06, 0.72], pole: [0, 1, 0] };
  const T = kiza(person("T", 0.22, 0.55, 0, { lean: 58 }), null, { a: 20 });
  T.armL = { to: grab((c) => add(c.U.ER, [0, 0.05, 0]), 0.05) };
  T.armR = { to: grab((c) => add(c.U.wristR, [0, 0.05, 0]), 0.05) };
  return { figs: [T, U], cam: { az: 105, el: 28 } };
});

/* Réf. : C. Tissier, « shomen uchi nikyo ura », 27,5 à 31,5 s. */
scene("nikyo-osae", "Nikyô, immobilisation : son bras dressé, serré contre ta poitrine ; tu tournes le buste vers sa tête", () => {
  const U = prone();
  U.armR = { to: [0.44, 0.62, 0.34], pole: [0, 0, 1] };
  const T = kiza(person("T", 0.47, 0.66, 90, { lean: 22, twist: -20 }), null, { a: 16 });
  T.armL = { to: grab((c) => c.U.handR, 0.04), pole: [0, -1, 0.6] };
  T.armR = { to: grab((c) => c.U.ER, 0.05), pole: [0, -1, 0.6] };
  return {
    figs: [T, U], cam: { az: -150, el: 26 },
    arrows: [(c) => [add(c.T.N, [-0.05, 0.24, 0]), add(c.T.N, [0.2, 0.32, 0]), add(c.T.N, [0.4, 0.12, 0])]]
  };
});

/* Réf. : C. Tissier, « shomen uchi sankyo omote », 10,0 à 12,0 s. */
scene("sankyo-osae", "Sankyô, immobilisation : son bras dressé, sa main tenue vrillée contre toi, ton autre main à son coude", () => {
  const U = prone();
  U.armR = { to: (c) => add(c.T.N, [-0.06, -0.18, -0.15]), pole: [0, 0, 1] };
  const T = kiza(person("T", 0.47, 0.66, 90, { lean: 34, twist: -15 }), null, { a: 16 });
  T.armR = { to: grab((c) => c.U.handR, 0.04), pole: [0, -1, 0.6] };
  T.armL = { to: grab((c) => c.U.ER, 0.05), pole: [0, -1, 0.6] };
  return {
    figs: [T, U], cam: { az: -150, el: 26 },
    arrows: [(c) => [add(c.T.N, [-0.05, 0.24, 0]), add(c.T.N, [0.2, 0.32, 0]), add(c.T.N, [0.4, 0.12, 0])]]
  };
});

/* Réf. : F. Pichereau, « katate dori kote gaeshi », 12,6 à 13,6 s et « suwari waza shomen uchi kote gaeshi », 10,8 s. */
scene("kote-osae", "Kote-gaeshi, immobilisation : uke retourné sur le ventre, son bras dressé, poignet plié, ton autre main à son coude", () => {
  const U = prone();
  U.armR = { to: [0.50, 0.60, 0.26], pole: [0, 0, 1], hand: [0.6, -0.1, -0.6] };
  const T = kneeUp(person("T", 0.78, 0.50, 140, { lean: 20 }), "R", { rise: 0.2 });
  T.armR = { to: grab((c) => add(c.U.palmR, [0, 0.05, 0]), 0.04) };
  T.armL = { to: grab((c) => c.U.ER, 0.05) };
  return {
    figs: [T, U], cam: { az: -150, el: 26 },
    arrows: [(c) => [add(c.U.handR, [0.0, 0.3, 0.05]), add(c.U.handR, [0.0, 0.08, 0.0])]]
  };
});

module.exports = { scenes };
