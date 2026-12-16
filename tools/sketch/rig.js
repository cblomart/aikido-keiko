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

  const res = (t, S) => {
    if (typeof t !== "function") return t;
    try { const v = t(ctx, j, S); return v && v.every(Number.isFinite) ? v : null; } catch (e) { return null; }
  };

  for (const [s, sg] of [["L", 1], ["R", -1]]) {
    const a = spec["arm" + s] || {};
    const S = j["S" + s];
    let t = res(a.to, S);
    /* saisie : la main enserre le membre de l'autre en arrivant en travers, jamais dans son axe */
    let gr = null;
    if (a.grip) {
      const g = a.grip, o = ctx[g.who];
      if (o && o[g.a] && o[g.b]) {
        const G = mix(o[g.a], o[g.b], g.t ?? 0);
        const axis = norm(sub(o[g.b], o[g.a]));
        let from = g.from || sub(S, G);
        from = sub(from, mul(axis, dot(from, axis)));
        if (len(from) < 1e-4) from = cross(axis, [0.3, 0.9, 0.1]);
        from = norm(from);
        t = add(G, mul(from, g.d ?? 0.07));
        gr = { G, axis, from, r: g.r ?? 0.054, who: g.who, a: g.a, b: g.b };
      }
    }
    const given = !!t;
    if (!t) t = add(S, comb(C, [0.10, -0.53, sg * 0.07]));
    const pv = a.pole || [-0.5, -0.6, 0.5];
    /* pole : dans le repère du buste (arrière, haut, dehors) ; poleW : direction absolue */
    const r = ik(S, t, L.upperArm, L.foreArm, res(a.poleW, S) || comb(C, [pv[0], pv[1], sg * pv[2]]));
    if (given && r.reach !== true && scene.final) warnings.push(`${scene.id}: ${spec.name}.arm${s} trop court de ${(r.reach * 100).toFixed(0)} cm`);
    j["E" + s] = r.mid; j["wrist" + s] = r.end;
    let hd = res(a.hand, S);
    hd = hd ? norm(hd) : norm(sub(r.end, r.mid));
    if (gr) { hd = norm(sub(gr.G, r.end)); j["grip" + s] = gr; }
    j["hd" + s] = hd;
    j["hand" + s] = add(r.end, mul(hd, L.hand));
    j["palm" + s] = add(r.end, mul(hd, 0.065));
  }

  for (const [s, sg] of [["L", 1], ["R", -1]]) {
    const g = spec["leg" + s] || {};
    const H = j["H" + s];
    const kt = res(g.knee, H);
    let r;
    if (kt) {
      /* genou imposé (appuis au sol) : la cuisse vise le genou, le tibia vise la cheville */
      const K = add(H, mul(norm(sub(kt, H)), L.thigh));
      let at = typeof g.to === "function" ? g.to(ctx, j, H, K) : g.to;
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
    const hz = (v) => norm([v[0], 0, v[2]]);
    if (g.foot === "tuck") {
      /* orteils retournés (kiza) : le pied est dressé, le talon en haut, les orteils au sol vers le genou */
      const h = hz(sub(r.mid, r.end));
      j["toe" + s] = [r.end[0] + h[0] * 0.05, 0.035, r.end[2] + h[2] * 0.05];
      j["heel" + s] = add(r.end, mul(h, -0.04));
      continue;
    }
    let fd;
    if (g.foot === "back") fd = mul(Y.f, -1);
    else if (g.foot === "flat") fd = hz(sub(r.end, r.mid));
    else if (Array.isArray(g.foot)) fd = norm(g.foot);
    else fd = yawFrame((spec.face || 0) + (g.foot || 0)).f;
    const drop = g.foot === "back" || g.foot === "flat" ? -0.045 : -0.05;
    j["toe" + s] = add(add(r.end, mul(fd, 0.17)), [0, drop, 0]);
    j["heel" + s] = add(add(r.end, mul(fd, -0.05)), [0, -0.045, 0]);
  }
  return j;
}

function partsOf(j, spec) {
  const out = [];
  const P = (name, spheres, o = {}) => out.push({ name, spheres, fig: spec.name, hatch: !!o.hatch, bias: o.bias || 0, kind: o.kind || "body", grip: o.grip || null, over: o.over || null });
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
    P("uarm" + s, [[j["S" + s], 0.058], [j["E" + s], 0.047]]);
    P("farm" + s, [[j["E" + s], 0.047], [j["wrist" + s], 0.036]]);
    const gr = j["grip" + s];
    if (gr) P("hand" + s, [[add(j["wrist" + s], mul(j["hd" + s], 0.012)), 0.04], [gr.G, gr.r]], { bias: 0.03, grip: gr });
    else if ((spec["arm" + s] || {}).fist) P("hand" + s, [[add(j["wrist" + s], mul(j["hd" + s], 0.03)), 0.042], [add(j["wrist" + s], mul(j["hd" + s], 0.055)), 0.05]], { bias: 0.03 });
    else P("hand" + s, [[add(j["wrist" + s], mul(j["hd" + s], 0.03)), 0.04], [add(j["wrist" + s], mul(j["hd" + s], 0.095)), 0.036]], { bias: 0.03 });
    if (!hk) {
      P("thigh" + s, [[j["H" + s], 0.088], [j["K" + s], 0.062]]);
      P("shin" + s, [[j["K" + s], 0.062], [j["A" + s], 0.045]]);
    }
    /* pied de tori : debout, il dépasse du bas de sa jambe de hakama ; à genoux, il garde sa vraie profondeur */
    const kneeling = ["tuck", "back", "flat"].includes((spec["leg" + s] || {}).foot);
    P("foot" + s, [[j["heel" + s], 0.04], [j["toe" + s], 0.034]], { bias: hk && kneeling ? 0.02 : -0.01, over: hk && !kneeling ? "hakama" + s : null });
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
const FAR = "#8e8e8e";

/* Les doigts d'une main qui saisit : trois traits qui font le tour du membre tenu. */
function fingers(g, cam, far) {
  const side = cross(g.axis, g.from);
  const cf = dot(g.from, cam.c), cs = dot(side, cam.c);
  if (Math.hypot(cf, cs) < 0.35) return "";
  const mid = Math.atan2(cs, cf);
  let d = "";
  for (const k of [-0.021, 0, 0.021]) {
    const rr = Math.sqrt(g.r * g.r - k * k) * 0.97;
    const pts = [];
    for (let i = -4; i <= 4; i++) {
      const a = mid + i * 0.26;
      const n = add(mul(g.from, Math.cos(a)), mul(side, Math.sin(a)));
      pts.push(proj(cam, add(add(g.G, mul(g.axis, k)), mul(n, rr))));
    }
    d += "M" + pts.map((p) => f1(p[0]) + " " + f1(p[1])).join("L");
  }
  return `<path d="${d}" fill="none" stroke="${far ? FAR : PENCIL}" stroke-width="1.1" stroke-opacity=".8"/>`;
}
const ACCENT = "#2c6a43";

function renderScene(scene, opts = {}) {
  const cam = camera(opts.az ?? scene.cam?.az ?? 25, opts.el ?? scene.cam?.el ?? 12);
  const rnd = rng(scene.seed || 7);
  scene.final = false;
  let ctx = {};
  for (let pass = 0; pass < 6; pass++) {
    scene.final = pass === 5;
    const next = {};
    for (const spec of scene.figs) next[spec.name] = solve(spec, ctx, scene);
    ctx = next;
  }

  const items = [];
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (pts) => { for (const p of pts) { bounds[0] = Math.min(bounds[0], p[0]); bounds[1] = Math.min(bounds[1], p[1]); bounds[2] = Math.max(bounds[2], p[0]); bounds[3] = Math.max(bounds[3], p[1]); } };

  let shadows = "";
  for (const spec of scene.figs) {
    const j = ctx[spec.name];
    const ps = partsOf(j, spec);
    const ground = [];
    for (const part of ps) {
      const pts = [];
      let depth = 0;
      for (const [c, r] of part.spheres) {
        pts.push(...circlePts(proj(cam, c), r * S));
        depth += dot(c, cam.c) / part.spheres.length;
        if (part.name !== "head" && part.name !== "neck") {
          const g = proj(cam, [c[0], 0, c[2]]);
          const rr = (r + 0.03) * S;
          for (let i = 0; i < 10; i++) { const a = i * 0.628; ground.push([g[0] + rr * Math.cos(a), g[1] + rr * Math.sin(a) * Math.abs(cam.c[1]) * 1.0 + 0]); }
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
      items.push({ depth: depth + part.bias, poly, part, far });
    }
    /* cheveux : calotte arrière-haute de la tête, côté visible */
    const hairDir = norm(comb(j.Hf, [-0.5, 0.87, 0]));
    const hc = add(j.Hc, mul(j.Hf.u, 0.005));
    const hp = [];
    for (const n of SPHERE) if (dot(n, hairDir) > 0.1 && dot(n, cam.c) > 0.0) hp.push(proj(cam, add(hc, mul(n, 0.108))));
    if (hp.length > 6) {
      const head = items.filter((it) => it.part.fig === spec.name && it.part.name === "head").pop();
      items.push({ depth: head.depth + 0.002, poly: hull(hp), hair: true, part: { fig: spec.name, name: "hair" } });
    }
    const sh = hull(ground);
    grow(sh);
    shadows += `<path d="${closedPath(resample(sh, 14))}" fill="#ececec"/>`;
  }

  const bias = scene.bias || {};
  for (const it of items) { const k = it.part.fig + "." + it.part.name; if (bias[k]) it.depth += bias[k]; }
  /* une main qui saisit passe toujours devant le membre qu'elle tient */
  const LIMB = { "E+wrist": "farm", "E+S": "uarm", "A+K": "shin", "H+K": "thigh", "hand+wrist": "hand" };
  for (const it of items) {
    const g = it.part.grip;
    if (!g) continue;
    const limb = LIMB[[g.a.slice(0, -1), g.b.slice(0, -1)].sort().join("+")];
    const held = limb && items.find((x) => x.part.fig === g.who && x.part.name === limb + g.a.slice(-1));
    if (held) it.depth = Math.max(it.depth, held.depth + 0.004);
  }
  for (const it of items) {
    if (!it.part.over) continue;
    const base = items.find((x) => x.part.fig === it.part.fig && x.part.name === it.part.over);
    if (base) it.depth = Math.max(it.depth, base.depth + 0.004);
  }
  items.sort((a, b) => a.depth - b.depth);

  let body = "";
  for (const it of items) {
    const base = resample(it.poly, 7);
    if (it.hair) {
      body += `<path d="${closedPath(jitter(base, rnd, 0.5))}" fill="#7d7d7d" stroke="${PENCIL}" stroke-width="1"/>`;
      continue;
    }
    body += `<path d="${closedPath(jitter(base, rnd, 0.7))}" fill="#fff" stroke="${it.far ? FAR : PENCIL}" stroke-width="${it.far ? 1.5 : 1.9}" stroke-opacity=".9"/>`;
    if (it.part.hatch) body += `<path d="${hatchLines(it.poly, rnd, 5.5, scene.flip ? Math.PI - 0.9 : 0.9)}" fill="none" stroke="#7a7a7a" stroke-width="1" stroke-opacity=".75"/>`;
    if (!it.far) body += `<path d="${closedPath(jitter(resample(it.poly, 11), rnd, 1.1))}" fill="none" stroke="${PENCIL}" stroke-width="1" stroke-opacity=".4"/>`;
    if (it.part.grip) body += fingers(it.part.grip, cam, it.far);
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

  const pad = 16;
  let [x0, y0, x1, y1] = bounds;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const ratio = opts.ratio || 1;
  let w = x1 - x0, hgt = y1 - y0;
  if (w / hgt < ratio) { const nw = hgt * ratio; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / ratio; y0 -= (nh - hgt) / 2; hgt = nh; }
  /* scene.flip : le dessin est retourné comme dans un miroir, ce qui montre l'autre côté du corps */
  let drawing = `${shadows}<g stroke-linejoin="round" stroke-linecap="round">${body}</g>${arrows}`;
  if (scene.flip) { drawing = `<g transform="scale(-1 1)">${drawing}</g>`; x0 = -(x0 + w); }
  const vb = [x0, y0, w, hgt].map((v) => Math.round(v)).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img"><rect x="${Math.round(x0)}" y="${Math.round(y0)}" width="${Math.round(w)}" height="${Math.round(hgt)}" fill="#fff"/>${drawing}</svg>`;
  return { svg, ctx };
}

module.exports = { renderScene, yawFrame, add, sub, mul, norm, mix, len, dot, cross, warnings, L };
