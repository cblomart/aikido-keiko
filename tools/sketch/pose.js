"use strict";

const { yawFrame, add, sub, mul, norm, mix, dot, L } = require("./rig.js");

/* Un personnage : T = tori (hakama hachuré), U = uke.
   `face` est la ligne de garde : la direction vers laquelle il travaille. Les helpers de garde
   ouvrent ensuite le bassin par rapport à cette ligne (hanmi) ; p.b() reste repéré sur la ligne. */
function person(name, x, z, face, o = {}) {
  const Y = yawFrame(face);
  const p = { name, pos: [x, o.y ?? 0.90, z], face, line: face, hakama: name === "T", ...o };
  delete p.y;
  /* point repéré par rapport au bassin : devant, à gauche, hauteur absolue */
  p.b = (fwd, left, y) => [x + fwd * Y.f[0] + left * Y.l[0], y, z + fwd * Y.f[2] + left * Y.l[2]];
  /* direction horizontale : angle compté depuis la ligne de garde, positif vers la gauche */
  p.dir = (deg) => yawFrame(face + deg).f;
  return p;
}

/* Ouvre le bassin : le côté du pied (ou du genou) avant passe devant, la tête reste vers le partenaire. */
function open(p, sg, turn) {
  p.face = p.line - sg * turn;
  const h = p.head || {};
  p.head = { ...h, yaw: (h.yaw || 0) + sg * turn * 0.9 };
}

/* Hanmi debout : pied `lead` devant sur la ligne, pied arrière ouvert, bassin de trois quarts.
   o.len : longueur de la garde, o.turn : ouverture du bassin (0 = de face), o.shift : poids vers l'avant. */
function hanmi(p, lead, o = {}) {
  const lenS = o.len ?? 0.50, wid = o.wid ?? 0.14, back = o.back ?? 60, turn = o.turn ?? 28;
  const sg = lead === "L" ? 1 : -1, other = lead === "L" ? "R" : "L";
  const sh = o.shift ?? 0.04;
  if (o.y !== undefined) p.pos[1] = o.y;
  open(p, sg, turn);
  const fF = p.dir(sg * (o.toe ?? 0)), fB = p.dir(-sg * back);
  p["leg" + lead] = { to: p.b(lenS / 2 + sh, sg * wid / 2, 0.08), foot: fF, poleW: add(fF, [0, 0.1, 0]), ...(o.front || {}) };
  p["leg" + other] = { to: p.b(-lenS / 2 + sh, -sg * wid / 2, 0.08), foot: fB, poleW: add(mix(fF, fB, 0.6), [0, 0.1, 0]), ...(o.rear || {}) };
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

/* Seiza : assis sur les talons, pieds à plat, de face (zagi). */
function seiza(p, o = {}) {
  const spread = o.spread ?? 0.11;
  p.pos[1] = o.y ?? 0.33;
  for (const [s, sg] of [["L", 1], ["R", -1]]) p["leg" + s] = { to: p.b(-0.03, sg * spread, 0.08), pole: [1, -0.05, o.open ?? 0.3], foot: "back" };
  return p;
}

/* À genoux sur les orteils (kiza), comme on travaille en suwari waza.
   lead  : genou avancé ("L", "R" ou null pour rester de face) ;
   o.up  : true = le pied avant est posé à plat, genou levé (on entre ou on frappe) ;
   o.rise: 0 = assis sur les talons, 1 = dressé sur les genoux ;
   o.turn: ouverture du bassin ; o.a / o.b : angle du genou avant / arrière par rapport à la ligne. */
function kiza(p, lead, o = {}) {
  const sg = lead === "L" ? 1 : lead === "R" ? -1 : 0;
  const rise = o.rise ?? 0;
  p.pos[1] = o.y ?? (0.40 + 0.15 * rise);
  if (sg) open(p, sg, o.turn ?? 28);
  const back = o.back ?? (0.10 + 0.32 * rise), sep = o.sep ?? (0.06 + 0.04 * rise);
  const kneeAt = (ang) => (c, j, H) => {
    const d = p.dir(ang), drop = H[1] - 0.07;
    const reach = Math.sqrt(Math.max(1e-4, L.thigh * L.thigh - drop * drop));
    return [H[0] + d[0] * reach, 0.07, H[2] + d[2] * reach];
  };
  const heelAt = (ss) => () => p.b(-back, ss * sep, 0.15);
  for (const [s, ss] of [["L", 1], ["R", -1]]) {
    const front = sg === ss;
    if (front && o.up) {
      const fF = p.dir(sg * (o.toe ?? 0));
      p["leg" + s] = { to: p.b(o.fwd ?? 0.34, ss * (o.wid ?? 0.13), 0.08), foot: fF, poleW: add(fF, [0, 1.2, 0]) };
      continue;
    }
    const ang = sg === 0 ? ss * (o.a ?? 14) : front ? ss * (o.a ?? 6) : ss * (o.b ?? (o.up ? 50 : 62));
    p["leg" + s] = { knee: kneeAt(ang), to: heelAt(ss), foot: "tuck" };
  }
  return p;
}

/* Un genou au sol, l'autre levé : pied `up` posé à plat devant. */
const kneeUp = (p, up, o = {}) => kiza(p, up, { up: true, ...o });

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

module.exports = { person, hanmi, shizen, seiza, kiza, kneeUp, grab, grip, cover, between };
