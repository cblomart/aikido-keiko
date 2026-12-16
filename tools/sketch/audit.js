"use strict";

/* Contrôle de lisibilité des dessins : node audit.js [ids] [--best]
   Pour chaque scène et son point de vue : la part visible de chaque bras (haut du bras, avant-bras, main).
   Un bras dont on voit la main ou l'avant-bras mais presque pas le haut du bras semble partir d'ailleurs
   (de l'autre épaule, du corps du partenaire) : c'est signalé. Avec --best, cherche le point de vue qui
   montre le mieux les quatre bras, les têtes et les saisies. */

const { solveAll, visibility } = require("./rig.js");
const { scenes } = require("./scenes.js");

const armOf = (vis, fig, s) => {
  const hands = Object.keys(vis).filter((k) => k.startsWith(fig + ".hand_") && k.endsWith(s));
  return { up: vis[fig + ".uarm" + s] ?? 0, fore: vis[fig + ".farm" + s] ?? 0, hand: hands.reduce((a, k) => a + vis[k], 0) / (hands.length || 1) };
};
function score(scene, ctx, az, el) {
  const vis = visibility(scene, ctx, az, el);
  let total = 0;
  const notes = [];
  for (const spec of scene.figs) {
    const w = spec.name === "T" ? 1 : 0.7;
    for (const s of ["L", "R"]) {
      const a = armOf(vis, spec.name, s);
      total += w * (0.4 * a.up + 0.3 * a.fore + 0.3 * a.hand);
      /* la main ou l'avant-bras se voient, pas le haut du bras : le bras semble greffé ailleurs */
      if (Math.max(a.hand, a.fore) >= 0.5 && a.up < 0.34) { total -= 0.9 * w; notes.push(`${spec.name}.bras${s === "L" ? "G" : "D"} : épaule cachée (haut ${Math.round(a.up * 100)} %, avant-bras ${Math.round(a.fore * 100)} %, main ${Math.round(a.hand * 100)} %)`); }
    }
    const head = vis[spec.name + ".head"] ?? 0, chest = vis[spec.name + ".chest"] ?? 0;
    total += 0.5 * head + 0.4 * chest;
    /* on préfère voir les corps de face, tori surtout */
    const a = az * Math.PI / 180, e = el * Math.PI / 180, c = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], f = ctx[spec.name].C.f;
    total += (spec.name === "T" ? 0.7 : 0.3) * Math.max(-0.4, f[0] * c[0] + f[1] * c[1] + f[2] * c[2]);
    if (head < 0.5) notes.push(`${spec.name} : tête cachée`);
  }
  return { total, notes, vis };
}

const args = process.argv.slice(2);
const best = args.includes("--best");
const ids = args.filter((a) => !a.startsWith("--"))[0];
for (const s of scenes) {
  if (ids && !ids.split(",").includes(s.id)) continue;
  const sc = { id: s.id, ...s.build() };
  const ctx = solveAll(sc);
  const cur = score(sc, ctx, sc.cam.az, sc.cam.el);
  let line = `${s.id.padEnd(18)} az ${String(sc.cam.az).padStart(4)}/${sc.cam.el}  note ${cur.total.toFixed(2)}`;
  if (cur.notes.length) line += "  !! " + cur.notes.join(" ; ");
  if (best) {
    const all = [];
    for (let az = 0; az < 360; az += 10) for (const el of [14, 20, 26, 32]) { const r = score(sc, ctx, az, el); all.push({ az, el, total: r.total, notes: r.notes.length }); }
    all.sort((a, b) => b.total - a.total);
    line += "\n    meilleurs : " + all.slice(0, 6).map((r) => `${r.az}/${r.el} ${r.total.toFixed(2)}${r.notes ? "!" : ""}`).join("   ");
  }
  console.log(line);
}
