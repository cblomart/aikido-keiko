"use strict";

/* Planche de contrôle : node preview.js <sortie.png> [ids séparés par des virgules] [azimuts séparés par des virgules] [taille] */

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { renderScene, warnings } = require("./rig.js");
const { scenes } = require("./scenes.js");

(async () => {
  const out = process.argv[2];
  const ids = process.argv[3] && process.argv[3] !== "all" ? process.argv[3].split(",") : null;
  /* vues : "az=30,60" ou, avec la hauteur, "az=30/25,60/40" */
  /* dans la liste, "o" désigne la vue propre à la scène : "az=o,0/88" */
  const azs = process.argv[4] && process.argv[4] !== "-" ? process.argv[4].replace(/^az=/, "").split(",").map((v) => (v === "o" ? null : v)) : [null];
  const size = Number(process.argv[5] || 360);
  const cols = Number(process.argv[6] || 4);
  let html = `<style>body{margin:0;background:#888;font:12px sans-serif}div.g{display:grid;grid-template-columns:repeat(${cols},${size}px);gap:4px;padding:4px}div.c{position:relative;background:#fff}div.c svg{display:block;width:${size}px;height:${size}px}div.c span{position:absolute;left:3px;top:2px;background:#000a;color:#fff;padding:0 4px}</style><div class="g">`;
  let n = 0;
  for (const s of scenes) {
    if (ids && !ids.includes(s.id)) continue;
    for (const az of azs) {
      const sc = { id: s.id, ...s.build() };
      const view = az === null ? {} : { az: Number(az.split("/")[0]), ...(az.includes("/") ? { el: Number(az.split("/")[1]) } : {}) };
      const { svg } = renderScene(sc, view);
      html += `<div class="c">${svg}<span>${s.id}${az === null ? " az" + sc.cam.az + "/" + sc.cam.el : " az" + az}</span></div>`;
      n++;
    }
  }
  html += "</div>";
  const b = await chromium.launch();
  const rows = Math.ceil(n / cols);
  const p = await b.newPage({ viewport: { width: cols * (size + 4) + 4, height: rows * (size + 4) + 4 }, deviceScaleFactor: 1 });
  await p.setContent(html);
  await p.screenshot({ path: out });
  await b.close();
  console.log(n + " dessins -> " + out);
  if (warnings.length) console.log([...new Set(warnings)].join("\n"));
})();
