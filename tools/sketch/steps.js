"use strict";

/* Schémas des pas, vus du dessus : les pieds de tori (grisés), numérotés dans l'ordre, par rapport à la
   position de départ d'uke (pieds blancs) et à sa ligne d'attaque.
   Même repère et même côté que les dessins : uke attaque du côté droit, vers la droite de la feuille ;
   l'extérieur de son bras droit est en bas.
   Ces schémas donnent le principe du déplacement (entrée, pivot, sens de la coupe), relevé sur les
   mêmes vidéos que les dessins (voir NOTES-mains-pieds.md) ; ils ne remplacent pas le détail donné au dojo. */

const { draw } = require("./rig.js");
const { hull, circlePts, closedPath, resample, jitter, rng, f1, PENCIL, FAR, ACCENT, TONE } = draw;

const S = 170;                       /* pixels par mètre */
const K = 1.6;                       /* les pieds sont dessinés un peu plus grands que nature, pour rester lisibles en petit */
const rad = (d) => d * Math.PI / 180;
const dir = (yaw) => [Math.cos(rad(yaw)), -Math.sin(rad(yaw))];   /* 0 = vers +x, 90 = vers le haut de la feuille */
const P = (x, z) => [x * S, z * S];

/* contour d'un pied : talon, avant-pied plus large, orteils décalés du côté du gros orteil */
function foot(x, z, yaw, side) {
  const fd = dir(yaw), sg = side === "L" ? 1 : -1;
  const inner = [-fd[1] * sg, fd[0] * sg];
  const at = (a, b) => [x + (fd[0] * a + inner[0] * b) * K, z + (fd[1] * a + inner[1] * b) * K];
  const pts = [];
  for (const [c, r] of [[at(-0.085, 0), 0.040], [at(0.045, 0.006), 0.049], [at(0.125, 0.016), 0.034]]) pts.push(...circlePts(P(c[0], c[1]), r * K * S, 14));
  return hull(pts);
}

const arrowHead = (e, ang, size, w, col) => {
  const hx = (a) => `${f1(e[0] - size * Math.cos(ang + a))} ${f1(e[1] - size * Math.sin(ang + a))}`;
  return `<path d="M${hx(0.45)}L${f1(e[0])} ${f1(e[1])}L${hx(-0.45)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
/* flèche droite, ou courbe si un point de passage est donné */
function arrow(a, b, via, o = {}) {
  const col = o.col || ACCENT, w = o.w || 4.2;
  const A = P(a[0], a[1]), B = P(b[0], b[1]);
  const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : "";
  if (via) {
    const V = P(via[0], via[1]);
    const ang = Math.atan2(B[1] - V[1], B[0] - V[0]);
    return `<path d="M${f1(A[0])} ${f1(A[1])}Q${f1(V[0])} ${f1(V[1])} ${f1(B[0])} ${f1(B[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash}/>` + arrowHead(B, ang, o.head || 15, w, col);
  }
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  return `<path d="M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash}/>` + arrowHead(B, ang, o.head || 15, w, col);
}
/* flèche en arc de cercle autour d'un point : le corps (ou un pied) pivote sur place.
   a0, a1 : angles de départ et d'arrivée (0 = vers +x, sens trigonométrique vu du dessus) */
function turn(c, r, a0, a1) {
  const pt = (a) => [(c[0] + Math.cos(rad(a)) * r) * S, (c[1] - Math.sin(rad(a)) * r) * S];
  const A = pt(a0), B = pt(a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 0 : 1;
  const ang = Math.atan2(-Math.cos(rad(a1)) * (a1 > a0 ? 1 : -1), -Math.sin(rad(a1)) * (a1 > a0 ? 1 : -1));
  return `<path d="M${f1(A[0])} ${f1(A[1])}A${f1(r * S)} ${f1(r * S)} 0 ${large} ${sweep} ${f1(B[0])} ${f1(B[1])}" fill="none" stroke="${ACCENT}" stroke-width="3.4" stroke-linecap="round"/>` + arrowHead(B, ang, 12, 3.4, ACCENT);
}
const shorten = (a, b, da, db) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return [[a[0] + u[0] * da, a[1] + u[1] * da], [b[0] - u[0] * db, b[1] - u[1] * db]]; };
const text = (x, z, t, o = {}) => `<text x="${f1(x * S)}" y="${f1(z * S)}" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="${o.size || 21}" font-weight="${o.bold ? 700 : 500}" fill="${o.col || "#5a5a5a"}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
const badge = (x, z, n) => `<circle cx="${f1(x * S)}" cy="${f1(z * S)}" r="16" fill="${ACCENT}"/>` + text(x, z + 0.004, n, { col: "#fff", bold: true, size: 21 });

/* Positions de départ. Uke regarde vers +x, pied droit devant. */
const UKE = { R: [0.28, 0.08, 0], L: [-0.26, -0.09, 55] };
const GYAKU = { L: [0.96, 0.09, 180], R: [1.46, -0.09, 125] };   /* garde opposée : pied gauche devant */
const AI = { R: [0.98, -0.09, 180], L: [1.48, 0.09, 235] };      /* même garde : pied droit devant */

/* Un schéma : départ de tori, puis une liste de pas :
   { f: pied, to: [x, z, angle], via: point de passage (arc), n: numéro, at: où poser le numéro }
   { yaw: { L: angle, R: angle }, turn: [centre, rayon, angle de départ, angle d'arrivée], n, at } : pivot sur place */
function render(d) {
  const rnd = rng(11);
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (pts) => { for (const p of pts) { bounds[0] = Math.min(bounds[0], p[0]); bounds[1] = Math.min(bounds[1], p[1]); bounds[2] = Math.max(bounds[2], p[0]); bounds[3] = Math.max(bounds[3], p[1]); } };
  const print = (pos, side, style) => {
    const poly = foot(pos[0], pos[1], pos[2], side);
    grow(poly);
    const path = closedPath(jitter(resample(poly, 5), rnd, 0.5));
    if (style === "uke") return `<path d="${path}" fill="#fff" stroke="${PENCIL}" stroke-width="2.4"/>`;
    if (style === "ghost") return `<path d="${path}" fill="none" stroke="${FAR}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    if (style === "start") return `<path d="${path}" fill="#f0f0f0" stroke="${FAR}" stroke-width="2" stroke-dasharray="7 4"/>`;
    return `<path d="${path}" fill="${TONE}" stroke="${PENCIL}" stroke-width="2.6"/>`;
  };
  let under = "", feet = "", over = "";
  /* uke et sa ligne d'attaque */
  under += arrow([-0.62, 0], [0.74, 0], null, { col: "#b5b5b5", w: 2.6, dash: "8 7", head: 12 });
  feet += print(UKE.L, "L", "uke") + print(UKE.R, "R", "uke");
  const ul = d.uke || [-0.50, -0.32];
  over += text(ul[0], ul[1], "uke");
  grow([P(ul[0] - 0.14, ul[1] - 0.08), P(ul[0] + 0.14, ul[1] + 0.08)]);
  /* tori */
  const cur = { L: d.start.L.slice(), R: d.start.R.slice() };
  const moved = { L: false, R: false };
  feet += print(cur.L, "L", "start") + print(cur.R, "R", "start");
  const sideOf = (a, b) => (a[1] >= b[1] ? 1 : -1);
  over += text(cur.L[0] + 0.03, cur.L[1] + sideOf(cur.L, cur.R) * 0.19, "G", { size: 18 }) + text(cur.R[0] + 0.05, cur.R[1] + sideOf(cur.R, cur.L) * 0.19, "D", { size: 18 });
  const ml = d.me || [Math.max(cur.L[0], cur.R[0]) + 0.36, (cur.L[1] + cur.R[1]) / 2];
  over += text(ml[0], ml[1], "toi");
  grow([P(ml[0] - 0.12, ml[1] - 0.08), P(ml[0] + 0.12, ml[1] + 0.08)]);
  for (const st of d.steps) {
    if (st.yaw) {
      for (const s of ["L", "R"]) if (st.yaw[s] !== undefined) { cur[s] = [cur[s][0], cur[s][1], st.yaw[s]]; moved[s] = true; }
      if (st.turn) { over += turn(...st.turn); const [c, r] = st.turn; grow([P(c[0] - r, c[1] - r), P(c[0] + r, c[1] + r)]); }
    } else {
      const from = cur[st.f], to = st.to;
      if (moved[st.f]) feet += print(from, st.f, "ghost");
      const [a, b] = shorten(from, to, 0.13, 0.22);
      over += arrow(st.via ? shorten(from, st.via, 0.13, 0)[0] : a, st.via ? shorten(st.via, to, 0, 0.22)[1] : b, st.via || null);
      if (st.via) grow([P(st.via[0], st.via[1])]);
      cur[st.f] = to.slice(); moved[st.f] = true;
    }
    if (st.n) { const at = st.at; over += badge(at[0], at[1], st.n); grow([P(at[0] - 0.11, at[1] - 0.11), P(at[0] + 0.11, at[1] + 0.11)]); }
  }
  for (const s of ["L", "R"]) if (moved[s]) feet += print(cur[s], s, "tori");
  /* sens de la coupe ou de la projection */
  if (d.end) { over += arrow(d.end[0], d.end[1], d.end[2] || null, { w: 6, head: 19 }); grow([P(...d.end[0]), P(...d.end[1])]); }
  grow([P(-0.62, -0.44), P(0.3, 0.2)]);
  const pad = 20;
  let [x0, y0, x1, y1] = bounds;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  let w = x1 - x0, h = y1 - y0;
  /* légende : sous le schéma, dans la marge de la feuille carrée */
  const legend = (y) => text((x0 + w / 2) / S, y / S, "gris : tes pas, dans l'ordre · pointillé : ton départ", { size: w / 27, col: "#777" });
  if (w < h) { x0 -= (h - w) / 2; w = h; } else { y0 -= (w - h) / 2; h = w; }
  over += legend(Math.min(y0 + h - 26, y1 + 34));
  const vb = [x0, y0, w, h].map((v) => Math.round(v)).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img"><rect x="${Math.round(x0)}" y="${Math.round(y0)}" width="${Math.round(w)}" height="${Math.round(h)}" fill="#fff"/>${under}<g stroke-linejoin="round" stroke-linecap="round">${feet}</g>${over}</svg>`;
}

const diagrams = {
  "pas-irimi-tenkan": {
    title: "Irimi-tenkan : 1. ton pied avant entre à l'extérieur du pied d'uke ; 2. tu pivotes sur ce pied et l'autre recule en cercle. Tu finis à côté de lui, tourné comme lui",
    start: GYAKU,
    steps: [
      { f: "L", to: [0.44, 0.46, 180], n: 1, at: [0.70, 0.62] },
      { yaw: { L: 0 } },
      { f: "R", to: [-0.12, 0.66, 305], via: [1.10, 1.22], n: 2, at: [-0.36, 0.52] }
    ]
  },
  "pas-shiho": {
    title: "Shihô-nage (omote) : 1. ton pied arrière passe devant uke, bras levés ; 2. tu pivotes sur place, sous son bras ; 3. tu coupes en avançant le pied avant",
    start: GYAKU, me: [1.56, -0.42],
    steps: [
      { f: "R", to: [0.46, 0.56, 185], n: 1, at: [0.30, 0.84] },
      { yaw: { L: 0, R: 305 }, turn: [[0.78, 0.50], 0.17, 195, 345], n: 2, at: [0.78, 0.82] },
      { f: "L", to: [1.44, 0.14, 0], n: 3, at: [1.46, 0.42] }
    ],
    end: [[1.72, -0.12], [2.18, -0.12]]
  },
  "pas-ikkyo": {
    title: "Entrée omote (ikkyô, nikyô, sankyô) : 1. ton pied avant entre quand les mains se rencontrent ; 2. grand pas du pied arrière vers son centre, en coupant son bras ; 3. encore un pas, puis à genoux",
    start: AI, uke: [-0.44, 0.36],
    steps: [
      { f: "R", to: [0.78, -0.12, 180], n: 1, at: [0.84, -0.40] },
      { f: "L", to: [0.20, -0.42, 176], n: 2, at: [0.30, -0.70] },
      { f: "R", to: [-0.44, -0.38, 180], n: 3, at: [-0.36, -0.66] }
    ],
    end: [[-0.66, -0.16], [-1.12, -0.16]]
  },
  "pas-ryote-ikkyo": {
    title: "Sur ryôte-dori : 1. tu recules le pied arrière et tu descends, uke est tiré vers l'avant ; 2 et 3. tu remontes, tu prends son bras et tu avances de deux pas en le coupant",
    start: GYAKU, uke: [-0.44, 0.36], me: [1.30, 0.40],
    steps: [
      { f: "R", to: [1.80, -0.30, 118], n: 1, at: [2.02, -0.02] },
      { f: "R", to: [0.62, -0.40, 180], n: 2, at: [0.72, -0.68] },
      { f: "L", to: [0.00, -0.40, 178], n: 3, at: [0.10, -0.68] }
    ],
    end: [[-0.22, -0.18], [-0.68, -0.18]]
  },
  "pas-tenchi": {
    title: "Tenchi-nage : 1. ton pied avant part en diagonale, du côté de la main « terre » ; 2. ton pied arrière entre profondément derrière uke, du côté de la main « ciel »",
    start: GYAKU,
    steps: [
      { f: "L", to: [0.60, 0.50, 195], n: 1, at: [0.78, 0.76] },
      { f: "R", to: [-0.30, 0.34, 172], n: 2, at: [-0.26, 0.62] }
    ],
    end: [[-0.44, 0.02], [-0.90, 0.02]]
  },
  "pas-irimi": {
    title: "Irimi-nage : 1. ton pied arrière entre dans le dos d'uke, à l'extérieur de son bras ; 2. omote : tu avances encore en coupant. Ura : après 1, tenkan, puis un pas en avant pour projeter",
    start: AI,
    steps: [
      { f: "L", to: [0.20, 0.52, 180], n: 1, at: [0.44, 0.76] },
      { f: "R", to: [-0.46, 0.36, 180], n: 2, at: [-0.40, 0.64] }
    ],
    end: [[-0.62, 0.04], [-1.08, 0.04]]
  },
  "pas-tenshin": {
    title: "Ouverture sur yokomen : tu pivotes sur le pied avant, le pied arrière recule en cercle ; la frappe passe devant toi et tu la rabats vers le bas. Ensuite : entrer dans son dos (irimi-nage) ou prendre la main (kote-gaeshi)",
    start: GYAKU,
    steps: [
      { yaw: { L: 105 } },
      { f: "R", to: [1.10, 0.74, 38], via: [1.86, 0.52], n: 1, at: [1.40, 0.92] }
    ]
  },
  "pas-direct": {
    title: "Entrée directe : 1. ton pied avant entre sur l'attaque, une main sur son avant-bras, l'autre vers son visage ; 2 et 3. tu avances en coupant son bras, comme pour ikkyô",
    start: GYAKU, uke: [-0.44, 0.36],
    steps: [
      { f: "L", to: [0.74, -0.04, 180], n: 1, at: [0.84, 0.26] },
      { f: "R", to: [0.26, -0.44, 180], n: 2, at: [0.36, -0.72] },
      { f: "L", to: [-0.36, -0.40, 178], n: 3, at: [-0.28, -0.68] }
    ],
    end: [[-0.58, -0.16], [-1.04, -0.16]]
  }
};

/* Pour chaque mouvement du programme : le schéma (s'il y en a un) et le déplacement en une phrase. */
const moves = {
  "tachi.ryote.ikkyo": ["pas-ryote-ikkyo", "Tu recules en descendant pour tirer uke vers l'avant, tu remontes en levant son bras du tranchant de la main, puis tu coupes et tu avances."],
  "tachi.ryote.nikyo": ["pas-ryote-ikkyo", "Même entrée que sur ikkyô : reculer en descendant, remonter, couper en avançant ; nikyô se place ensuite."],
  "tachi.ryote.shiho": ["pas-shiho", "Un pas devant uke en levant les bras comme un sabre, pivot sous son bras, coupe face à lui."],
  "tachi.ryote.tenchi": ["pas-tenchi", "Un pas en diagonale côté « terre », puis un grand pas derrière lui côté « ciel »."],
  "tachi.katate.sankyo": [null, "Tu t'ouvres en posant ta main libre sur la sienne, tu recules pour étirer son bras, tu le lèves et tu passes dessous en pivotant : sankyô devant toi, puis tu coupes vers l'avant."],
  "tachi.katate.kote": ["pas-irimi-tenkan", "Irimi-tenkan, tu continues de tourner pour l'emmener, tu te replaces face à lui en reculant un pied, puis tu coupes en avançant."],
  "tachi.katate.kaitenSoto": [null, "Tu entres avec un atemi au visage, tu lèves le bras saisi et tu pivotes dessous ; tu coupes vers le bas en reculant, main sur sa nuque, puis tu avances pour pousser son bras."],
  "tachi.katate.kokyuNage": ["pas-irimi-tenkan", "Irimi-tenkan, puis ton bras s'étend loin devant et tu coupes en descendant sur la jambe avant."],
  "tachi.morote.ikkyo": ["pas-irimi-tenkan", "Tu descends, irimi-tenkan en levant le bras comme un sabre ; uke est emmené autour de toi, tu coupes et tu prends ikkyô."],
  "tachi.morote.kote": ["pas-irimi-tenkan", "Irimi-tenkan en levant le bras, tu coupes, tu te replaces face à lui et tu prends sa main."],
  "tachi.morote.udeKime": ["pas-irimi-tenkan", "Tenkan en levant le bras pour l'emmener, puis tu entres devant lui, ton bras sous son coude, et tu avances du pied du même côté."],
  "tachi.morote.shiho": ["pas-shiho", "Tu retournes ta main, tranchant levé, un pas devant uke, pivot sous son bras, coupe."],
  "tachi.shomen.nikyo": ["pas-ikkyo", "Entrée d'ikkyô : le pied avant entre, grand pas en coupant son bras. En ura, tu pivotes derrière lui avant de placer la clé."],
  "tachi.shomen.sankyo": ["pas-ikkyo", "Entrée d'ikkyô, contrôle à hauteur de hanche, puis tu prends sankyô et tu passes devant lui."],
  "tachi.shomen.irimiOU": ["pas-irimi", "Omote : tu entres dans son dos et tu coupes tout de suite. Ura : même entrée, tenkan pour le faire tourner, puis un pas en avant."],
  "tachi.yokomen.sankyo": ["pas-direct", "Première forme : entrée directe sur la frappe, tu coupes comme pour ikkyô, puis tu prends sankyô."],
  "tachi.yokomen.irimi": ["pas-tenshin", "Tu t'ouvres en pivotant et tu rabats la frappe vers le bas, puis tu entres dans son dos, tenkan, et tu projettes."],
  "tachi.yokomen.tenchi": ["pas-tenchi", "Entrée directe sur la frappe : une main descend, l'autre monte, grand pas derrière lui."],
  "tachi.yokomen.kote": ["pas-tenshin", "Tu t'ouvres en pivotant et tu rabats la frappe vers le bas, tu prends sa main, puis tu coupes en avançant."],
  "tachi.tsuki.kote": ["pas-irimi-tenkan", "Tu sors de la ligne à l'extérieur du coup (irimi-tenkan), ta main sur son poignet ; tu recules pour l'étirer, puis tu coupes en avançant."],
  "suwari.katate.ikkyo": [null, "À genoux, les pas se font en shikkô : tu sors de la ligne, puis tu avances vers son centre en coupant son bras."],
  "suwari.katate.nikyo": [null, "Même entrée que sur ikkyô, en shikkô ; nikyô se place ensuite."],
  "suwari.shomen.nikyo": ["pas-ikkyo", "Les mêmes pas, à genoux (shikkô) : le genou avant entre, grand pas en coupant son bras."],
  "suwari.shomen.sankyo": ["pas-ikkyo", "Les mêmes pas, à genoux (shikkô) : le genou avant entre, grand pas en coupant son bras, puis sankyô."],
  "suwari.shomen.kote": [null, "À genoux : tu sors de la ligne en pivotant (tenkan en shikkô), tu prends sa main, puis tu coupes en avançant un genou."],
  "hanmi.katate.shiho": ["pas-shiho", "Les mêmes pas, à genoux : tu passes devant uke un genou levé, tu pivotes sous son bras, tu coupes."],
  "hanmi.katate.kaitenUS": [null, "Uchi : tu avances à genoux sous son bras et tu pivotes. Soto : tu restes à l'extérieur. Ensuite, coupe vers le bas, main sur la nuque, bras poussé vers l'avant."],
  "hanmi.ryote.shiho": ["pas-shiho", "Les mêmes pas, à genoux : tu passes devant uke un genou levé, tu pivotes sous son bras, tu coupes."],
  "zagi.ryote.kokyuHo": [null, "Pas de déplacement : tu restes en seiza, puis tu suis uke en pivotant sur les genoux, orteils relevés."]
};

module.exports = { diagrams, moves, render };
