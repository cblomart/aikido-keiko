"use strict";

/* Les scènes. Repère : x vers la droite, y vers le haut, z vers l'observateur.
   Orientation d'un personnage : 0 = regarde vers +x, 180 = vers -x, -90 = vers l'observateur.
   T = tori (hakama hachuré), U = uke. */

const { add, mul, mix } = require("./rig.js");
const { person, hanmi, shizen, seiza, kneeUp, grab, between } = require("./pose.js");

const scenes = [];
const scene = (id, title, build) => scenes.push({ id, title, build });

const DOWN = [-0.2, -1, 0.3];

/* ================= ATTAQUES ================= */

scene("att-katate", "Katate-dori : uke saisit un poignet", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.88, lean: 8 }), "R");
  const T = hanmi(person("T", 1.02, 0, 180), "L");
  T.armL = { to: T.b(0.44, 0.10, 1.02), pole: DOWN };
  U.armR = { to: grab((c) => c.T.wristL) };
  return { figs: [T, U], cam: { az: 20, el: 12 } };
});

scene("att-ryote", "Ryôte-dori : uke saisit les deux poignets", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.88, lean: 8 }), "R");
  const T = hanmi(person("T", 1.0, 0, 180), "L");
  T.armL = { to: T.b(0.42, 0.13, 1.0), pole: DOWN };
  T.armR = { to: T.b(0.42, -0.13, 1.0), pole: DOWN };
  U.armR = { to: grab((c) => c.T.wristL) };
  U.armL = { to: grab((c) => c.T.wristR) };
  return { figs: [T, U], cam: { az: 20, el: 12 } };
});

scene("att-morote", "Morote-dori : uke saisit un avant-bras à deux mains", () => {
  const U = hanmi(person("U", 0.12, 0.24, 8, { y: 0.88, lean: 8 }), "R");
  const T = hanmi(person("T", 0.92, 0, 180), "L");
  T.armL = { to: T.b(0.40, 0.12, 1.10), pole: DOWN };
  U.armR = { to: grab((c) => c.T.wristL) };
  U.armL = { to: grab(between("T", "wristL", "EL", 0.62)) };
  return { figs: [T, U], cam: { az: 20, el: 12 } };
});

scene("att-shomen", "Shômen uchi : frappe verticale à la tête", () => {
  const U = hanmi(person("U", 0, 0, 0, { lean: 4 }), "R");
  U.armR = { to: U.b(0.24, -0.10, 1.84), pole: [1, 0, 0.5] };
  U.armL = { to: U.b(0.22, 0.14, 1.02) };
  const T = hanmi(person("T", 1.22, 0, 180), "R");
  T.armR = { to: T.b(0.36, -0.08, 1.22), pole: DOWN };
  return {
    figs: [T, U], cam: { az: 20, el: 12 },
    arrows: [(c) => [add(c.U.handR, [0.04, 0.05, 0]), [0.62, 1.98, 0.08], add(c.T.Hc, [-0.12, 0.16, 0])]]
  };
});

scene("att-yokomen", "Yokomen uchi : frappe en diagonale à la tempe", () => {
  const U = hanmi(person("U", 0, 0, 0, { lean: 4 }), "R");
  U.armR = { to: U.b(0.04, -0.48, 1.66), pole: [0, -0.2, 1] };
  U.armL = { to: U.b(0.22, 0.14, 1.02) };
  const T = hanmi(person("T", 1.12, 0, 180), "L");
  T.armL = { to: T.b(0.30, 0.16, 1.28), pole: DOWN };
  return {
    figs: [T, U], cam: { az: 48, el: 20 },
    arrows: [(c) => [add(c.U.handR, [0.03, 0.05, 0.02]), [0.62, 1.86, 0.55], add(c.T.Hc, [-0.06, 0.03, 0.13])]]
  };
});

scene("att-tsuki", "Chûdan tsuki : coup de poing au ventre", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: 8 }), "R", { len: 0.70 });
  U.armR = { to: U.b(0.56, -0.10, 1.10), pole: DOWN };
  U.armL = { to: U.b(-0.02, 0.20, 0.98), pole: [-1, 0, 0.3] };
  const T = hanmi(person("T", 0.94, 0, 180), "L");
  return {
    figs: [T, U], cam: { az: 20, el: 12 },
    arrows: [(c) => [add(c.U.ER, [-0.05, 0.17, 0.02]), add(c.U.handR, [0.14, 0.17, 0.02])]]
  };
});

scene("att-katate-suwari", "Katate-dori à genoux", () => {
  const U = seiza(person("U", 0, 0, 0, { lean: 6 }));
  const T = seiza(person("T", 1.0, 0, 180));
  T.armL = { to: T.b(0.44, 0.10, 0.52), pole: DOWN };
  U.armR = { to: grab((c) => c.T.wristL) };
  return { figs: [T, U], cam: { az: 20, el: 14 } };
});

scene("att-shomen-suwari", "Shômen uchi à genoux", () => {
  const U = seiza(person("U", 0, 0, 0, { lean: 4 }));
  U.armR = { to: U.b(0.22, -0.10, 1.26), pole: [1, 0, 0.5] };
  const T = seiza(person("T", 1.05, 0, 180));
  T.armR = { to: T.b(0.34, -0.08, 0.66), pole: DOWN };
  return {
    figs: [T, U], cam: { az: 20, el: 14 },
    arrows: [(c) => [add(c.U.handR, [0.04, 0.05, 0]), [0.55, 1.38, 0.08], add(c.T.Hc, [-0.12, 0.16, 0])]]
  };
});

scene("att-katate-hanmi", "Katate-dori, tori à genoux et uke debout", () => {
  const T = seiza(person("T", 0.80, 0, 180));
  T.armL = { to: T.b(0.40, 0.12, 0.68), pole: DOWN };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: 30, head: { pitch: -15 } }), "R");
  U.armR = { to: grab((c) => c.T.wristL) };
  return { figs: [T, U], cam: { az: 20, el: 12 } };
});

scene("att-ryote-hanmi", "Ryôte-dori, tori à genoux et uke debout", () => {
  const T = seiza(person("T", 0.80, 0, 180));
  T.armL = { to: T.b(0.40, 0.12, 0.68), pole: DOWN };
  T.armR = { to: T.b(0.40, -0.12, 0.68), pole: DOWN };
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: 30, head: { pitch: -15 } }), "R");
  U.armR = { to: grab((c) => c.T.wristL) };
  U.armL = { to: grab((c) => c.T.wristR) };
  return { figs: [T, U], cam: { az: 20, el: 12 } };
});

scene("att-ryote-zagi", "Ryôte-dori, tous deux en seiza", () => {
  const U = seiza(person("U", 0, 0, 0, { lean: 8 }));
  const T = seiza(person("T", 1.0, 0, 180));
  T.armL = { to: T.b(0.40, 0.12, 0.50), pole: DOWN };
  T.armR = { to: T.b(0.40, -0.12, 0.50), pole: DOWN };
  U.armR = { to: grab((c) => c.T.wristL) };
  U.armL = { to: grab((c) => c.T.wristR) };
  return { figs: [T, U], cam: { az: 20, el: 14 } };
});

/* ================= PRISES ================= */

scene("ikkyo", "Ikkyô : contrôle du coude et du poignet, coude poussé vers la tête d'uke", () => {
  const U = hanmi(person("U", 0.95, 0.10, -90, { y: 0.80, lean: 62, head: { pitch: 15 } }), "R", { len: 0.55 });
  U.armR = { to: [0.24, 1.0, 0.50], pole: [0, 1, 0.2] };
  U.armL = { to: U.b(0.35, 0.25, 0.75) };
  const T = hanmi(person("T", 0.30, 0.15, -60, { y: 0.88, lean: 10 }), "L");
  T.armR = { to: grab((c) => c.U.wristR) };
  T.armL = { to: grab((c) => c.U.ER, 0.06), pole: [-0.2, 0.2, 1] };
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
  T.armR = { to: grab((c) => c.U.wristR) };
  T.armL = { to: grab((c) => c.U.ER, 0.06), pole: [-0.2, 0.2, 1] };
  return {
    figs: [T, U], cam: { az: -30, el: 16 },
    arrows: [(c) => [add(c.U.ER, [0, 0.12, 0]), add(c.U.ER, [0.22, 0.18, 0.15]), add(c.U.Hc, [0, 0.16, -0.05])]]
  };
});

scene("nikyo", "Nikyô : la main d'uke plaquée à l'épaule, on coupe vers son centre", () => {
  const T = hanmi(person("T", 0.80, 0, 180, { lean: 10 }), "L");
  const U = kneeUp(person("U", 0.10, 0, 0, { lean: 14, head: { pitch: -18 } }), "L", { y: 0.52, fwd: 0.34, backFwd: -0.30 });
  U.armR = { to: (c) => add(c.T.SL, [-0.13, -0.04, 0]), pole: [0.2, -1, 0.2] };
  T.armR = { to: grab((c) => c.U.palmR, 0.05), pole: [0.4, -1, 0.3] };
  T.armL = { to: grab(between("U", "wristR", "ER", 0.3), 0.05), pole: [0.2, -0.5, 1] };
  return {
    figs: [T, U], cam: { az: 20, el: 12 },
    arrows: [(c) => [add(c.U.wristR, [-0.02, 0.02, 0.18]), add(mix(c.U.wristR, c.U.ER, 0.5), [0, 0, 0.24]), add(c.U.ER, [-0.02, -0.24, 0.12])]]
  };
});

scene("nikyo-suwari", "Nikyô à genoux : la main d'uke plaquée à l'épaule, on coupe vers son centre", () => {
  const T = seiza(person("T", 0.74, 0, 180, { y: 0.40, lean: 10 }));
  const U = seiza(person("U", -0.02, 0, 0, { lean: 16, head: { pitch: -12 } }));
  U.armR = { to: (c) => add(c.T.SL, [-0.13, -0.04, 0]), pole: [0.2, -1, 0.2] };
  T.armR = { to: grab((c) => c.U.palmR, 0.05), pole: [0.4, -1, 0.3] };
  T.armL = { to: grab(between("U", "wristR", "ER", 0.3), 0.05), pole: [0.2, -0.5, 1] };
  return {
    figs: [T, U], cam: { az: 20, el: 14 },
    arrows: [(c) => [add(c.U.wristR, [-0.02, 0.02, 0.18]), add(mix(c.U.wristR, c.U.ER, 0.5), [0, 0, 0.24]), add(c.U.ER, [-0.02, -0.20, 0.12])]]
  };
});

scene("sankyo", "Sankyô : la main d'uke tordue en spirale, son coude monte", () => {
  const U = shizen(person("U", 0.60, 0, -90, { y: 0.96, lean: -4, side: 6 }));
  U.armR = { to: [0.25, 1.50, 0.20], pole: [0.5, -1, 0.5] };
  const T = hanmi(person("T", -0.02, 0.22, -25), "L");
  T.armL = { to: grab((c) => c.U.palmR, 0.05) };
  T.armR = { to: grab((c) => c.U.handR, 0.05) };
  return {
    figs: [T, U], cam: { az: 5, el: 10 },
    arrows: [(c) => [add(c.U.wristR, [0.10, 0.05, 0.08]), add(c.U.handR, [0.22, 0.22, 0.10]), add(c.U.handR, [0.02, 0.32, 0.05])]]
  };
});

scene("sankyo-suwari", "Sankyô à genoux : la main d'uke tordue en spirale, son coude monte", () => {
  const U = seiza(person("U", 0.55, 0, -90, { lean: -4, side: 6 }));
  U.armR = { to: [0.22, 0.90, 0.20], pole: [0.5, -1, 0.5] };
  const T = seiza(person("T", 0.0, 0.20, -25));
  T.armL = { to: grab((c) => c.U.palmR, 0.05) };
  T.armR = { to: grab((c) => c.U.handR, 0.05) };
  return {
    figs: [T, U], cam: { az: 5, el: 12 },
    arrows: [(c) => [add(c.U.wristR, [0.10, 0.05, 0.08]), add(c.U.handR, [0.22, 0.22, 0.10]), add(c.U.handR, [0.02, 0.32, 0.05])]]
  };
});

scene("kote", "Kote-gaeshi : le poignet d'uke retourné vers l'extérieur, près de ton centre", () => {
  const U = hanmi(person("U", 0, 0, 10, { y: 0.80, lean: -12, side: -10, twist: -10 }), "R");
  U.armR = { to: [0.42, 1.0, 0.24], pole: [0, -1, 0.3], hand: [-0.2, 0.55, 0.8] };
  const T = hanmi(person("T", 0.80, 0.14, 170, { lean: 10 }), "L");
  T.armL = { to: grab((c) => c.U.wristR, 0.05) };
  T.armR = { to: grab((c) => c.U.handR, 0.05) };
  return {
    figs: [T, U], cam: { az: 15, el: 12 },
    arrows: [(c) => [add(c.U.handR, [0.02, 0.14, 0]), add(c.U.handR, [-0.06, 0.16, 0.3]), add(c.U.handR, [-0.16, -0.25, 0.45])]]
  };
});

scene("kote-suwari", "Kote-gaeshi à genoux : le poignet d'uke retourné vers l'extérieur, près de ton centre", () => {
  const U = seiza(person("U", 0, 0, 10, { lean: -10, side: -10, twist: -10 }));
  U.armR = { to: [0.36, 0.52, 0.24], pole: [0, -1, 0.3], hand: [-0.2, 0.55, 0.8] };
  const T = seiza(person("T", 0.76, 0.12, 170, { lean: 12 }));
  T.armL = { to: grab((c) => c.U.wristR, 0.05) };
  T.armR = { to: grab((c) => c.U.handR, 0.05) };
  return {
    figs: [T, U], cam: { az: 15, el: 14 },
    arrows: [(c) => [add(c.U.handR, [0.02, 0.14, 0]), add(c.U.handR, [-0.06, 0.16, 0.3]), add(c.U.handR, [-0.16, -0.2, 0.45])]]
  };
});

scene("shiho", "Shihô-nage : la main d'uke ramenée à son épaule, on coupe droit vers le bas", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -22, head: { pitch: -10 } }), "R");
  U.armR = { to: (c, j) => add(j.SR, [-0.06, 0.15, 0.11]), pole: [1, 1, 0.3] };
  const T = hanmi(person("T", -0.05, 0.50, 180, { y: 0.88, lean: 5 }), "R");
  T.armL = { to: grab((c) => c.U.wristR, 0.06), pole: [0, -1, 0.5] };
  T.armR = { to: grab((c) => add(c.U.wristR, [0, 0.06, 0]), 0.06), pole: [0, -1, 0.5] };
  return {
    figs: [T, U], cam: { az: 110, el: 12 },
    arrows: [(c) => [add(c.U.wristR, [-0.05, 0.12, 0.05]), add(c.U.wristR, [-0.45, 0.08, 0.05]), add(c.U.wristR, [-0.6, -0.75, 0])]]
  };
});

scene("shiho-hanmi", "Shihô-nage, tori à genoux : la main d'uke ramenée à son épaule, on coupe droit vers le bas", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.72, lean: -28, head: { pitch: -10 } }), "R");
  U.armR = { to: (c, j) => add(j.SR, [-0.06, 0.15, 0.11]), pole: [1, 1, 0.3] };
  const T = kneeUp(person("T", -0.05, 0.42, 180), "R", { y: 0.42 });
  T.armL = { to: grab((c) => c.U.wristR, 0.06), pole: [0, -1, 0.5] };
  T.armR = { to: grab((c) => add(c.U.wristR, [0, 0.06, 0]), 0.06), pole: [0, -1, 0.5] };
  return {
    figs: [T, U], cam: { az: 110, el: 12 },
    arrows: [(c) => [add(c.U.wristR, [-0.05, 0.12, 0.05]), add(c.U.wristR, [-0.45, 0.08, 0.05]), add(c.U.wristR, [-0.6, -0.65, 0])]]
  };
});

scene("tenchi", "Tenchi-nage : une main vers la terre, une vers le ciel", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.86, lean: -15 }), "R");
  const T = hanmi(person("T", 0.36, 0.42, 180, { y: 0.80, lean: 20 }), "L", { len: 0.6 });
  T.armL = { to: [-0.02, 0.82, 0.46], pole: [0, 0.2, 1] };
  T.armR = { to: [0.06, 1.62, -0.05], pole: [0.3, -1, 0.4] };
  U.armR = { to: grab((c) => c.T.wristL) };
  U.armL = { to: grab((c) => c.T.wristR) };
  return {
    figs: [T, U], cam: { az: -80, el: 12 },
    arrows: [
      (c) => [add(c.T.wristR, [0.12, -0.12, 0.05]), add(c.T.handR, [0.05, 0.22, 0.05])],
      (c) => [add(c.T.EL, [0.02, 0.0, 0.14]), add(c.T.handL, [-0.1, -0.22, 0.12])]
    ]
  };
});

scene("irimi", "Irimi-nage : entrer dans le dos d'uke, sa tête contre ton épaule", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -26, head: { pitch: -12 } }), "L");
  U.armL = { to: U.b(0.28, 0.30, 1.2) };
  U.armR = { to: U.b(0.22, -0.30, 1.05) };
  const T = hanmi(person("T", -0.30, -0.26, 12, { y: 0.86, lean: 4 }), "L");
  T.armL = { to: (c) => add(c.U.N, [0.15, 0.07, 0.03]), pole: [0.3, 1, 0.3] };
  T.armR = { to: grab((c) => add(c.U.N, [-0.07, 0.06, -0.02]), 0.05), pole: [-1, -0.3, 0.5] };
  return {
    figs: [T, U], cam: { az: 50, el: 12 },
    arrows: [(c) => [add(c.T.wristL, [0.05, 0.12, 0]), add(c.U.Hc, [0, 0.36, 0]), add(c.U.Hc, [-0.42, -0.15, 0])]]
  };
});

scene("kaiten", "Kaiten-nage : la tête d'uke tenue basse, son bras remonté le long du dos", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.86, lean: 82, head: { pitch: 10 } }), "L", { len: 0.6 });
  U.armL = { to: [-0.03, 1.45, -0.22], pole: [0, 0, 1] };
  U.armR = { to: U.b(0.42, -0.22, 0.58) };
  const T = hanmi(person("T", 0.05, -0.42, -60, { y: 0.88, lean: 10 }), "L");
  T.armR = { to: grab((c) => c.U.wristL) };
  T.armL = { to: grab((c) => add(c.U.N, [0.02, 0.07, 0]), 0.05) };
  return {
    figs: [T, U], cam: { az: 150, el: 12 },
    arrows: [(c) => [add(c.U.wristL, [0.05, 0.1, 0]), add(c.U.N, [0.25, 0.5, 0]), add(c.U.Hc, [0.45, -0.25, 0])]]
  };
});

scene("kaiten-hanmi", "Kaiten-nage, tori à genoux : la tête d'uke tenue basse, son bras remonté le long du dos", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.80, lean: 88, head: { pitch: 10 } }), "L", { len: 0.6 });
  U.armL = { to: [-0.05, 1.32, -0.22], pole: [0, 0, 1] };
  U.armR = { to: U.b(0.42, -0.22, 0.50) };
  const T = kneeUp(person("T", 0.05, -0.42, -60, { lean: 5 }), "L", { y: 0.42 });
  T.armR = { to: grab((c) => c.U.wristL) };
  T.armL = { to: grab((c) => add(c.U.N, [0.02, 0.07, 0]), 0.05) };
  return {
    figs: [T, U], cam: { az: 150, el: 12 },
    arrows: [(c) => [add(c.U.wristL, [0.05, 0.1, 0]), add(c.U.N, [0.25, 0.45, 0]), add(c.U.Hc, [0.45, -0.2, 0])]]
  };
});

scene("kokyunage", "Kokyû-nage : entrer à côté d'uke, le bras monte devant lui puis coupe vers l'arrière", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.84, lean: -26, head: { pitch: -10 } }), "L");
  const T = person("T", 0.02, -0.40, 0, { y: 0.84, lean: 2, twist: -30 });
  T.legL = { to: T.b(0.22, 0.10, 0.08) };
  T.legR = { to: [-0.26, 0.08, -0.14], foot: -20 };
  T.armR = { to: (c) => add(c.U.N, [0.12, 0.04, 0.14]), pole: [1, 0.6, 0] };
  T.armL = { to: T.b(0.05, 0.28, 0.95) };
  U.armL = { to: grab((c) => c.T.wristR) };
  U.armR = { to: U.b(0.25, -0.32, 1.1) };
  return {
    figs: [T, U], cam: { az: 55, el: 12 },
    arrows: [(c) => [add(c.T.wristR, [0.05, 0.14, 0]), add(c.U.Hc, [0, 0.36, 0]), add(c.U.Hc, [-0.42, -0.15, 0])]]
  };
});

scene("udekime", "Ude kime-nage : ton bras sous le coude d'uke, on entre avec tout le corps", () => {
  const U = hanmi(person("U", 0, 0, 0, { y: 0.92, lean: 22 }), "L", { len: 0.45 });
  U.armL = { to: [0.58, 1.12, -0.42], pole: [0, -1, 0.2] };
  const T = hanmi(person("T", 0.22, -0.50, 0, { y: 0.82, lean: 15 }), "R", { len: 0.65 });
  T.armL = { to: grab((c) => c.U.wristL) };
  T.armR = { to: [0.80, 1.38, -0.20], pole: [0, -1, 0.2] };
  return {
    figs: [T, U], cam: { az: 35, el: 12 },
    arrows: [(c) => [add(c.T.ER, [0, 0.16, 0]), add(c.T.handR, [0.25, 0.24, 0])]]
  };
});

scene("kokyuho", "Kokyû-hô : les mains montent depuis le centre, uke bascule sur le côté", () => {
  const T = seiza(person("T", 0, 0, 0, { y: 0.36, lean: 12 }));
  const U = seiza(person("U", 0.90, 0, 180, { lean: -18, side: 10 }));
  T.armL = { to: [0.50, 0.95, -0.14], pole: DOWN };
  T.armR = { to: [0.50, 0.92, 0.16], pole: DOWN };
  U.armL = { to: grab((c) => c.T.wristR) };
  U.armR = { to: grab((c) => c.T.wristL) };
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
