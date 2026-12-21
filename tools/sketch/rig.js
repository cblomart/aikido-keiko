"use strict";

/* Petit mannequin 3D pour dessiner les mouvements « au crayon ».
   Chaque personnage est défini par la position de son bassin, son orientation,
   la courbure de son dos, et des cibles pour ses mains et ses pieds.
   Les coudes et les genoux sont calculés (longueurs des membres constantes),
   ce qui garantit des proportions identiques sur tous les dessins. */

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const n = len(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const mix = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
const rad = (d) => d * Math.PI / 180;

/* Repère local : f = devant, u = haut, l = gauche. */
function yawFrame(deg) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  return { f: [c, 0, -s], u: [0, 1, 0], l: [-s, 0, -c] };
}

function rotF(fr, o) {
  let { f, u, l } = fr;
  const twist = rad(o.twist || 0), pitch = rad(o.pitch || 0), roll = rad(o.roll || 0);
  let c = Math.cos(twist), s = Math.sin(twist);
  [f, l] = [add(mul(f, c), mul(l, s)), sub(mul(l, c), mul(f, s))];
  c = Math.cos(pitch); s = Math.sin(pitch);
  [f, u] = [sub(mul(f, c), mul(u, s)), add(mul(u, c), mul(f, s))];
  c = Math.cos(roll); s = Math.sin(roll);
  [u, l] = [add(mul(u, c), mul(l, s)), sub(mul(l, c), mul(u, s))];
  return { f, u, l };
}

const comb = (fr, v) => add(add(mul(fr.f, v[0]), mul(fr.u, v[1])), mul(fr.l, v[2]));

const L = {
  waist: 0.20, chest: 0.30, shoulderW: 0.185, shoulderDrop: 0.04,
  hipW: 0.095, hipDrop: 0.03,
  upperArm: 0.30, foreArm: 0.27, hand: 0.11,
  thigh: 0.45, shin: 0.43, neck: 0.08, headR: 0.105
};

function ik(root, target, l1, l2, pole) {
  const d = sub(target, root);
  let D = len(d);
  const max = l1 + l2 - 1e-3, min = Math.abs(l1 - l2) + 1e-3;
  let reach = true;
  if (D > max) { reach = D - max; D = max; }
  if (D < min) D = min;
  const dir = norm(d);
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let perp = sub(pole, mul(dir, dot(pole, dir)));
  if (len(perp) < 1e-4) perp = cross(dir, [0.3, 0.1, 0.9]);
  perp = norm(perp);
  return { mid: add(add(root, mul(dir, a)), mul(perp, h)), end: add(root, mul(dir, D)), reach };
}

const warnings = [];

/* ---------- La main ----------
   Repère de la main : d = du poignet vers les jointures, n = direction vers laquelle regarde la paume,
   t = côté du pouce. Une main qui saisit enserre le membre comme un manche : le membre passe en travers
   de la paume, à la base des doigts, les doigts font le tour d'un côté et le pouce de l'autre. */
const HAND = { palmC: 0.072, palmT: 0.013 };
const FING = [
  { t: 0.031, d: 0.094, len: 0.072, r: 0.0092 },   /* index */
  { t: 0.010, d: 0.099, len: 0.080, r: 0.0094 },   /* majeur */
  { t: -0.011, d: 0.095, len: 0.074, r: 0.0090 },  /* annulaire */
  { t: -0.031, d: 0.085, len: 0.058, r: 0.0082 }   /* auriculaire */
];
const THUMB = { d: 0.030, t: 0.034, n: 0.004, l1: 0.042, l2: 0.032, r: 0.0105 };
/* c1, c2 : flexion des doigts (degrés) ; fan : écartement ; th : pouce, deux segments en composantes (d, t, n) */
const POSES = {
  open: { c1: 8, c2: 12, fan: [6, 1, -4, -10], th: [[0.55, 0.80, 0.05], [0.78, 0.60, 0.05]] },
  blade: { c1: 3, c2: 5, fan: [1, 0, -1, -2], th: [[0.90, 0.38, 0.20], [0.97, 0.10, 0.22]] },
  spread: { c1: 5, c2: 8, fan: [13, 4, -6, -17], th: [[0.40, 0.90, 0.0], [0.62, 0.78, 0.0]] },
  relax: { c1: 22, c2: 30, fan: [3, 0, -2, -5], th: [[0.70, 0.55, 0.40], [0.85, 0.30, 0.42]] },
  cup: { c1: 30, c2: 36, fan: [5, 1, -3, -8], th: [[0.45, 0.72, 0.45], [0.70, 0.48, 0.50]] },
  fist: { c1: 86, c2: 98, fan: [0, 0, 0, 0], th: [[0.55, 0.35, 0.75], [0.30, -0.80, 0.50]] }
};

/* Chaîne de deux phalanges qui épouse un cylindre (coordonnées dans le plan d-n, centre du cylindre à l'origine). */
function wrap2(p0, l1, l2, rho1, rho2, sign) {
  const r0 = Math.hypot(p0[0], p0[1]), a0 = Math.atan2(p0[1], p0[0]);
  const step = (ra, rb, l) => Math.acos(Math.max(-1, Math.min(1, (ra * ra + rb * rb - l * l) / (2 * ra * rb))));
  const a1 = a0 + sign * step(r0, rho1, l1);
  const a2 = a1 + sign * step(rho1, rho2, l2);
  return [[rho1 * Math.cos(a1), rho1 * Math.sin(a1)], [rho2 * Math.cos(a2), rho2 * Math.sin(a2)]];
}

function handParts(W, d, n, t, pose, wrap) {
  const pt = (xd, xt, xn) => add(add(add(W, mul(d, xd)), mul(t, xt)), mul(n, xn));
  const P = POSES[pose] || POSES.open;
  const out = [];
  out.push({ name: "palm", spheres: [[pt(0.012, 0.024, 0), 0.013], [pt(0.012, -0.024, 0), 0.013], [pt(0.090, 0.034, 0), 0.013], [pt(0.081, -0.034, 0), 0.012], [pt(0.048, 0.036, 0.004), 0.015]] });
  const near = [], far = [];
  FING.forEach((f, i) => {
    let p0 = pt(f.d, f.t, 0), p1, p2;
    if (wrap) {
      const cd = wrap.cd + f.t * (wrap.slope || 0), rr = wrap.r2 || wrap.r;
      const [a, b] = wrap2([f.d - cd, -wrap.cn], f.len * 0.52, f.len * 0.48, rr + f.r + 0.002, rr + f.r + 0.001, 1);
      p1 = pt(cd + a[0], f.t, wrap.cn + a[1]); p2 = pt(cd + b[0], f.t, wrap.cn + b[1]);
    } else {
      const fa = rad(P.fan[i]), c1 = rad(P.c1), c2 = rad(P.c1 + P.c2);
      const df = add(mul(d, Math.cos(fa)), mul(t, Math.sin(fa)));
      p1 = add(p0, mul(add(mul(df, Math.cos(c1)), mul(n, Math.sin(c1))), f.len * 0.52));
      p2 = add(p1, mul(add(mul(df, Math.cos(c2)), mul(n, Math.sin(c2))), f.len * 0.48));
    }
    if (wrap) { near.push([p0, f.r + 0.0012], [p1, f.r]); far.push([p1, f.r], [p2, f.r - 0.0012]); return; }
    out.push({ name: "f" + i + "a", spheres: [[p0, f.r + 0.0012], [p1, f.r]] });
    out.push({ name: "f" + i + "b", spheres: [[p1, f.r], [p2, f.r - 0.0012]] });
  });
  /* main qui saisit : les quatre doigts serrés forment un seul bloc (deux rangées de phalanges). Dessinés
     un à un, à cette échelle, ils se mêlent à ceux de l'autre main et on ne lit plus rien. */
  if (wrap) { out.push({ name: "fa", spheres: near }); out.push({ name: "fb", spheres: far }); }
  /* pouce */
  let q0, q1, q2;
  if (wrap && wrap.thumb !== "along" && wrap.thumb !== "back") {
    const tt = THUMB.t + 0.008;
    q0 = pt(THUMB.d, tt, THUMB.n);
    const cd = wrap.cd + tt * (wrap.slope || 0), rr = wrap.r2 || wrap.r;
    const [a, b] = wrap2([THUMB.d - cd, THUMB.n - wrap.cn], THUMB.l1, THUMB.l2, rr + THUMB.r + 0.002, rr + THUMB.r + 0.001, -1);
    q1 = pt(cd + a[0], tt, wrap.cn + a[1]); q2 = pt(cd + b[0], tt, wrap.cn + b[1]);
  } else {
    /* pouce allongé : "along" le long du membre tenu, "back" en travers, de l'autre côté que les doigts */
    const th = !wrap ? P.th : wrap.thumb === "back" ? [[-0.45, 0.80, 0.38], [-0.20, 0.92, 0.32]] : [[0.10, 0.92, 0.32], [0.30, 0.94, 0.10]];
    q0 = pt(THUMB.d, THUMB.t, THUMB.n);
    const v = (c) => norm(add(add(mul(d, c[0]), mul(t, c[1])), mul(n, c[2])));
    q1 = add(q0, mul(v(th[0]), THUMB.l1)); q2 = add(q1, mul(v(th[1]), THUMB.l2));
  }
  out.push({ name: "tha", spheres: [[q0, THUMB.r + 0.002], [q1, THUMB.r]] });
  out.push({ name: "thb", spheres: [[q1, THUMB.r], [q2, THUMB.r - 0.0012]] });
  return out;
}

/* Nom de la partie du corps comprise entre deux articulations (pour l'ordre de tracé d'une saisie). */
function limbOf(a, b) {
  const side = a.slice(-1);
  const key = [a.slice(0, -1), b.slice(0, -1)].sort().join("+");
  const map = { "E+wrist": "farm", "E+S": "uarm", "A+K": "shin", "H+K": "thigh", "hand+wrist": "hand_palm", "knuck+wrist": "hand_palm" };
  return map[key] ? map[key] + side : null;
}

function solve(spec, ctx, scene) {
  const Y = yawFrame(spec.face || 0);
  const R = rotF(Y, { pitch: spec.pitch || 0, roll: spec.roll || 0 });
  const P = spec.pos;
  const lean = spec.lean || 0, side = spec.side || 0, twist = spec.twist || 0;
  const Wf = rotF(R, { pitch: lean * 0.4, roll: side * 0.5, twist: twist * 0.3 });
  const C = rotF(Wf, { pitch: lean * 0.6, roll: side * 0.5, twist: twist * 0.7 });
  const W = add(P, mul(Wf.u, L.waist));
  const N = add(W, mul(C.u, L.chest));
  const h = spec.head || {};
  const Hf = rotF(C, { pitch: h.pitch || 0, roll: h.roll || 0, twist: h.yaw || 0 });
  const Hc = add(add(N, mul(C.u, L.neck)), mul(Hf.u, L.headR + 0.01));
  const j = { P, W, N, Hc, R, C, Hf, Y };

  for (const [s, sg] of [["L", 1], ["R", -1]]) {
    j["S" + s] = add(add(N, mul(C.u, -L.shoulderDrop)), mul(C.l, sg * L.shoulderW));
    j["H" + s] = add(add(P, mul(R.u, -L.hipDrop)), mul(R.l, sg * L.hipW));
  }

  const res = (t, S, K) => {
    if (typeof t !== "function") return t;
    try { const v = t(ctx, j, S, K); return v && v.every(Number.isFinite) ? v : null; } catch (e) { return null; }
  };
  const perpTo = (v, axis) => sub(v, mul(axis, dot(v, axis)));

  for (const [s, sg] of [["L", 1], ["R", -1]]) {
    const a = spec["arm" + s] || {};
    const S = j["S" + s];
    let t = res(a.to, S);
    let frame = null, wrap = null, rel = null;
    /* saisie : le membre de l'autre passe en travers de la paume.
       over = côté du membre où se pose la main ; fingers = sens dans lequel partent les doigts. */
    const g = a.grip;
    if (g) {
      const o = ctx[g.who];
      if (o && o[g.a] && o[g.b]) {
        const axis = norm(sub(o[g.b], o[g.a]));
        let G = mix(o[g.a], o[g.b], g.t ?? 0);
        const off = res(g.off, S); if (off) G = add(G, off);
        const r = g.r ?? 0.030;
        let over = res(g.over, S) || sub(S, G);
        over = perpTo(over, axis);
        if (len(over) < 1e-4) over = cross(axis, [0.3, 0.9, 0.1]);
        over = norm(over);
        const side = cross(axis, over);
        const hint = res(g.fingers, S) || add(norm(sub(G, S)), mul(C.f, 0.4));
        /* Une main reste à peu près dans le prolongement de son avant-bras. Deux libertés pour y arriver :
           - la prise est oblique, le membre traverse la paume en biais (g.skew : biais maximal, en degrés) ;
           - la paume peut glisser un peu autour du membre par rapport au côté demandé (g.slide, en degrés). */
        const me = ctx[spec.name];
        const fa0 = norm(me ? sub(me["wrist" + s], me["E" + s]) : sub(G, S));
        const lim = rad(g.skew ?? 34), slide = g.slide ?? 35;
        let best = null;
        for (let th = -slide; th <= slide + 1e-6; th += 5) {
          const ov = add(mul(over, Math.cos(rad(th))), mul(side, Math.sin(rad(th))));
          const n1 = mul(ov, -1);
          const tau = norm(cross(axis, n1));
          let d1 = dot(tau, hint) >= 0 ? tau : mul(tau, -1);
          const fa = perpTo(fa0, n1);
          const sig = Math.max(-lim, Math.min(lim, Math.atan2(dot(fa, axis), dot(fa, d1))));
          d1 = norm(add(mul(d1, Math.cos(sig)), mul(axis, Math.sin(sig))));
          const bend = Math.acos(Math.max(-1, Math.min(1, dot(d1, fa0)))) * 180 / Math.PI;
          const cost = bend + Math.abs(th) * 0.4;
          if (!best || cost < best.cost) best = { cost, d: d1, n: n1 };
          if (!slide) break;
        }
        const d = best.d, n = best.n;
        frame = { d, n };
        t = sub(sub(G, mul(n, r + HAND.palmT)), mul(d, HAND.palmC));
        wrap = { cd: HAND.palmC, cn: r + HAND.palmT, r, thumb: g.thumb, axis };
        rel = { who: g.who, part: g.part || limbOf(g.a, g.b), G };
      }
    }
    /* main posée à plat sur une surface de l'autre (at = point de la surface, normal = sa normale sortante) */
    const pr = a.press;
    if (pr && !frame) {
      const at = res(pr.at, S), nrm = res(pr.normal, S);
      if (at && nrm) {
        const n = mul(norm(nrm), -1);
        let d = perpTo(res(pr.fingers, S) || sub(at, S), n);
        if (len(d) < 1e-4) d = cross(n, [0.3, 0.9, 0.1]);
        d = norm(d);
        frame = { d, n };
        t = sub(add(at, mul(n, -(HAND.palmT + (pr.gap ?? 0.004)))), mul(d, pr.along ?? 0.06));
        if (pr.part) rel = { who: pr.who, part: pr.part, G: at };
      }
    }
    const given = !!t;
    if (!t) t = add(S, comb(C, [0.10, -0.53, sg * 0.07]));
    const pv = a.pole || [-0.5, -0.6, 0.5];
    /* pole : dans le repère du buste (arrière, haut, dehors) ; poleW : direction absolue */
    const r = ik(S, t, L.upperArm, L.foreArm, res(a.poleW, S) || comb(C, [pv[0], pv[1], sg * pv[2]]));
    if (given && r.reach !== true && scene.final) warnings.push(`${scene.id}: ${spec.name}.arm${s} trop court de ${(r.reach * 100).toFixed(0)} cm`);
    j["E" + s] = r.mid; j["wrist" + s] = r.end;
    let d, n;
    if (frame) { d = frame.d; n = frame.n; } else {
      d = res(a.hand, S); d = d ? norm(d) : norm(sub(r.end, r.mid));
      /* paume : par défaut tournée vers l'intérieur et un peu vers le bas */
      let ph = perpTo(res(a.palm, S) || add(mul(C.l, -sg), mul(C.u, -0.25)), d);
      if (len(ph) < 1e-4) ph = cross(d, [0.2, 0.9, 0.3]);
      n = norm(ph);
    }
    const th = s === "R" ? cross(d, n) : cross(n, d);
    if (wrap) {
      const ad = dot(wrap.axis, d), at = dot(wrap.axis, th);
      if (Math.abs(at) > 0.3) { wrap.slope = ad / at; wrap.r2 = wrap.r * (1 + 1 / Math.abs(at)) / 2; }
    }
    /* contrôle : un poignet ne se plie pas à angle droit (a.bent : pliure voulue, clé de poignet) */
    const bend = Math.acos(Math.max(-1, Math.min(1, dot(d, norm(sub(r.end, r.mid)))))) * 180 / Math.PI;
    if (given && scene.final && !a.bent && bend > (a.maxBend ?? 62)) warnings.push(`${scene.id}: ${spec.name}.arm${s} poignet plié de ${bend.toFixed(0)}°`);
    const pose = a.pose || (a.fist ? "fist" : wrap ? "grip" : a.press ? (a.press.pose || "cup") : given ? "open" : "relax");
    j["hd" + s] = d; j["hn" + s] = n; j["ht" + s] = th;
    j["palm" + s] = add(r.end, mul(d, 0.055));
    j["knuck" + s] = add(r.end, mul(d, 0.095));
    j["hand" + s] = add(r.end, mul(d, 0.10));
    j["tip" + s] = add(r.end, mul(d, 0.17));
    j["hp" + s] = { parts: handParts(r.end, d, n, th, pose, wrap), rel };
  }

  for (const [s, sg] of [["L", 1], ["R", -1]]) {
    const g = spec["leg" + s] || {};
    const H = j["H" + s];
    const kt = res(g.knee, H);
    let r;
    if (kt) {
      /* genou imposé (appuis au sol) : la cuisse vise le genou, le tibia vise la cheville */
      const K = add(H, mul(norm(sub(kt, H)), L.thigh));
      let at = res(g.to, H, K);
      if (!at) at = add(K, [0, -L.shin, 0]);
      r = { mid: K, end: add(K, mul(norm(sub(at, K)), L.shin)) };
    } else {
      let t = res(g.to, H);
      const given = !!t;
      if (!t) t = add([H[0], 0.08, H[2]], mul(Y.l, sg * 0.03));
      const pv = g.pole || [1, 0, 0.15];
      r = ik(H, t, L.thigh, L.shin, res(g.poleW, H) || comb(R, [pv[0], pv[1], sg * pv[2]]));
      if (given && r.reach !== true && scene.final) warnings.push(`${scene.id}: ${spec.name}.leg${s} trop court de ${(r.reach * 100).toFixed(0)} cm`);
    }
    j["K" + s] = r.mid; j["A" + s] = r.end;
    const A = r.end;
    const hz = (v) => norm([v[0], 0, v[2]]);
    const at = (v, y) => [v[0], y, v[2]];
    if (g.foot === "tuck") {
      /* orteils retournés (kiza) : le pied est dressé, talon en haut, les orteils au sol vers le genou */
      const k = hz(sub(r.mid, A));
      j["foot" + s] = [[add(A, mul(k, -0.035)), 0.038], [at(add(A, mul(k, 0.035)), 0.040), 0.040], [at(add(A, mul(k, 0.105)), 0.028), 0.028]];
      j["toe" + s] = at(add(A, mul(k, 0.105)), 0.028);
      continue;
    }
    if (g.foot === "back" || g.foot === "flat") {
      /* cou-de-pied au sol, orteils vers l'arrière (seiza, à plat ventre) */
      const fd = g.foot === "back" ? mul(Y.f, -1) : hz(sub(A, r.mid));
      j["foot" + s] = [[add(add(A, mul(fd, -0.04)), [0, -0.04, 0]), 0.040], [add(add(A, mul(fd, 0.07)), [0, -0.045, 0]), 0.042], [add(add(A, mul(fd, 0.17)), [0, -0.047, 0]), 0.030]];
      j["toe" + s] = add(add(A, mul(fd, 0.17)), [0, -0.047, 0]);
      continue;
    }
    const fd = Array.isArray(g.foot) ? hz(g.foot) : yawFrame((spec.face || 0) + (g.foot || 0)).f;
    /* pied à plat : talon, avant-pied plus large, orteils décalés vers l'intérieur (gros orteil) */
    const inner = mul(cross([0, 1, 0], fd), -sg);
    j["foot" + s] = [
      [at(add(A, mul(fd, -0.050)), 0.040), 0.040],
      [at(add(add(A, mul(fd, 0.105)), mul(inner, 0.008)), 0.038), 0.047],
      [at(add(add(A, mul(fd, 0.185)), mul(inner, 0.016)), 0.032), 0.032]
    ];
    j["toe" + s] = at(add(A, mul(fd, 0.185)), 0.032);
  }
  return j;
}

function partsOf(j, spec) {
  const out = [];
  const P = (name, spheres, o = {}) => out.push({ name, spheres, fig: spec.name, hatch: !!o.hatch, bias: o.bias || 0, kind: o.kind || "body", over: o.over || null, fine: !!o.fine, rel: o.rel || null, tone: o.tone || null });
  const hk = !!spec.hakama;
  P("head", [
    [add(j.Hc, mul(j.Hf.u, 0.02)), 0.10],
    [add(j.Hc, mul(j.Hf.u, -0.035)), 0.095],
    [add(j.Hc, comb(j.Hf, [0.035, -0.085, 0])), 0.06],
    [add(j.Hc, comb(j.Hf, [0.10, -0.02, 0])), 0.026]
  ], { kind: "head" });
  P("neck", [[j.N, 0.055], [add(j.Hc, mul(j.Hf.u, -0.07)), 0.05]], { bias: -0.02 });
  P("chest", [[j.SL, 0.07], [j.SR, 0.07], [add(j.N, comb(j.C, [0.02, -0.13, 0])), 0.135], [j.W, 0.125]]);
  P("belly", [[j.W, 0.125], [j.HL, 0.10], [j.HR, 0.10], [j.P, 0.125]], { hatch: hk });
  for (const s of ["L", "R"]) {
    /* les bras et les mains de tori sont grisés : dans une saisie on voit tout de suite à qui est la main */
    const tone = hk ? TONE : null;
    P("uarm" + s, [[j["S" + s], 0.056], [j["E" + s], 0.044]], { tone });
    P("farm" + s, [[j["E" + s], 0.044], [j["wrist" + s], 0.030]], { tone });
    const hp = j["hp" + s];
    for (const part of hp.parts) P("hand_" + part.name + s, part.spheres, { fine: true, rel: hp.rel, bias: part.name === "palm" ? 0 : 0.002, tone });
    if (!hk) {
      P("thigh" + s, [[j["H" + s], 0.088], [j["K" + s], 0.062]]);
      P("shin" + s, [[j["K" + s], 0.062], [j["A" + s], 0.045]]);
    }
    /* pied de tori : debout, il dépasse du bas de sa jambe de hakama ; à genoux, il garde sa vraie profondeur */
    const kneeling = ["tuck", "back", "flat"].includes((spec["leg" + s] || {}).foot);
    P("foot" + s, j["foot" + s], { bias: hk && kneeling ? 0.02 : -0.01, over: hk && !kneeling ? "hakama" + s : null });
  }
  if (hk) {
    /* hakama : une jambe large par côté, pour que la garde (quel pied est devant) reste lisible */
    for (const s of ["L", "R"]) {
      const hem = mix(j["K" + s], j["A" + s], 0.80);
      P("hakama" + s, [[j["H" + s], 0.118], [j["K" + s], 0.105], [hem, 0.108]], { hatch: true, bias: spec.hakamaBias || 0 });
    }
  }
  return out;
}

/* ---------- Projection et tracé ---------- */

function camera(az, el) {
  const a = rad(az), e = rad(el);
  const c = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const r = [Math.cos(a), 0, -Math.sin(a)];
  const u = cross(c, r);
  return { c, r, u };
}

const S = 220;
const proj = (cam, p) => [dot(p, cam.r) * S, -dot(p, cam.u) * S];

function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up = [];
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop();
  return lo.concat(up);
}

function circlePts(c, r, n = 14) {
  const out = [];
  for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n; out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
  return out;
}

function rng(seed) {
  let t = seed >>> 0;
  return () => { t += 0x6D2B79F5; let x = t; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

function resample(poly, step) {
  const out = [], n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n];
    const k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let t = 0; t < k; t++) out.push([a[0] + (b[0] - a[0]) * t / k, a[1] + (b[1] - a[1]) * t / k]);
  }
  return out;
}

function jitter(pts, rnd, amp) {
  const n = pts.length, p1 = rnd() * 6.28, p2 = rnd() * 6.28;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    const d = Math.hypot(nx, ny) || 1;
    const o = amp * (0.6 * Math.sin(i * 0.5 + p1) + 0.4 * Math.sin(i * 0.21 + p2)) + (rnd() - 0.5) * amp * 0.4;
    return [p[0] + nx / d * o, p[1] + ny / d * o];
  });
}

const f1 = (v) => (Math.round(v * 10) / 10).toString();

/* nombres séparés au plus court (le signe moins sert de séparateur) */
function pack(nums) {
  let out = "";
  for (const v of nums) {
    let t = f1(v);
    if (t === "-0") t = "0";
    if (t.startsWith("0.")) t = t.slice(1); else if (t.startsWith("-0.")) t = "-" + t.slice(2);
    out += (out && !t.startsWith("-") ? " " : "") + t;
  }
  return out;
}

function closedPath(pts) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const r1 = (v) => Math.round(v * 10) / 10;
  let cur = m(pts[n - 1], pts[0]).map(r1);
  let d = `M${pack(cur)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = m(p, pts[(i + 1) % n]).map(r1);
    d += "q" + pack([p[0] - cur[0], p[1] - cur[1], q[0] - cur[0], q[1] - cur[1]]);
    cur = q;
  }
  return d + "z";
}

function hatchLines(poly, rnd, spacing, angle) {
  const ca = Math.cos(angle), sa = Math.sin(angle);
  let lo = Infinity, hi = -Infinity;
  for (const p of poly) { const v = p[0] * ca + p[1] * sa; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  let d = "";
  for (let k = Math.ceil(lo / spacing) * spacing + rnd() * 1.5; k < hi; k += spacing) {
    const hits = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const va = a[0] * ca + a[1] * sa - k, vb = b[0] * ca + b[1] * sa - k;
      if ((va < 0) !== (vb < 0)) { const t = va / (va - vb); hits.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    if (hits.length >= 2) {
      const [a, b] = hits;
      const t0 = 0.06 + rnd() * 0.08, t1 = 0.94 - rnd() * 0.08;
      const x0 = a[0] + (b[0] - a[0]) * t0, y0 = a[1] + (b[1] - a[1]) * t0 + (rnd() - 0.5);
      const x1 = a[0] + (b[0] - a[0]) * t1, y1 = a[1] + (b[1] - a[1]) * t1 + (rnd() - 0.5);
      d += "M" + pack([x0, y0]) + "l" + pack([x1 - x0, y1 - y0]);
    }
  }
  return d;
}

function fib(n) {
  const out = [], g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y); out.push([Math.cos(g * i) * r, y, Math.sin(g * i) * r]); }
  return out;
}
const SPHERE = fib(260);

const PENCIL = "#4d4d4d";
const TONE = "#d6d6d6";
const FAR = "#8e8e8e";

const ACCENT = "#2c6a43";
const f2 = (v) => (Math.round(v * 100) / 100).toString();

/* Projette les parties des personnages et les trie de l'arrière vers l'avant.
   opt.near / opt.within : ne garder que ce qui est proche d'un point (pour le gros plan). */
function layout(scene, ctx, cam, opt = {}) {
  const items = [];
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (pts) => { for (const p of pts) { bounds[0] = Math.min(bounds[0], p[0]); bounds[1] = Math.min(bounds[1], p[1]); bounds[2] = Math.max(bounds[2], p[0]); bounds[3] = Math.max(bounds[3], p[1]); } };
  let shadows = "";
  for (const spec of scene.figs) {
    const j = ctx[spec.name];
    const ps = partsOf(j, spec);
    const ground = [];
    for (const part of ps) {
      if (opt.near && !part.spheres.some(([c, r]) => len(sub(c, opt.near)) < opt.within + r)) continue;
      const pts = [];
      let depth = 0;
      for (const [c, r] of part.spheres) {
        pts.push(...circlePts(proj(cam, c), r * S, part.fine ? 10 : 14));
        depth += dot(c, cam.c) / part.spheres.length;
        if (!opt.near && !part.fine && part.name !== "head" && part.name !== "neck") {
          const g = proj(cam, [c[0], 0, c[2]]);
          const rr = (r + 0.03) * S;
          for (let i = 0; i < 10; i++) { const a = i * 0.628; ground.push([g[0] + rr * Math.cos(a), g[1] + rr * Math.sin(a) * Math.abs(cam.c[1])]); }
        }
      }
      const poly = hull(pts);
      grow(poly);
      /* membres du côté éloigné : trait plus clair, pour lire la profondeur */
      const sideOf = part.name.slice(-1), other = sideOf === "L" ? "R" : "L";
      const isArm = /^(uarm|farm|hand)/.test(part.name), isLeg = /^(thigh|shin|foot|hakama)/.test(part.name);
      const root = isArm ? "S" : "H";
      /* scene.strong : membres à garder en trait plein même du côté éloigné, ex. ["T.armL"] */
      const kept = (isArm && scene.strongArms) || (scene.strong || []).includes(spec.name + "." + (isArm ? "arm" : "leg") + sideOf);
      const far = !kept && (isArm || isLeg) && dot(j[root + sideOf], cam.c) < dot(j[root + other], cam.c) - (isArm ? 0.07 : 0.05);
      items.push({ depth: depth + part.bias, raw: depth, poly, part, far });
    }
    /* cheveux : calotte arrière-haute de la tête, côté visible */
    const head = items.filter((it) => it.part.fig === spec.name && it.part.name === "head").pop();
    if (head) {
      const hairDir = norm(comb(j.Hf, [-0.5, 0.87, 0]));
      const hc = add(j.Hc, mul(j.Hf.u, 0.005));
      const hp = [];
      for (const n of SPHERE) if (dot(n, hairDir) > 0.1 && dot(n, cam.c) > 0.0) hp.push(proj(cam, add(hc, mul(n, 0.108))));
      if (hp.length > 6) items.push({ depth: head.depth + 0.002, poly: hull(hp), hair: true, part: { fig: spec.name, name: "hair" } });
    }
    if (!opt.near) {
      const sh = hull(ground);
      grow(sh);
      shadows += `<path d="${closedPath(resample(sh, 14))}" fill="#ececec"/>`;
    }
  }
  const bias = scene.bias || {};
  for (const it of items) { const k = it.part.fig + "." + it.part.name; if (bias[k]) it.depth += bias[k]; }
  /* une main qui saisit : chacune de ses parties passe devant ou derrière le membre tenu selon sa vraie position */
  for (const it of items) {
    const rl = it.part.rel;
    if (!rl) continue;
    const held = items.find((x) => x.part.fig === rl.who && x.part.name === rl.part);
    if (held) it.depth = held.depth + (it.raw - dot(rl.G, cam.c)) + it.part.bias;
  }
  for (const it of items) {
    if (!it.part.over) continue;
    const base = items.find((x) => x.part.fig === it.part.fig && x.part.name === it.part.over);
    if (base) it.depth = Math.max(it.depth, base.depth + 0.004);
  }
  items.sort((a, b) => a.depth - b.depth);
  return { items, shadows, bounds, grow };
}

/* Trace les parties au crayon. k : facteur sur l'épaisseur des traits (le gros plan est agrandi ensuite). */
function paint(items, rnd, scene, k = 1) {
  let body = "";
  for (const it of items) {
    if (it.hair) {
      body += `<path d="${closedPath(jitter(resample(it.poly, 7), rnd, 0.5))}" fill="#7d7d7d" stroke="${PENCIL}" stroke-width="${f2(k)}"/>`;
      continue;
    }
    const fine = it.part.fine;
    const base = resample(it.poly, fine ? 2.4 : 7);
    const sw = (fine ? 1.1 : it.far ? 1.5 : 1.9) * k;
    body += `<path d="${closedPath(jitter(base, rnd, fine ? 0.12 : 0.7))}" fill="${it.part.tone || "#fff"}" stroke="${it.far ? FAR : PENCIL}" stroke-width="${f2(sw)}" stroke-opacity=".9"/>`;
    if (it.part.hatch) body += `<path d="${hatchLines(it.poly, rnd, 5.5, scene.flip ? Math.PI - 0.9 : 0.9)}" fill="none" stroke="#7a7a7a" stroke-width="${f2(k)}" stroke-opacity=".75"/>`;
    if (!it.far && !fine) body += `<path d="${closedPath(jitter(resample(it.poly, 11), rnd, 1.1))}" fill="none" stroke="${PENCIL}" stroke-width="${f2(k)}" stroke-opacity=".4"/>`;
  }
  return body;
}

function renderScene(scene, opts = {}) {
  const az = opts.az ?? scene.cam?.az ?? 25, el = opts.el ?? scene.cam?.el ?? 12;
  const cam = camera(az, el);
  const rnd = rng(scene.seed || 7);
  scene.final = false;
  let ctx = {};
  for (let pass = 0; pass < 6; pass++) {
    scene.final = pass === 5;
    const next = {};
    for (const spec of scene.figs) next[spec.name] = solve(spec, ctx, scene);
    ctx = next;
  }

  const { items, shadows, bounds, grow } = layout(scene, ctx, cam);
  const body = paint(items, rnd, scene);

  /* Pas de tori : scene.steps = [{ who, side, from: [x, z] }] trace l'ancienne place du pied et une flèche au sol. */
  let floor = "";
  for (const st of scene.steps || []) {
    const sph = ctx[st.who]["foot" + st.side];
    const dlt = [st.from[0] - sph[1][0][0], 0, st.from[1] - sph[1][0][2]];
    const pts = [];
    for (const [c, r] of sph) pts.push(...circlePts(proj(cam, [c[0] + dlt[0], Math.min(c[1], 0.04), c[2] + dlt[2]]), r * S, 12));
    const poly = hull(pts);
    grow(poly);
    floor += `<path d="${closedPath(resample(poly, 5))}" fill="#fff" stroke="${ACCENT}" stroke-width="1.7" stroke-dasharray="4 3"/>`;
    const a = proj(cam, [sph[2][0][0] + dlt[0], 0.02, sph[2][0][2] + dlt[2]]), b = proj(cam, [sph[0][0][0], 0.02, sph[0][0][2]]);
    const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / dl, uy = (b[1] - a[1]) / dl;
    const e = [b[0] - ux * 6, b[1] - uy * 6], q = [a[0] + ux * 4, a[1] + uy * 4];
    if (dl > 22) {
      const ang = Math.atan2(uy, ux);
      const hx = (t) => `${f1(e[0] - 11 * Math.cos(ang + t))} ${f1(e[1] - 11 * Math.sin(ang + t))}`;
      floor += `<path d="M${f1(q[0])} ${f1(q[1])}L${f1(e[0])} ${f1(e[1])}M${hx(0.5)}L${f1(e[0])} ${f1(e[1])}L${hx(-0.5)}" fill="none" stroke="${ACCENT}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  }

  let arrows = "";
  for (const ar of scene.arrows || []) {
    const pts = (typeof ar === "function" ? ar(ctx) : ar).map((p) => proj(cam, p));
    grow(pts);
    const n = pts.length, e = pts[n - 1], q = pts[n - 2];
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    if (n === 2) d += `L${f1(e[0])} ${f1(e[1])}`;
    else if (n === 3) d += `Q${f1(pts[1][0])} ${f1(pts[1][1])} ${f1(e[0])} ${f1(e[1])}`;
    else d += `C${f1(pts[1][0])} ${f1(pts[1][1])} ${f1(pts[2][0])} ${f1(pts[2][1])} ${f1(e[0])} ${f1(e[1])}`;
    const ang = Math.atan2(e[1] - q[1], e[0] - q[0]);
    const hx = (a) => `${f1(e[0] - 16 * Math.cos(ang + a))} ${f1(e[1] - 16 * Math.sin(ang + a))}`;
    arrows += `<path d="${d}" fill="none" stroke="${ACCENT}" stroke-width="4.2" stroke-linecap="round"/>`;
    arrows += `<path d="M${hx(0.45)}L${f1(e[0])} ${f1(e[1])}L${hx(-0.45)}" fill="none" stroke="${ACCENT}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  /* Gros plan sur les mains : scene.zoom = { at, r (rayon montré, en m), k (agrandissement), corner, shift, az, el } */
  let loupe = "";
  /* ce que la loupe ne doit pas recouvrir : le contour de toutes les parties, et les flèches */
  const obstacles = [];
  for (const it of items) obstacles.push(...resample(it.poly, 9));
  for (const ar of scene.arrows || []) {
    const pts = (typeof ar === "function" ? ar(ctx) : ar).map((p) => proj(cam, p));
    for (let i = 0; i + 1 < pts.length; i++) for (let t = 0; t <= 1; t += 0.125) obstacles.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]);
  }
  const zooms = opts.noZoom || !scene.zoom ? [] : Array.isArray(scene.zoom) ? scene.zoom : [scene.zoom];
  zooms.forEach((z, zi) => {
    const F = typeof z.at === "function" ? z.at(ctx) : z.at;
    const cam2 = z.az !== undefined || z.el !== undefined ? camera(z.az ?? az, z.el ?? el) : cam;
    const rw = z.r ?? 0.14, k = z.k ?? 2.3, Rp = rw * S * k, r0 = rw * S;
    const lay = layout(scene, ctx, cam2, { near: F, within: rw + 0.06 });
    const body2 = paint(lay.items, rng(23), scene, 0.62);
    const c2 = proj(cam2, F), f = proj(cam, F);
    let cx, cy;
    if (z.corner) {
      cx = z.corner.includes("r") ? bounds[2] - Rp * 0.5 : bounds[0] + Rp * 0.5;
      cy = z.corner.includes("b") ? bounds[3] - Rp * 0.5 : bounds[1] + Rp * 0.5;
    } else {
      /* place libre : la loupe ne doit rien cacher du dessin ; on agrandit la feuille le moins possible
         et on reste près de ce qu'elle montre */
      const [bx0, by0, bx1, by1] = bounds;
      const size0 = Math.max(bx1 - bx0, by1 - by0);
      let best = null;
      for (let gy = by0 - Rp; gy <= by1 + Rp + 1; gy += 10) for (let gx = bx0 - Rp; gx <= bx1 + Rp + 1; gx += 10) {
        const df = Math.hypot(gx - f[0], gy - f[1]);
        if (df < Rp + r0 + 10) continue;
        let hit = 0;
        for (const q of obstacles) if (Math.hypot(q[0] - gx, q[1] - gy) < Rp + 7) hit++;
        const size = Math.max(Math.max(bx1, gx + Rp) - Math.min(bx0, gx - Rp), Math.max(by1, gy + Rp) - Math.min(by0, gy - Rp));
        const cost = hit * 60 + (size - size0) * 2.2 + df * 0.25 + (gy > f[1] ? 30 : 0);
        if (!best || cost < best.cost) best = { cost, gx, gy };
      }
      cx = best.gx; cy = best.gy;
    }
    if (z.shift) { cx += z.shift[0]; cy += z.shift[1]; }
    obstacles.push(...circlePts([cx, cy], Rp, 28), [cx, cy]);
    grow([[cx - Rp - 4, cy - Rp - 4], [cx + Rp + 4, cy + Rp + 4]]);
    const dx = cx - f[0], dy = cy - f[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
    const id = `z-${scene.id || "x"}-${Math.round(az)}-${Math.round(el)}-${zi}`.replace(/[^\w-]/g, "_");
    loupe += `<circle cx="${f1(f[0])}" cy="${f1(f[1])}" r="${f1(r0)}" fill="none" stroke="${PENCIL}" stroke-width="1.5" stroke-dasharray="5 4"/>`
      + (dl > r0 + Rp ? `<path d="M${f1(f[0] + ux * r0)} ${f1(f[1] + uy * r0)}L${f1(cx - ux * Rp)} ${f1(cy - uy * Rp)}" stroke="${PENCIL}" stroke-width="1.5" stroke-dasharray="5 4"/>` : "")
      + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Rp)}" fill="#fff" stroke="${PENCIL}" stroke-width="2.6"/>`
      + `<clipPath id="${id}"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Rp - 1.3)}"/></clipPath>`
      + `<g clip-path="url(#${id})" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(${f1(cx)} ${f1(cy)}) scale(${k}) translate(${f1(-c2[0])} ${f1(-c2[1])})">${body2}</g></g>`;
  });

  const pad = 16;
  let [x0, y0, x1, y1] = bounds;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const ratio = opts.ratio || 1;
  let w = x1 - x0, hgt = y1 - y0;
  if (w / hgt < ratio) { const nw = hgt * ratio; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / ratio; y0 -= (nh - hgt) / 2; hgt = nh; }
  /* scene.flip : le dessin est retourné comme dans un miroir, ce qui montre l'autre côté du corps */
  let drawing = `${shadows}${floor}<g stroke-linejoin="round" stroke-linecap="round">${body}</g>${arrows}${loupe}`;
  if (scene.flip) { drawing = `<g transform="scale(-1 1)">${drawing}</g>`; x0 = -(x0 + w); }
  const vb = [x0, y0, w, hgt].map((v) => Math.round(v)).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img"><rect x="${Math.round(x0)}" y="${Math.round(y0)}" width="${Math.round(w)}" height="${Math.round(hgt)}" fill="#fff"/>${drawing}</svg>`;
  return { svg, ctx };
}

/* Contrôle : seulement le gros plan, vu de n'importe où (sert à vérifier une saisie sous plusieurs angles). */
function renderCloseup(scene, at, rw, az, el, px = 420) {
  const cam = camera(az, el);
  scene.final = false;
  let ctx = {};
  for (let pass = 0; pass < 6; pass++) { const next = {}; for (const spec of scene.figs) next[spec.name] = solve(spec, ctx, scene); ctx = next; }
  const F = typeof at === "function" ? at(ctx) : at;
  const lay = layout(scene, ctx, cam, { near: F, within: rw + 0.06 });
  const k = px / (2 * rw * S);
  const body = paint(lay.items, rng(23), scene, 1.2 / k);
  const c = proj(cam, F);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px} ${px}"><rect width="${px}" height="${px}" fill="#fff"/><g stroke-linejoin="round" stroke-linecap="round" transform="translate(${px / 2} ${px / 2}) scale(${f2(k)}) translate(${f1(-c[0])} ${f1(-c[1])})">${body}</g></svg>`;
}

/* ---------- Contrôle de lisibilité ----------
   Ce que l'œil voit vraiment : pour chaque partie du corps, la part qui n'est pas recouverte par une
   partie dessinée devant elle. Sert à repérer un bras dont on voit la main mais pas l'épaule (il semble
   alors partir d'ailleurs) et à choisir le point de vue qui montre le mieux les quatre bras. */
function inside(poly, p) {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (Math.abs(c) < 1e-9) continue;
    if (!sign) sign = Math.sign(c); else if (Math.sign(c) !== sign) return false;
  }
  return true;
}
function solveAll(scene) {
  scene.final = false;
  let ctx = {};
  for (let pass = 0; pass < 6; pass++) { const next = {}; for (const spec of scene.figs) next[spec.name] = solve(spec, ctx, scene); ctx = next; }
  return ctx;
}
const isArm = (n) => /^(uarm|farm|hand_)/.test(n);
function visibility(scene, ctx, az, el) {
  const cam = camera(az, el);
  const { items } = layout(scene, ctx, cam);
  const vis = {};
  items.forEach((it, i) => {
    if (it.hair) return;
    /* points d'échantillonnage : le long de l'axe de la partie */
    const cs = it.part.spheres.map(([c]) => proj(cam, c));
    const pts = [];
    for (let k = 0; k + 1 < cs.length || k === 0; k++) {
      const a = cs[k], b = cs[Math.min(k + 1, cs.length - 1)];
      for (let t = 0.1; t <= 0.91; t += 0.2) pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      if (cs.length === 1) break;
    }
    let seen = 0;
    for (const p of pts) {
      let hidden = false;
      for (let j = i + 1; j < items.length && !hidden; j++) {
        const o = items[j];
        if (o.hair || (o.part.fig === it.part.fig && o.part.name.slice(0, 5) === it.part.name.slice(0, 5))) continue;
        /* un bras replié se cache lui-même (l'avant-bras devant le haut du bras) : on voit le coude, ce n'est pas un bras « greffé » */
        if (o.part.fig === it.part.fig && isArm(o.part.name) && isArm(it.part.name) && o.part.name.slice(-1) === it.part.name.slice(-1)) continue;
        if (inside(o.poly, p)) hidden = true;
      }
      if (!hidden) seen++;
    }
    vis[it.part.fig + "." + it.part.name] = seen / pts.length;
  });
  return vis;
}

module.exports = { renderScene, renderCloseup, solveAll, visibility, partsOf, yawFrame, add, sub, mul, norm, mix, len, dot, cross, warnings, L,
  draw: { hull, circlePts, closedPath, resample, jitter, rng, f1, PENCIL, FAR, ACCENT, TONE } };
