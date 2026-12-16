"use strict";

/* Contrôle physique des poses : node collide.js [ids]
   Un dessin peut être lisible et pourtant faux : un bras qui traverse la poitrine, deux jambes l'une dans
   l'autre, une main sous le tapis. Ici on mesure, en 3D, de combien chaque membre s'enfonce dans un corps
   (le sien ou celui du partenaire), et on vérifie l'amplitude des épaules. Rien n'est laissé à l'œil. */

const { solveAll, partsOf, add, sub, mul, len, dot, norm } = require("./rig.js");
const { scenes } = require("./scenes.js");

/* compositions de n pas entre k sphères : les combinaisons convexes qu'on essaie */
const GRID = {};
function grid(k, n = 8) {
  if (GRID[k]) return GRID[k];
  const out = [];
  const rec = (i, left, cur) => { if (i === k - 1) { out.push([...cur, left / n]); return; } for (let a = 0; a <= left; a++) rec(i + 1, left - a, [...cur, a / n]); };
  rec(0, n, []);
  return (GRID[k] = out);
}
/* distance signée d'un point à l'enveloppe convexe d'un jeu de sphères (négative : dedans) */
function sd(spheres, p) {
  let best = Infinity;
  for (const w of grid(spheres.length)) {
    let c = [0, 0, 0], r = 0;
    for (let i = 0; i < w.length; i++) { if (!w[i]) continue; c = add(c, mul(spheres[i][0], w[i])); r += spheres[i][1] * w[i]; }
    const d = len(sub(p, c)) - r;
    if (d < best) best = d;
  }
  return best;
}
/* points d'axe d'un membre : [point, rayon, position 0..1] */
function axis(spheres, n = 9) {
  const [a, b] = spheres, out = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1); out.push([add(mul(a[0], 1 - t), mul(b[0], t)), a[1] * (1 - t) + b[1] * t, t]); }
  return out;
}
function bodyOf(j, spec) {
  const parts = {};
  for (const p of partsOf(j, spec)) if (["head", "chest", "belly", "uarmL", "uarmR", "farmL", "farmR", "thighL", "thighR", "shinL", "shinR"].includes(p.name)) parts[p.name] = p.spheres;
  for (const s of ["L", "R"]) {
    parts["thigh" + s] = parts["thigh" + s] || [[j["H" + s], 0.088], [j["K" + s], 0.062]];
    parts["shin" + s] = parts["shin" + s] || [[j["K" + s], 0.062], [j["A" + s], 0.045]];
    parts["hand" + s] = [[j["palm" + s], 0.022], [j["palm" + s], 0.022]];
  }
  return parts;
}
const FR = { head: "la tête", chest: "la poitrine", belly: "le ventre", uarmL: "le haut du bras G", uarmR: "le haut du bras D", farmL: "l'avant-bras G", farmR: "l'avant-bras D",
  thighL: "la cuisse G", thighR: "la cuisse D", shinL: "le tibia G", shinR: "le tibia D", handL: "la main G", handR: "la main D" };
const side = (n) => n.slice(-1), kindOf = (n) => (n.startsWith("uarm") || n.startsWith("farm") ? "arm" : n.startsWith("hand") ? "hand" : n.startsWith("thigh") || n.startsWith("shin") ? "leg" : n);

function collisions(scene, ctx) {
  const out = [];
  const bodies = {};
  for (const spec of scene.figs) bodies[spec.name] = bodyOf(ctx[spec.name], spec);
  for (const F of scene.figs) for (const G of scene.figs) {
    const same = F.name === G.name;
    for (const [an, as] of Object.entries(bodies[F.name])) {
      const ak = kindOf(an);
      if (ak === "head" || ak === "chest" || ak === "belly") continue;            /* les sondes sont les membres */
      for (const [bn, bs] of Object.entries(bodies[G.name])) {
        const bk = kindOf(bn);
        if (bk === "hand") continue;
        let from = 0, k = 0.5, tol = 0.02;
        if (same) {
          if (an === bn) continue;
          if (ak === "arm" && bk === "arm" && side(an) === side(bn)) continue;      /* même bras */
          if (ak === "hand" && bk === "arm" && side(an) === side(bn)) continue;
          if (ak === "leg" && bk === "leg" && side(an) === side(bn)) continue;      /* même jambe (seiza : tibia sous la cuisse) */
          if (ak === "leg" && bn === "belly") continue;                              /* la hanche */
          if (an.startsWith("uarm") && bn === "chest") { from = 0.45; k = 0; tol = 0.025; }
          else if (ak === "arm" || ak === "hand") { k = 0.2; tol = 0.015; }
        } else if (ak === "leg" && bk === "leg") { k = 0.5; tol = 0.03; }
        /* deux poignets côte à côte sur une même prise, un poignet tenu dans une main ou au creux d'un coude : contact voulu */
        const to = ak === "arm" && bk === "arm" ? 0.8 : 1;
        let worst = 0, at = 0;
        for (const [p, r, t] of axis(as, ak === "hand" ? 2 : 9)) {
          if (t < from || t > to) continue;
          const d = sd(bs, p) - k * r;
          if (d < worst) { worst = d; at = t; }
        }
        if (worst < -tol) out.push({ depth: -worst, text: `${F.name} : ${FR[an]} traverse ${same ? "sa propre partie" : "chez " + G.name} ${FR[bn]} de ${Math.round(-worst * 100)} cm (à ${Math.round(at * 100)} % du membre)` });
      }
    }
  }
  /* symétrie : A dans B et B dans A décrivent le même contact, on garde le plus profond de chaque paire */
  for (const spec of scene.figs) {
    const j = ctx[spec.name], C = j.C;
    for (const s of ["L", "R"]) {
      const d = norm(sub(j["E" + s], j["S" + s]));
      const fwd = dot(d, C.f), inward = (s === "L" ? -1 : 1) * dot(d, C.l), up = dot(d, C.u);
      const who = `${spec.name} : épaule ${s === "L" ? "G" : "D"}`;
      if (inward > 0.25 && fwd < 0.9 * inward && Math.abs(up) < 0.6) out.push({ depth: 0.1, text: `${who} — bras replié en travers du corps au-delà de l'amplitude (vers l'intérieur ${inward.toFixed(2)}, vers l'avant ${fwd.toFixed(2)})` });
      /* chez uke, un bras levé derrière le dos est la clé elle-même (sankyô, kaiten-nage) : on ne le signale que chez tori */
      if (fwd < -0.8 && spec.name === "T") out.push({ depth: 0.05, text: `${who} — bras tiré loin en arrière (${fwd.toFixed(2)})` });
      if (fwd < -0.5 && up > 0.35) out.push({ depth: 0.05, text: `${who} — bras levé derrière le dos (avant ${fwd.toFixed(2)}, haut ${up.toFixed(2)})` });
    }
    /* rien sous le tapis */
    for (const p of partsOf(j, spec)) if (!p.name.startsWith("hakama")) for (const [c, r] of p.spheres) if (c[1] - r < -0.035) { out.push({ depth: -(c[1] - r), text: `${spec.name} : ${p.name} sous le tapis de ${Math.round(-(c[1] - r) * 100)} cm` }); break; }
  }
  return out.sort((a, b) => b.depth - a.depth);
}

module.exports = { collisions, sd };

if (require.main === module) {
  const ids = process.argv[2];
  let bad = 0;
  for (const s of scenes) {
    if (ids && !ids.split(",").includes(s.id)) continue;
    const sc = { id: s.id, ...s.build() };
    const list = collisions(sc, solveAll(sc));
    if (!list.length) { console.log(`${s.id.padEnd(18)} ok`); continue; }
    bad++;
    console.log(`${s.id.padEnd(18)} ${list.length} défaut(s)`);
    for (const c of list) console.log("    " + c.text);
  }
  console.log(bad ? `\n${bad} scène(s) à reprendre` : "\ntoutes les poses sont physiquement possibles");
}
