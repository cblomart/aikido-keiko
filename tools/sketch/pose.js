"use strict";

const { yawFrame, add, sub, mul, norm, mix, dot } = require("./rig.js");

/* Un personnage : T = tori (hakama hachuré), U = uke. */
function person(name, x, z, face, o = {}) {
  const Y = yawFrame(face);
  const p = { name, pos: [x, o.y ?? 0.90, z], face, hakama: name === "T", ...o };
  delete p.y;
  /* point repéré par rapport au bassin : devant, à gauche, hauteur absolue */
  p.b = (fwd, left, y) => [x + fwd * Y.f[0] + left * Y.l[0], y, z + fwd * Y.f[2] + left * Y.l[2]];
  return p;
}

/* Garde : pied `lead` devant. */
function hanmi(p, lead, o = {}) {
  const lenS = o.len ?? 0.50, wid = o.wid ?? 0.16, back = o.back ?? 50;
  const sg = lead === "L" ? 1 : -1, other = lead === "L" ? "R" : "L";
  if (o.y !== undefined) p.pos[1] = o.y;
  p["leg" + lead] = { to: p.b(lenS / 2, sg * wid / 2, 0.08), ...(o.front || {}) };
  p["leg" + other] = { to: p.b(-lenS / 2, -sg * wid / 2, 0.08), foot: -sg * back, ...(o.rear || {}) };
  return p;
}

/* Debout, pieds parallèles. */
function shizen(p, o = {}) {
  const wid = o.wid ?? 0.24;
  if (o.y !== undefined) p.pos[1] = o.y;
  p.legL = { to: p.b(0, wid / 2, 0.08), foot: 8 };
  p.legR = { to: p.b(0, -wid / 2, 0.08), foot: -8 };
  return p;
}

/* Seiza : assis sur les talons. */
function seiza(p, o = {}) {
  const spread = o.spread ?? 0.11;
  p.pos[1] = o.y ?? 0.33;
  for (const [s, sg] of [["L", 1], ["R", -1]]) p["leg" + s] = { to: p.b(-0.03, sg * spread, 0.08), pole: [1, -0.05, o.open ?? 0.3], foot: "back" };
  return p;
}

/* Un genou au sol, l'autre levé (pied `up` à plat devant). */
function kneeUp(p, up, o = {}) {
  const sg = up === "L" ? 1 : -1, other = up === "L" ? "R" : "L";
  p.pos[1] = o.y ?? 0.40;
  p["leg" + up] = { to: p.b(o.fwd ?? 0.30, sg * (o.wid ?? 0.14), 0.08), pole: [1, 0.8, 0.2] };
  p["leg" + other] = { to: p.b(o.backFwd ?? -0.22, -sg * 0.10, 0.08), pole: [1, -0.4, 0.2], foot: "back" };
  return p;
}

/* Cible : la main vient saisir (ou se poser sur) le point p, poignet en retrait de d. */
const grab = (pf, d = 0.07) => (c, j, S) => { const p = pf(c); return add(p, mul(norm(sub(S, p)), d)); };

/* Saisie : la main enserre le membre de `who` entre les articulations a et b
   (t = 0 : en a ; pour un poignet, a = le poignet et b = le coude, t vers 0,17).
   La main arrive en travers du membre ; `from` impose le côté d'où elle vient. */
const grip = (who, a, b, t = 0.17, o = {}) => {
  const { pole, ...g } = o;
  return { grip: { who, a, b, t, ...g }, ...(pole ? { pole } : {}) };
};

/* Main posée à plat sur la main de l'autre (elle la recouvre, du côté d'où vient le bras). */
const cover = (who, side, o = {}) => {
  const normal = (c, S) => {
    const h = c[who], hd = h["hd" + side];
    let v = o.from || sub(S, add(h["wrist" + side], mul(hd, 0.06)));
    v = sub(v, mul(hd, dot(v, hd)));
    return norm(v);
  };
  return {
    to: (c, j, S) => add(add(c[who]["wrist" + side], mul(normal(c, S), o.off ?? 0.05)), mul(c[who]["hd" + side], o.along ?? -0.01)),
    hand: (c) => c[who]["hd" + side],
    ...(o.pole ? { pole: o.pole } : {})
  };
};

/* Point entre deux articulations d'un personnage. */
const between = (who, a, b, t) => (c) => mix(c[who][a], c[who][b], t);

module.exports = { person, hanmi, shizen, seiza, kneeUp, grab, grip, cover, between };
