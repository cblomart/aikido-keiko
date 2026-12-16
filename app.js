"use strict";

/* Programme 3e kyû — fiche d'examen du Shizen Dojo Nivelles
   https://www.shizendojo.be/aikido/passages-de-grade/ */

const ATTACKS = {
  katate: { name: "Katate-dori", kanji: "片手取り", kana: "かたてどり", gloss: "saisie d'un poignet" },
  ryote: { name: "Ryôte-dori", kanji: "両手取り", kana: "りょうてどり", gloss: "saisie des deux poignets" },
  morote: { name: "Morote-dori", kanji: "諸手取り", kana: "もろてどり", gloss: "saisie d'un poignet à deux mains" },
  shomen: { name: "Shômen uchi", kanji: "正面打ち", kana: "しょうめんうち", gloss: "frappe verticale à la tête" },
  yokomen: { name: "Yokomen uchi", kanji: "横面打ち", kana: "よこめんうち", gloss: "frappe latérale à la tête" },
  tsuki: { name: "Chûdan tsuki", kanji: "中段突き", kana: "ちゅうだんつき", gloss: "coup de poing au ventre" }
};

const TECHS = {
  ikkyo: { name: "Ikkyô", kanji: "一教", kana: "いっきょう" },
  nikyo: { name: "Nikyô", kanji: "二教", kana: "にきょう" },
  sankyo: { name: "Sankyô", kanji: "三教", kana: "さんきょう" },
  kote: { name: "Kote-gaeshi", kanji: "小手返し", kana: "こてがえし" },
  shiho: { name: "Shihô-nage", kanji: "四方投げ", kana: "しほうなげ" },
  tenchi: { name: "Tenchi-nage", kanji: "天地投げ", kana: "てんちなげ" },
  irimi: { name: "Irimi-nage", kanji: "入身投げ", kana: "いりみなげ" },
  irimiOU: { name: "Irimi-nage", kanji: "入身投げ", kana: "いりみなげ", note: "omote et ura", noteKana: "おもて、うら" },
  kaitenUS: { name: "Kaiten-nage", kanji: "回転投げ", kana: "かいてんなげ", note: "uchi et soto", noteKana: "うち、そと" },
  kaitenSoto: { name: "Soto kaiten-nage", kanji: "外回転投げ", kana: "そとかいてんなげ" },
  kokyuNage: { name: "Kokyû-nage", kanji: "呼吸投げ", kana: "こきゅうなげ", note: "kokyû-hô" },
  udeKime: { name: "Ude kime-nage", kanji: "腕極め投げ", kana: "うできめなげ" },
  kokyuHo: { name: "Kokyû-hô", kanji: "呼吸法", kana: "こきゅうほう" }
};

for (const key of Object.keys(ATTACKS)) ATTACKS[key].key = key;
for (const key of Object.keys(TECHS)) TECHS[key].key = key;

/* Dans l'ordre de l'examen. Les mouvements sont mélangés à l'intérieur de chaque position. */
const SECTIONS = [
  {
    id: "suwari", name: "Suwari waza", short: "Suwari", kanji: "座り技", kana: "すわりわざ",
    gloss: "tori et uke à genoux",
    groups: [
      ["katate", ["ikkyo", "nikyo"]],
      ["shomen", ["nikyo", "sankyo", "kote"]]
    ]
  },
  {
    id: "hanmi", name: "Hanmi handachi waza", short: "Hanmi h.", kanji: "半身半立ち技", kana: "はんみはんだちわざ",
    gloss: "tori à genoux, uke debout",
    groups: [
      ["katate", ["shiho", "kaitenUS"]],
      ["ryote", ["shiho"]]
    ]
  },
  {
    id: "tachi", name: "Tachi waza", short: "Tachi", kanji: "立ち技", kana: "たちわざ",
    gloss: "debout",
    groups: [
      ["ryote", ["ikkyo", "nikyo", "shiho", "tenchi"]],
      ["katate", ["sankyo", "kote", "kaitenSoto", "kokyuNage"]],
      ["morote", ["ikkyo", "kote", "udeKime", "shiho"]],
      ["shomen", ["nikyo", "sankyo", "irimiOU"]],
      ["yokomen", ["sankyo", "irimi", "tenchi", "kote"]],
      ["tsuki", ["kote"]]
    ]
  },
  {
    id: "zagi", name: "Zagi", short: "Kokyû-hô", kanji: "座技", kana: "ざぎ",
    gloss: "à genoux, pour finir",
    groups: [
      ["ryote", ["kokyuHo"]]
    ]
  }
];

/* Les ceintures. Une ceinture sans programme apparaît dans le choix, grisée.
   Pour en ajouter une : lui donner ses sections, sur le modèle de SECTIONS. */
const BELTS = [
  { id: "orange", name: "Ceinture orange", short: "Orange", kyu: 4, color: "#d2761f", deep: "#a85a12", sections: null },
  { id: "verte", name: "Ceinture verte", short: "Verte", kyu: 3, color: "#2c6a43", deep: "#1f4f31", sections: SECTIONS },
  { id: "bleue", name: "Ceinture bleue", short: "Bleue", kyu: 2, color: "#2a5c9a", deep: "#1e4575", sections: null }
];

const $ = (id) => document.getElementById(id);

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem("aikido3k." + key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem("aikido3k." + key, String(value)); } catch (e) { /* stockage indisponible */ }
  }
};

const state = {
  draw: [],
  index: 0,
  voice: store.get("voice", "0") === "1",
  belt: store.get("belt", "verte"),
  auto: Number(store.get("auto", "0")) || 0,
  pics: store.get("pics2", "1") === "1",
  tips: store.get("tips", "0") === "1",
  paused: false,
  deadline: 0,
  remaining: 0,
  ticker: null,
  wakeLock: null
};

/* ---------- Tirage ---------- */

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function movesOf(section) {
  const moves = [];
  for (const [attack, techs] of section.groups) {
    for (const tech of techs) moves.push({ section, attack: ATTACKS[attack], tech: TECHS[tech] });
  }
  return moves;
}

function currentBelt() {
  return BELTS.find((b) => b.id === state.belt && b.sections) || BELTS.find((b) => b.sections);
}

function newDraw() {
  let draw = [];
  for (const section of currentBelt().sections) draw = draw.concat(shuffle(movesOf(section)));
  return draw;
}


/* ---------- Voix ---------- */

const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
let jaVoice = null;
let frVoice = null;

function pickVoices() {
  if (!synth) return;
  const voices = synth.getVoices();
  jaVoice = voices.find((v) => /^ja/i.test(v.lang)) || null;
  frVoice = voices.find((v) => /^fr/i.test(v.lang)) || null;
  const hint = $("voice-hint");
  if (hint && voices.length) {
    hint.textContent = jaVoice
      ? "Le mouvement est dit à voix haute, en japonais."
      : "Le mouvement est dit à voix haute (pas de voix japonaise sur cet appareil).";
  }
}

if (synth) {
  pickVoices();
  if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", pickVoices);
} else {
  $("opt-voice").disabled = true;
  $("voice-hint").textContent = "Indisponible dans ce navigateur.";
  state.voice = false;
}

function plain(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/-/g, " ");
}

function speak(move, withSection) {
  if (!synth || !state.voice) return;
  synth.cancel();
  let text;
  const u = new SpeechSynthesisUtterance();
  if (jaVoice) {
    text = (withSection ? move.section.kana + "。" : "") + move.attack.kana + "、" + move.tech.kana;
    if (move.tech.noteKana) text += "。" + move.tech.noteKana;
    u.voice = jaVoice;
    u.lang = jaVoice.lang;
    u.rate = 0.85;
  } else {
    text = (withSection ? plain(move.section.name) + ". " : "") + plain(move.attack.name) + ", " + plain(move.tech.name);
    if (move.tech.noteKana) text += ", " + plain(move.tech.note);
    if (frVoice) u.voice = frVoice;
    u.lang = frVoice ? frVoice.lang : "fr-FR";
    u.rate = 0.9;
  }
  u.text = text;
  synth.speak(u);
}

/* ---------- Écran allumé pendant le tirage ---------- */

async function keepAwake(on) {
  try {
    if (on && "wakeLock" in navigator && !state.wakeLock) {
      state.wakeLock = await navigator.wakeLock.request("screen");
      state.wakeLock.addEventListener("release", () => { state.wakeLock = null; });
    } else if (!on && state.wakeLock) {
      await state.wakeLock.release();
      state.wakeLock = null;
    }
  } catch (e) { /* refusé ou non pris en charge */ }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !$("run").hidden) keepAwake(true);
});

/* ---------- Minuterie ---------- */

function stopTimer() {
  if (state.ticker) clearInterval(state.ticker);
  state.ticker = null;
}

function tick() {
  const left = Math.max(0, state.deadline - Date.now());
  const total = state.auto * 1000;
  $("timer-fill").style.width = (100 * (1 - left / total)).toFixed(1) + "%";
  if (left <= 0) go(1, true);
}

function startTimer(ms) {
  stopTimer();
  $("timer").hidden = !state.auto;
  if (!state.auto) return;
  state.paused = false;
  $("pause").textContent = "Pause";
  state.deadline = Date.now() + (ms || state.auto * 1000);
  tick();
  state.ticker = setInterval(tick, 200);
}

function togglePause() {
  if (!state.auto) return;
  if (state.paused) {
    startTimer(state.remaining);
  } else {
    state.remaining = Math.max(1000, state.deadline - Date.now());
    stopTimer();
    state.paused = true;
    $("pause").textContent = "Reprendre";
  }
}

/* ---------- Affichage ---------- */

function show(screen) {
  for (const id of ["home", "run", "done"]) $(id).hidden = id !== screen;
  $("quit").hidden = screen !== "run";
  window.scrollTo(0, 0);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function kyuLabel(node, belt) {
  node.textContent = "";
  node.append(String(belt.kyu), el("sup", "", "e"), " kyû");
}

function renderBelts() {
  const belt = currentBelt();
  state.belt = belt.id;
  $("belt-name").textContent = belt.name;
  kyuLabel($("belt-kyu"), belt);
  document.title = belt.name + " — tirage d'aïkido";
  document.documentElement.style.setProperty("--belt", belt.color);
  document.documentElement.style.setProperty("--belt-deep", belt.deep);

  const box = $("belt-choices");
  box.textContent = "";
  for (const b of BELTS) {
    const label = el("label", "belt-chip" + (b.sections ? "" : " soon"));
    const input = el("input");
    input.type = "radio";
    input.name = "belt";
    input.value = b.id;
    input.checked = b.id === belt.id;
    input.disabled = !b.sections;
    const dot = el("span", "dot");
    dot.style.background = b.color;
    const text = el("span", "text");
    const kyu = el("small");
    if (b.sections) kyuLabel(kyu, b); else kyu.textContent = "à venir";
    text.append(el("strong", "", b.short), kyu);
    label.append(input, dot, text);
    box.append(label);
  }
}

function renderHome() {
  const list = $("order-summary");
  list.textContent = "";
  currentBelt().sections.forEach((s, i) => {
    const n = movesOf(s).length;
    const li = el("li");
    li.append(el("span", "n", String(i + 1)));
    const what = el("span", "what");
    what.append(el("strong", "", s.id === "zagi" ? "Kokyû-hô" : s.name), el("small", "", s.gloss));
    li.append(what, el("span", "qty", n + (n > 1 ? " mouvements" : " mouvement")));
    list.append(li);
  });

  const prog = $("programme-list");
  prog.textContent = "";
  for (const s of currentBelt().sections) {
    const h = el("h3", "", s.name);
    const k = el("span", "", s.kanji);
    k.lang = "ja";
    h.append(k);
    const dl = el("dl");
    for (const [attack, techs] of s.groups) {
      dl.append(
        el("dt", "", ATTACKS[attack].name),
        el("dd", "", techs.map((t) => TECHS[t].name + (TECHS[t].note ? " (" + TECHS[t].note + ")" : "")).join(" · "))
      );
    }
    prog.append(h, dl);
  }

  $("opt-voice").checked = state.voice;
  $("opt-auto").value = String(state.auto);
}

function renderSteps() {
  const steps = $("steps");
  steps.textContent = "";
  for (const s of currentBelt().sections) {
    const li = el("li");
    li.dataset.section = s.id;
    li.style.flex = s.id === "tachi" ? "1.7 1 0" : "1 1 0";
    const bar = el("span", "bar");
    bar.append(el("span"));
    li.append(bar, document.createTextNode(s.short));
    steps.append(li);
  }
}

function renderDrawList() {
  const list = $("draw-list");
  list.textContent = "";
  let last = null;
  state.draw.forEach((m, i) => {
    if (m.section !== last) {
      list.append(el("li", "head", m.section.id === "zagi" ? "Kokyû-hô" : m.section.name));
      last = m.section;
    }
    const li = el("li", "", m.attack.name + " — " + m.tech.name + (m.tech.note ? " (" + m.tech.note + ")" : ""));
    li.dataset.index = String(i);
    list.append(li);
  });
}

function walkOf(move) {
  return (typeof WALK !== "undefined" && WALK[move.section.id + "." + move.attack.key + "." + move.tech.key]) || null;
}

function slotsOf(move) {
  const tech = PICS.same[move.tech.key] || move.tech.key;
  const sec = move.section.id;
  const pic = (role, id) => ({ role, id, src: id ? "img/" + id + ".svg" : null, alt: id ? DRAWINGS[id] : "" });
  const slots = [pic("Attaque", (PICS.attack[sec] || {})[move.attack.key])];
  /* les pieds : schéma des pas vu du dessus, quand le déplacement en a un */
  const walk = walkOf(move);
  if (walk && walk.pic) slots.push({ role: "Pieds", id: walk.pic, src: "img/" + walk.pic + ".svg", alt: STEPS[walk.pic] + ". Ici : " + walk.text.charAt(0).toLowerCase() + walk.text.slice(1) });
  slots.push(pic("Prise", (PICS.prise[sec] || {})[tech]));
  if (PICS.finale[tech]) slots.push(pic("Finale", PICS.finale[tech]));
  return slots;
}

function figure(slot, index) {
  const fig = el("figure");
  const cap = el("figcaption", "", slot.role);
  if (!slot.src) {
    fig.className = "empty";
    fig.append(el("div", "ph", "Pas encore de dessin"), cap);
    return fig;
  }
  const button = el("button");
  button.type = "button";
  button.setAttribute("aria-label", slot.role + " : agrandir le dessin");
  const img = el("img");
  img.src = slot.src;
  img.alt = slot.alt;
  img.width = 400;
  img.height = 400;
  img.decoding = "async";
  button.append(img);
  button.addEventListener("click", () => openViewer(index));
  fig.append(button, cap);
  return fig;
}

const viewerState = { slots: [], index: 0 };

function showInViewer() {
  const slot = viewerState.slots[viewerState.index];
  const img = $("viewer-img");
  img.src = slot.src;
  img.alt = slot.alt;
  $("viewer-role").textContent = slot.role;
  $("viewer-alt").textContent = slot.alt;
  const many = viewerState.slots.length > 1;
  $("viewer-prev").hidden = !many;
  $("viewer-next").hidden = !many;
}

function openViewer(index) {
  const all = slotsOf(state.draw[state.index]);
  viewerState.slots = all.filter((s) => s.src);
  viewerState.index = Math.max(0, viewerState.slots.findIndex((s) => s.id === all[index].id));
  showInViewer();
  const viewer = $("viewer");
  if (typeof viewer.showModal === "function") viewer.showModal(); else viewer.setAttribute("open", "");
}

function stepViewer(step) {
  const n = viewerState.slots.length;
  viewerState.index = (viewerState.index + step + n) % n;
  showInViewer();
}

function closeViewer() {
  const viewer = $("viewer");
  if (typeof viewer.close === "function") viewer.close(); else viewer.removeAttribute("open");
}

function renderPics(move) {
  const slots = slotsOf(move);
  const button = $("pics-toggle");
  const strip = $("pics-strip");
  button.textContent = state.pics ? "Masquer les dessins" : "Afficher les dessins";
  button.setAttribute("aria-expanded", state.pics ? "true" : "false");
  strip.hidden = !state.pics;
  $("pics-legend").hidden = !state.pics;
  strip.textContent = "";
  if (!state.pics) return;
  strip.dataset.count = String(slots.length);
  slots.forEach((slot, i) => strip.append(figure(slot, i)));
}

function tipGroup(title, lines) {
  const box = el("div", "tip-group");
  box.append(el("h3", "", title));
  const ul = el("ul");
  for (const line of lines) ul.append(el("li", "", line));
  box.append(ul);
  return box;
}

function renderTips(move) {
  const button = $("tips-toggle");
  const panel = $("tips");
  button.textContent = state.tips ? "Masquer les points d'attention" : "Points d'attention";
  button.setAttribute("aria-expanded", state.tips ? "true" : "false");
  panel.hidden = !state.tips;
  panel.textContent = "";
  if (!state.tips) return;
  const tech = (POINTS.tech[move.tech.key] || []).concat(POINTS.extra[move.tech.key] || []);
  const walk = walkOf(move);
  if (walk) panel.append(tipGroup("Déplacement (les pieds)", [walk.text]));
  panel.append(
    tipGroup(move.tech.name, tech),
    tipGroup(move.attack.name, POINTS.attack[move.attack.key] || []),
    tipGroup(move.section.name, POINTS.section[move.section.id] || [])
  );
}

function renderCriteria() {
  const list = $("criteria-list");
  list.textContent = "";
  for (const [term, text] of POINTS.general) list.append(el("dt", "", term), el("dd", "", text));
}

function renderMove(announce) {
  const m = state.draw[state.index];
  const prev = state.draw[state.index - 1];

  $("pos").textContent = String(state.index + 1);
  $("total").textContent = String(state.draw.length);
  $("section-name").textContent = m.section.name;
  $("attack").textContent = m.attack.name;
  $("tech").textContent = m.tech.name;
  $("note").textContent = m.tech.note || "";
  $("gloss").textContent = m.section.gloss + " · " + m.attack.gloss;
  $("kanji").textContent = m.attack.kanji + "　" + m.tech.kanji;

  const card = $("card");
  card.classList.remove("swap");
  void card.offsetWidth;
  card.classList.add("swap");

  for (const li of $("steps").children) {
    const moves = state.draw.filter((x) => x.section.id === li.dataset.section);
    const done = moves.filter((x) => state.draw.indexOf(x) <= state.index).length;
    li.querySelector(".bar span").style.width = (100 * done / moves.length) + "%";
    li.classList.toggle("current", li.dataset.section === m.section.id);
  }

  for (const li of $("draw-list").children) {
    if (li.dataset.index === undefined) continue;
    const i = Number(li.dataset.index);
    li.classList.toggle("past", i < state.index);
    li.classList.toggle("now", i === state.index);
  }

  $("prev").disabled = state.index === 0;
  $("next").textContent = state.index === state.draw.length - 1 ? "Terminer" : "Suivant";
  $("repeat").hidden = !state.voice;

  renderTips(m);
  renderPics(m);

  if (announce) speak(m, !prev || prev.section !== m.section);
  startTimer();
}

/* ---------- Déroulement ---------- */

function start() {
  state.draw = newDraw();
  state.index = 0;
  renderSteps();
  renderDrawList();
  $("draw-list").parentElement.open = false;
  show("run");
  keepAwake(true);
  renderMove(true);
}

function finish() {
  stopTimer();
  if (synth) synth.cancel();
  keepAwake(false);
  $("done-text").textContent = state.draw.length + " mouvements passés en revue. Un autre tirage donnera un autre ordre.";
  show("done");
}

function quit() {
  stopTimer();
  if (synth) synth.cancel();
  keepAwake(false);
  show("home");
}

function go(step) {
  const target = state.index + step;
  if (target < 0) return;
  if (target >= state.draw.length) { finish(); return; }
  state.index = target;
  renderMove(true);
}

/* ---------- Événements ---------- */

$("start").addEventListener("click", start);
$("again").addEventListener("click", start);
$("back-home").addEventListener("click", () => show("home"));
$("quit").addEventListener("click", quit);
$("next").addEventListener("click", () => go(1));
$("prev").addEventListener("click", () => go(-1));
$("pause").addEventListener("click", togglePause);
$("repeat").addEventListener("click", () => {
  const m = state.draw[state.index];
  speak(m, true);
});

$("draw-list").addEventListener("click", (event) => {
  const li = event.target.closest("li[data-index]");
  if (!li) return;
  state.index = Number(li.dataset.index);
  renderMove(true);
});

$("tips-toggle").addEventListener("click", () => {
  state.tips = !state.tips;
  store.set("tips", state.tips ? "1" : "0");
  renderTips(state.draw[state.index]);
});

$("viewer").addEventListener("click", (event) => {
  if (event.target.id === "viewer-prev") stepViewer(-1);
  else if (event.target.id === "viewer-next" || event.target.id === "viewer-img") stepViewer(1);
  else closeViewer();
});

$("pics-toggle").addEventListener("click", () => {
  state.pics = !state.pics;
  store.set("pics2", state.pics ? "1" : "0");
  renderPics(state.draw[state.index]);
});

$("belt-choices").addEventListener("change", (event) => {
  if (event.target.name !== "belt") return;
  state.belt = event.target.value;
  store.set("belt", state.belt);
  renderBelts();
  renderHome();
});

$("opt-voice").addEventListener("change", (event) => {
  state.voice = event.target.checked;
  store.set("voice", state.voice ? "1" : "0");
  if (state.voice && synth) {
    const u = new SpeechSynthesisUtterance(jaVoice ? "はじめ" : "Hajime");
    if (jaVoice) { u.voice = jaVoice; u.lang = jaVoice.lang; }
    else { u.lang = "fr-FR"; }
    synth.cancel();
    synth.speak(u);
  }
});

$("opt-auto").addEventListener("change", (event) => {
  state.auto = Number(event.target.value) || 0;
  store.set("auto", state.auto);
});

document.addEventListener("keydown", (event) => {
  if ($("run").hidden) return;
  const tag = event.target.tagName;
  if (tag === "BUTTON" || tag === "SELECT" || tag === "INPUT" || tag === "SUMMARY") return;
  if (event.key === "ArrowRight" || event.key === " " || event.key === "Enter") { event.preventDefault(); go(1); }
  else if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
  else if (event.key === "p" || event.key === "P") togglePause();
});

renderBelts();
renderHome();
renderCriteria();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => { /* hors ligne indisponible */ });
}
