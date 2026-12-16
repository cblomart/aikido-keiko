"use strict";

/* Les scènes. Repère : x vers la droite, y vers le haut, z vers l'observateur.
   Orientation d'un personnage : 0 = regarde vers +x, 180 = vers -x, -90 = vers l'observateur.
   T = tori (hakama hachuré), U = uke.
   Tout est montré sur le bras droit d'uke (comme les attaques, où il saisit ou frappe de la
   main droite). Une scène posée de l'autre côté porte `flip: true` : le dessin est alors
   retourné en miroir, et les noms L/R de la scène sont à lire inversés. */

const { add, mix } = require("./rig.js");
const { person, hanmi, shizen, seiza, kneeUp, grab, grip, cover } = require("./pose.js");

const scenes = [];
/* Hors attaques, les bras restent en trait plein : ce sont eux qui font la technique. */
const scene = (id, title, build) => scenes.push({
  id, title,
  build: () => { const sc = build(); if (!id.startsWith("att-") && sc.strongArms === undefined) sc.strongArms = true; return sc; }
});

const DOWN = [-0.2, -1, 0.3];

/* ================= ATTAQUES ================= */

scene("att-katate", "Katate-dori : uke saisit le poignet qui lui fait face, d'une seule main", () => {
  const T = hanmi(person("T", 0.80, 0, 180, { y: 0.94 }), "L", { len: 0.40 });
  T.armL = { to: T.b(0.36, 0.15, 1.03), pole: [-0.3, -1, 0.4] };
  const U = hanmi(person("U", 0, 0.04, 0, { y: 0.94, lean: 6, twist: 10 }), "R", { len: 0.42 });
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.5] });
  U.armL = { to: U.b(-0.08, 0.21, 0.88) };
  return { figs: [T, U], cam: { az: 20, el: 28 }, strongArms: true };
});

scene("att-ryote", "Ryôte-dori : uke saisit les deux poignets, une main sur chacun", () => {
  const T = hanmi(person("T", 0.78, 0, 180, { y: 0.94 }), "L", { len: 0.40 });
  T.armL = { to: T.b(0.33, 0.17, 1.02), pole: [-0.3, -1, 0.5] };
  T.armR = { to: T.b(0.33, -0.17, 1.02), pole: [-0.3, -1, 0.5] };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.94, lean: 6 }), "R", { len: 0.42 });
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.6] });
  U.armL = grip("T", "wristR", "ER", 0.17, { pole: [-0.2, -1, 0.6] });
  return { figs: [T, U], cam: { az: 20, el: 28 }, strongArms: true };
});

/* Morote-dori : uke se place à l'extérieur du bras saisi, face à ce bras. La main au poignet
   est celle du même côté que le bras de tori, l'autre tient l'avant-bras plus près du coude ;
   le pied avant d'uke est du côté de cette seconde main. (Dessiné ici sur le bras droit.) */
scene("att-morote", "Morote-dori : uke, placé à l'extérieur, tient un seul avant-bras à deux mains", () => {
  const T = hanmi(person("T", 0.90, 0, 180, { y: 0.94, head: { yaw: 22 } }), "R", { len: 0.40 });
  T.armR = { to: T.b(0.40, -0.10, 1.04), pole: [-0.3, -1, 0.5] };
  const U = hanmi(person("U", 0.26, -0.40, -40, { y: 0.92, lean: 8 }), "L", { len: 0.44 });
  U.armR = grip("T", "wristR", "ER", 0.15, { pole: [-0.2, -1, 0.5] });
  U.armL = grip("T", "wristR", "ER", 0.62, { pole: [-0.2, -1, 0.5] });
  return { figs: [T, U], cam: { az: -30, el: 28 }, strongArms: true };
});

scene("att-shomen", "Shômen uchi : frappe verticale à la tête", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.93, lean: 4 }), "R", { len: 0.46 });
  U.armR = { to: U.b(0.24, -0.10, 1.86), pole: [1, 0, 0.5] };
  U.armL = { to: U.b(0.22, 0.14, 1.02) };
  const T = hanmi(person("T", 1.22, 0, 180), "R");
  T.armR = { to: T.b(0.36, -0.08, 1.22), pole: DOWN };
  return {
    figs: [T, U], cam: { az: 20, el: 12 },
    arrows: [(c) => [add(c.U.handR, [0.04, 0.05, 0]), [0.62, 1.98, 0.08], add(c.T.Hc, [-0.12, 0.16, 0])]]
  };
});

scene("att-yokomen", "Yokomen uchi : frappe en diagonale à la tempe", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.93, lean: 4 }), "R", { len: 0.46 });
  U.armR = { to: U.b(0.02, -0.34, 1.80), pole: [-0.3, -0.3, 1] };
  U.armL = { to: U.b(0.22, 0.14, 1.02) };
  const T = hanmi(person("T", 1.12, 0, 180), "L");
  T.armL = { to: T.b(0.30, 0.16, 1.28), pole: DOWN };
  return {
    figs: [T, U], cam: { az: 48, el: 20 },
    arrows: [(c) => [add(c.U.handR, [0.04, 0.05, 0.03]), [0.60, 1.92, 0.50], add(c.T.Hc, [-0.06, 0.03, 0.13])]]
  };
});

scene("att-tsuki", "Chûdan tsuki : coup de poing au ventre", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: 8 }), "R", { len: 0.70 });
  U.armR = { to: U.b(0.56, -0.10, 1.10), pole: DOWN, fist: true };
  U.armL = { to: U.b(-0.02, 0.20, 0.98), pole: [-1, 0, 0.3] };
  const T = hanmi(person("T", 0.94, 0, 180), "L");
  return {
    figs: [T, U], cam: { az: 20, el: 12 },
    arrows: [(c) => [add(c.U.ER, [-0.02, 0.11, 0.02]), add(c.U.handR, [0.17, 0.07, 0.02])]]
  };
});

scene("att-katate-suwari", "Katate-dori à genoux", () => {
  const T = seiza(person("T", 0.84, 0, 180));
  T.armL = { to: T.b(0.36, 0.15, 0.50), pole: [-0.3, -1, 0.4] };
  const U = seiza(person("U", 0, 0.04, 0, { lean: 10, twist: 10 }));
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.5] });
  return { figs: [T, U], cam: { az: 20, el: 28 }, strongArms: true };
});

scene("att-shomen-suwari", "Shômen uchi à genoux", () => {
  const U = seiza(person("U", 0, 0, 0, { lean: 4 }));
  U.armR = { to: U.b(0.22, -0.10, 1.26), pole: [1, 0, 0.5] };
  const T = seiza(person("T", 1.05, 0, 180));
  T.armR = { to: T.b(0.34, -0.08, 0.66), pole: DOWN };
  return {
    figs: [T, U], cam: { az: 20, el: 16 },
    arrows: [(c) => [add(c.U.handR, [0.04, 0.05, 0]), [0.55, 1.38, 0.08], add(c.T.Hc, [-0.12, 0.16, 0])]]
  };
});

scene("att-katate-hanmi", "Katate-dori, tori à genoux et uke debout", () => {
  const T = seiza(person("T", 0.68, 0, 180));
  T.armL = { to: T.b(0.36, 0.15, 0.74), pole: [-0.3, -1, 0.4] };
  const U = hanmi(person("U", 0, 0.04, 0, { y: 0.86, lean: 26, twist: 10, head: { pitch: -14 } }), "R", { len: 0.44 });
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.5] });
  U.armL = { to: U.b(0.02, 0.22, 0.86) };
  return { figs: [T, U], cam: { az: 20, el: 28 }, strongArms: true };
});

scene("att-ryote-hanmi", "Ryôte-dori, tori à genoux et uke debout : une main sur chaque poignet", () => {
  const T = seiza(person("T", 0.68, 0, 180));
  T.armL = { to: T.b(0.36, 0.17, 0.74), pole: [-0.3, -1, 0.5] };
  T.armR = { to: T.b(0.36, -0.17, 0.74), pole: [-0.3, -1, 0.5] };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.86, lean: 28, head: { pitch: -14 } }), "R", { len: 0.44 });
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.6] });
  U.armL = grip("T", "wristR", "ER", 0.17, { pole: [-0.2, -1, 0.6] });
  return { figs: [T, U], cam: { az: 40, el: 30 }, strongArms: true };
});

scene("att-ryote-zagi", "Ryôte-dori, tous deux en seiza : une main sur chaque poignet", () => {
  const T = seiza(person("T", 0.84, 0, 180));
  T.armL = { to: T.b(0.36, 0.17, 0.50), pole: [-0.3, -1, 0.5] };
  T.armR = { to: T.b(0.36, -0.17, 0.50), pole: [-0.3, -1, 0.5] };
  const U = seiza(person("U", 0, 0, 0, { lean: 10 }));
  U.armR = grip("T", "wristL", "EL", 0.17, { pole: [-0.2, -1, 0.6] });
  U.armL = grip("T", "wristR", "ER", 0.17, { pole: [-0.2, -1, 0.6] });
  return { figs: [T, U], cam: { az: 20, el: 28 }, strongArms: true };
});

/* ================= PRISES ================= */

scene("ikkyo", "Ikkyô : contrôle du coude et du poignet, coude poussé vers la tête d'uke", () => {
  const U = hanmi(person("U", 0.95, 0.10, -90, { y: 0.80, lean: 62, head: { pitch: 15 } }), "R", { len: 0.55 });
  U.armR = { to: [0.24, 1.0, 0.50], pole: [0, 1, 0.2] };
  U.armL = { to: U.b(0.35, 0.25, 0.75) };
  const T = hanmi(person("T", 0.30, 0.15, -60, { y: 0.88, lean: 10 }), "L");
  T.armR = grip("U", "wristR", "ER", 0.17);
  T.armL = grip("U", "ER", "SR", 0.06, { r: 0.062, pole: [-0.2, 0.2, 1] });
  return {
    figs: [T, U], cam: { az: -30, el: 14 },
    arrows: [(c) => [add(c.U.ER, [0, 0.12, 0]), add(c.U.ER, [0.25, 0.20, 0.15]), add(c.U.Hc, [0, 0.16, -0.05])]]
  };
});

scene("ikkyo-suwari", "Ikkyô à genoux : contrôle du coude et du poignet, coude poussé vers la tête d'uke", () => {
  const U = seiza(person("U", 0.80, 0.05, -90, { lean: 55, head: { pitch: 15 } }));
  U.armR = { to: [0.12, 0.56, 0.45], pole: [0, 1, 0.2] };
  U.armL = { to: U.b(0.36, 0.22, 0.12) };
  const T = seiza(person("T", 0.10, 0.02, -60, { lean: 12 }));
  T.armR = grip("U", "wristR", "ER", 0.17);
  T.armL = grip("U", "ER", "SR", 0.06, { r: 0.062, pole: [-0.2, 0.2, 1] });
  return {
    figs: [T, U], cam: { az: -30, el: 16 },
    arrows: [(c) => [add(c.U.ER, [0, 0.12, 0]), add(c.U.ER, [0.22, 0.18, 0.15]), add(c.U.Hc, [0, 0.16, -0.05])]]
  };
});

scene("nikyo", "Nikyô : la main d'uke plaquée à l'épaule, on coupe vers son centre", () => {
  const T = hanmi(person("T", 0.84, 0, 180, { lean: 24 }), "L");
  const U = kneeUp(person("U", 0.10, 0, 0, { lean: 14, head: { pitch: -18 } }), "L", { y: 0.52, fwd: 0.34, backFwd: -0.30 });
  U.armR = { to: (c) => add(c.T.SL, [-0.11, -0.10, 0.02]), pole: [0.2, -1, 0.2], hand: [0.25, 1, 0] };
  T.armR = grip("U", "wristR", "handR", 0.55, { pole: [0.4, -1, 0.3], r: 0.056 });
  T.armL = grip("U", "wristR", "ER", 0.30, { pole: [0.2, -0.5, 1] });
  return {
    figs: [T, U], cam: { az: 20, el: 12 },
    arrows: [(c) => [add(c.U.wristR, [-0.02, 0.02, 0.18]), add(mix(c.U.wristR, c.U.ER, 0.5), [0, 0, 0.24]), add(c.U.ER, [-0.02, -0.24, 0.12])]]
  };
});

scene("nikyo-suwari", "Nikyô à genoux : la main d'uke plaquée à l'épaule, on coupe vers son centre", () => {
  const T = seiza(person("T", 0.74, 0, 180, { y: 0.40, lean: 10 }));
  const U = seiza(person("U", -0.02, 0, 0, { lean: 16, head: { pitch: -12 } }));
  U.armR = { to: (c) => add(c.T.SL, [-0.11, -0.10, 0.02]), pole: [0.2, -1, 0.2], hand: [0.25, 1, 0] };
  T.armR = grip("U", "wristR", "handR", 0.55, { pole: [0.4, -1, 0.3], r: 0.056 });
  T.armL = grip("U", "wristR", "ER", 0.30, { pole: [0.2, -0.5, 1] });
  return {
    figs: [T, U], cam: { az: 20, el: 14 },
    arrows: [(c) => [add(c.U.wristR, [-0.02, 0.02, 0.18]), add(mix(c.U.wristR, c.U.ER, 0.5), [0, 0, 0.24]), add(c.U.ER, [-0.02, -0.20, 0.12])]]
  };
});

/* Sankyô : la main d'uke est tenue à hauteur de poitrine et vrillée ; c'est son coude qui monte. */
scene("sankyo", "Sankyô : la main d'uke tenue devant toi et vrillée, c'est son coude qui monte", () => {
  const U = shizen(person("U", 0.60, 0, -90, { y: 0.97, lean: -4, side: 8 }));
  U.armR = { to: [0.26, 1.34, 0.22], pole: [0, 1, 0.7], hand: [-0.2, 0.9, 0.3] };
  const T = hanmi(person("T", -0.18, 0.30, -10), "L");
  T.armL = grip("U", "wristR", "handR", 0.6, { r: 0.056 });
  T.armR = grip("U", "wristR", "ER", 0.2);
  return {
    figs: [T, U], cam: { az: 5, el: 12 },
    arrows: [(c) => [add(c.U.ER, [-0.10, -0.02, 0.10]), add(c.U.ER, [-0.22, 0.18, 0.10]), add(c.U.ER, [-0.10, 0.34, 0.06])]]
  };
});

scene("sankyo-suwari", "Sankyô à genoux : la main d'uke tenue devant toi et vrillée, c'est son coude qui monte", () => {
  const U = seiza(person("U", 0.55, 0, -90, { y: 0.36, lean: -4, side: 8 }));
  U.armR = { to: [0.21, 0.74, 0.22], pole: [0, 1, 0.7], hand: [-0.2, 0.9, 0.3] };
  const T = seiza(person("T", -0.22, 0.28, -10));
  T.armL = grip("U", "wristR", "handR", 0.6, { r: 0.056 });
  T.armR = grip("U", "wristR", "ER", 0.2);
  return {
    figs: [T, U], cam: { az: 5, el: 14 },
    arrows: [(c) => [add(c.U.ER, [-0.10, -0.02, 0.10]), add(c.U.ER, [-0.22, 0.18, 0.10]), add(c.U.ER, [-0.10, 0.34, 0.06])]]
  };
});

scene("kote", "Kote-gaeshi : le poignet d'uke replié puis rabattu vers l'extérieur, tenu près de ton centre", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.80, lean: -8, side: -14, twist: -30, head: { pitch: -6 } }), "R", { len: 0.46 });
  U.armR = { to: [0.24, 1.20, 0.30], pole: [0.6, -1, 0.3], hand: [-0.85, -0.05, 0.5] };
  U.armL = { to: U.b(0.10, 0.34, 1.05) };
  const T = hanmi(person("T", 0.70, 0.34, 168, { y: 0.90, lean: 8 }), "L", { len: 0.5 });
  T.armL = grip("U", "wristR", "ER", 0.10);
  T.armR = cover("U", "R");
  return {
    figs: [T, U], cam: { az: 10, el: 15 },
    arrows: [(c) => [add(c.U.handR, [0.02, 0.14, 0]), add(c.U.handR, [-0.15, 0.12, 0.25]), add(c.U.handR, [-0.35, -0.35, 0.35])]]
  };
});

scene("kote-suwari", "Kote-gaeshi à genoux : le poignet d'uke replié puis rabattu vers l'extérieur, tenu près de ton centre", () => {
  const U = seiza(person("U", 0, 0, 0, { lean: -8, side: -14, twist: -30, head: { pitch: -6 } }));
  U.armR = { to: [0.24, 0.72, 0.30], pole: [0.6, -1, 0.3], hand: [-0.85, -0.05, 0.5] };
  U.armL = { to: U.b(0.10, 0.34, 0.55) };
  const T = seiza(person("T", 0.74, 0.34, 168, { lean: 10 }));
  T.armL = grip("U", "wristR", "ER", 0.10);
  T.armR = cover("U", "R");
  return {
    figs: [T, U], cam: { az: 10, el: 16 },
    arrows: [(c) => [add(c.U.handR, [0.02, 0.14, 0]), add(c.U.handR, [-0.15, 0.12, 0.25]), add(c.U.handR, [-0.35, -0.30, 0.35])]]
  };
});

/* Shihô-nage : vu de derrière uke. Tori a pivoté sous le bras, il est épaule contre épaule
   avec uke, tourné dans l'autre sens, et coupe devant lui comme avec un sabre. */
scene("shiho", "Shihô-nage, vu de derrière uke : sa main ramenée à son épaule, on coupe droit vers le bas", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -22, head: { pitch: -10 } }), "R");
  U.armR = { to: (c, j) => add(j.SR, [-0.06, 0.15, 0.11]), pole: [1, 1, 0.3] };
  const T = hanmi(person("T", 0.16, 0.46, 180, { y: 0.88, lean: 5 }), "R");
  T.armL = grip("U", "wristR", "ER", 0.22, { pole: [0, -1, 0.5] });
  T.armR = grip("U", "wristR", "handR", 0.5, { pole: [0, -1, 0.5], r: 0.056 });
  return {
    figs: [T, U], cam: { az: -100, el: 22 },
    arrows: [(c) => [add(c.U.wristR, [-0.10, 0.10, 0.10]), add(c.U.wristR, [-0.42, 0.05, 0.14]), add(c.U.wristR, [-0.52, -0.70, 0.14])]]
  };
});

scene("shiho-hanmi", "Shihô-nage, tori à genoux, vu de derrière uke : sa main ramenée à son épaule, on coupe droit vers le bas", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.64, lean: -34, head: { pitch: -12 } }), "R", { len: 0.56 });
  U.armR = { to: (c, j) => add(j.SR, [-0.08, 0.06, 0.12]), pole: [1, 1, 0.3] };
  const T = kneeUp(person("T", 0.16, 0.46, 180, { lean: 4 }), "R", { y: 0.42 });
  T.armL = grip("U", "wristR", "ER", 0.22, { pole: [0, -1, 0.5] });
  T.armR = grip("U", "wristR", "handR", 0.5, { pole: [0, -1, 0.5], r: 0.056 });
  return {
    figs: [T, U], cam: { az: -100, el: 22 },
    arrows: [(c) => [add(c.U.wristR, [-0.10, 0.10, 0.10]), add(c.U.wristR, [-0.42, 0.05, 0.14]), add(c.U.wristR, [-0.52, -0.55, 0.14])]]
  };
});

scene("tenchi", "Tenchi-nage : une main vers la terre, une vers le ciel", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.86, lean: -15 }), "R");
  const T = hanmi(person("T", 0.36, 0.42, 180, { y: 0.80, lean: 20 }), "L", { len: 0.6 });
  T.armL = { to: [-0.02, 0.82, 0.46], pole: [0, 0.2, 1] };
  T.armR = { to: [0.06, 1.62, -0.05], pole: [0.3, -1, 0.4] };
  U.armR = grip("T", "wristL", "EL", 0.17);
  U.armL = grip("T", "wristR", "ER", 0.17);
  return {
    figs: [T, U], cam: { az: -40, el: 16 },
    arrows: [
      (c) => [add(c.T.wristR, [0.12, -0.12, 0.05]), add(c.T.handR, [0.05, 0.22, 0.05])],
      (c) => [add(c.T.EL, [0.02, 0.0, 0.14]), add(c.T.handL, [-0.1, -0.22, 0.12])]
    ]
  };
});

/* Irimi-nage : tori est entré derrière l'épaule d'uke et se tient hanche contre hanche, tourné
   dans l'autre sens. Une main tient la nuque, la tête d'uke vient contre l'épaule de tori ;
   l'autre bras passe devant le visage d'uke et coupe vers l'avant de tori. */
scene("irimi", "Irimi-nage : entré dans le dos d'uke, sa tête contre ton épaule, le bras passe devant son visage et coupe", () => {
  const U = hanmi(person("U", -0.05, 0.42, 180, { y: 0.82, lean: -30, head: { pitch: -12 } }), "L", { len: 0.5 });
  U.armL = { to: U.b(0.30, 0.28, 1.20) };
  U.armR = { to: U.b(0.20, -0.20, 1.00) };
  const T = hanmi(person("T", 0.30, 0.02, 0, { y: 0.86, lean: 8 }), "R", { len: 0.6 });
  T.armR = { to: (c) => add(c.U.N, [-0.10, 0.10, 0.20]), pole: [0, 1, 0.4] };
  T.armL = { to: grab((c) => add(c.U.N, [0.08, 0.05, -0.04]), 0.05), pole: [0.3, -1, 0.5] };
  return {
    figs: [T, U], cam: { az: 28, el: 18 },
    arrows: [(c) => [add(c.U.N, [-0.22, 0.10, 0.10]), add(c.U.Hc, [0.0, 0.40, 0.05]), add(c.U.Hc, [0.45, -0.10, 0.05])]]
  };
});

/* Kaiten-nage : tori se tient au flanc d'uke, tourné vers lui. Une main pèse sur la nuque,
   l'autre pousse le poignet d'uke vers l'avant, par-dessus son dos. */
scene("kaiten", "Kaiten-nage : une main sur la nuque d'uke, l'autre pousse son bras vers l'avant, par-dessus le dos", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.86, lean: 82, head: { pitch: 10 } }), "L", { len: 0.6 });
  U.armL = { to: [-0.12, 1.30, -0.08], pole: [0, 0, 1] };
  U.armR = { to: U.b(0.42, -0.22, 0.58) };
  const T = hanmi(person("T", 0.10, -0.52, -90, { y: 0.88, lean: 12 }), "L", { len: 0.4 });
  T.armR = grip("U", "wristL", "EL", 0.17, { pole: [-0.3, -0.6, 1] });
  T.armL = { to: grab((c) => add(c.U.N, [0.02, 0.07, 0]), 0.05) };
  return {
    figs: [T, U], cam: { az: -20, el: 18 }, flip: true,
    arrows: [(c) => [add(c.U.EL, [0.02, 0.20, 0.1]), add(c.U.N, [0.25, 0.5, 0.1]), add(c.U.Hc, [0.45, -0.25, 0.1])]]
  };
});

scene("kaiten-hanmi", "Kaiten-nage, tori à genoux : une main sur la nuque d'uke, l'autre pousse son bras vers l'avant, par-dessus le dos", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.64, lean: 80, head: { pitch: 10 } }), "L", { len: 0.7 });
  U.armL = { to: [-0.16, 1.02, -0.10], pole: [0, 0, 1] };
  U.armR = { to: U.b(0.40, -0.22, 0.34) };
  const T = kneeUp(person("T", 0.10, -0.52, -90, { lean: 10 }), "L", { y: 0.42 });
  T.armR = grip("U", "wristL", "EL", 0.17, { pole: [-0.3, -0.6, 1] });
  T.armL = { to: grab((c) => add(c.U.N, [0.02, 0.07, 0]), 0.05) };
  return {
    figs: [T, U], cam: { az: -20, el: 18 }, flip: true,
    arrows: [(c) => [add(c.U.EL, [0.02, 0.20, 0.1]), add(c.U.N, [0.25, 0.45, 0.1]), add(c.U.Hc, [0.45, -0.2, 0.1])]]
  };
});

scene("kokyunage", "Kokyû-nage : entrer à côté d'uke, le bras monte devant lui puis coupe vers l'arrière", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -26, head: { pitch: -10 } }), "L");
  const T = person("T", 0.02, -0.40, 0, { y: 0.84, lean: 2, twist: -30 });
  T.legL = { to: T.b(0.22, 0.10, 0.08) };
  T.legR = { to: [-0.26, 0.08, -0.14], foot: -20 };
  T.armR = { to: (c) => add(c.U.N, [0.12, 0.04, 0.14]), pole: [1, 0.6, 0] };
  T.armL = { to: T.b(0.05, 0.28, 0.95) };
  U.armL = grip("T", "wristR", "ER", 0.17);
  U.armR = { to: U.b(0.25, -0.32, 1.1) };
  return {
    figs: [T, U], cam: { az: 55, el: 12 }, flip: true,
    arrows: [(c) => [add(c.T.wristR, [0.05, 0.14, 0]), add(c.U.Hc, [0, 0.36, 0]), add(c.U.Hc, [-0.42, -0.15, 0])]]
  };
});

scene("udekime", "Ude kime-nage : ton bras sous le coude d'uke, on entre avec tout le corps", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.92, lean: 22 }), "L", { len: 0.45 });
  U.armL = { to: [0.58, 1.12, -0.42], pole: [0, -1, 0.2] };
  const T = hanmi(person("T", 0.22, -0.50, 0, { y: 0.82, lean: 15 }), "R", { len: 0.65 });
  T.armL = grip("U", "wristL", "EL", 0.17);
  T.armR = { to: [0.80, 1.38, -0.20], pole: [0, -1, 0.2] };
  return {
    figs: [T, U], cam: { az: 35, el: 12 }, flip: true,
    arrows: [(c) => [add(c.T.ER, [0, 0.16, 0]), add(c.T.handR, [0.25, 0.24, 0])]]
  };
});

scene("kokyuho", "Kokyû-hô : les mains montent depuis le centre, uke bascule sur le côté", () => {
  const T = seiza(person("T", 0, 0, 0, { y: 0.36, lean: 12 }));
  const U = seiza(person("U", 0.90, 0, 180, { lean: -18, side: 10 }));
  T.armL = { to: [0.50, 0.95, -0.14], pole: DOWN };
  T.armR = { to: [0.50, 0.92, 0.16], pole: DOWN };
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

scene("ikkyo-osae", "Ikkyô, immobilisation : bras d'uke à plat, un peu plus haut que l'épaule", () => {
  const U = prone();
  U.armR = { to: [0.56, 0.06, 0.72], pole: [0, 1, 0] };
  const T = seiza(person("T", 0.08, 0.47, 0, { lean: 56 }), { open: 0.5 });
  T.armL = { to: grab((c) => add(c.U.ER, [0, 0.05, 0]), 0.05) };
  T.armR = { to: grab((c) => add(c.U.wristR, [0, 0.05, 0]), 0.05) };
  return { figs: [T, U], cam: { az: 105, el: 28 } };
});

scene("nikyo-osae", "Nikyô, immobilisation : bras d'uke vertical contre ta poitrine, rotation vers sa tête", () => {
  const U = prone();
  U.armR = { to: [0.44, 0.62, 0.34], pole: [0, 0, 1] };
  const T = seiza(person("T", 0.47, 0.66, 90, { lean: 25, twist: -20 }), { spread: 0.18 });
  T.armL = { to: grab((c) => c.U.handR, 0.04), pole: [0, -1, 0.6] };
  T.armR = { to: grab((c) => c.U.ER, 0.05), pole: [0, -1, 0.6] };
  return {
    figs: [T, U], cam: { az: -150, el: 26 },
    arrows: [(c) => [add(c.T.N, [-0.05, 0.24, 0]), add(c.T.N, [0.2, 0.32, 0]), add(c.T.N, [0.4, 0.12, 0])]]
  };
});

scene("sankyo-osae", "Sankyô, immobilisation : bras d'uke vertical, sa main tenue contre toi", () => {
  const U = prone();
  U.armR = { to: (c) => add(c.T.N, [-0.08, -0.10, -0.13]), pole: [0, 0, 1] };
  const T = seiza(person("T", 0.47, 0.66, 90, { lean: 38, twist: -15 }), { spread: 0.18 });
  T.armR = { to: grab((c) => c.U.handR, 0.04), pole: [0, -1, 0.6] };
  T.armL = { to: grab((c) => c.U.ER, 0.05), pole: [0, -1, 0.6] };
  return {
    figs: [T, U], cam: { az: -150, el: 26 },
    arrows: [(c) => [add(c.T.N, [-0.05, 0.24, 0]), add(c.T.N, [0.2, 0.32, 0]), add(c.T.N, [0.4, 0.12, 0])]]
  };
});

scene("kote-osae", "Kote-gaeshi, immobilisation : uke retourné sur le ventre, bras vertical, poignet plié", () => {
  const U = prone();
  U.armR = { to: [0.50, 0.60, 0.26], pole: [0, 0, 1], hand: [0.6, -0.1, -0.6] };
  const T = kneeUp(person("T", 0.78, 0.50, 140, { lean: 20 }), "R", { y: 0.42 });
  T.armR = { to: grab((c) => add(c.U.palmR, [0, 0.05, 0]), 0.04) };
  T.armL = { to: grab((c) => c.U.ER, 0.05) };
  return {
    figs: [T, U], cam: { az: -150, el: 26 },
    arrows: [(c) => [add(c.U.handR, [0.0, 0.3, 0.05]), add(c.U.handR, [0.0, 0.08, 0.0])]]
  };
});

module.exports = { scenes };
