"use strict";

/* Réseau d'abord, cache en secours : l'appli se met à jour dès qu'il y a du réseau
   et continue de fonctionner au dojo sans connexion. */

const CACHE = "aikido-keiko-v9";
const FILES = ["./", "index.html", "style.css", "app.js", "points.js", "images.js", "manifest.webmanifest", "icon.svg", "icon-180.png", "icon-512.png"];
const DRAWINGS = ["img/att-katate-hanmi.svg", "img/att-katate-suwari.svg", "img/att-katate.svg", "img/att-morote.svg", "img/att-ryote-hanmi.svg", "img/att-ryote-zagi.svg", "img/att-ryote.svg", "img/att-shomen-suwari.svg", "img/att-shomen.svg", "img/att-tsuki.svg", "img/att-yokomen.svg", "img/ikkyo-osae.svg", "img/ikkyo-suwari.svg", "img/ikkyo.svg", "img/irimi.svg", "img/kaiten-hanmi.svg", "img/kaiten.svg", "img/kokyuho.svg", "img/kokyunage.svg", "img/kote-osae.svg", "img/kote-suwari.svg", "img/kote.svg", "img/nikyo-osae.svg", "img/nikyo-suwari.svg", "img/nikyo.svg", "img/pas-direct.svg", "img/pas-ikkyo.svg", "img/pas-irimi-tenkan.svg", "img/pas-irimi.svg", "img/pas-ryote-ikkyo.svg", "img/pas-shiho.svg", "img/pas-tenchi.svg", "img/pas-tenshin.svg", "img/sankyo-osae.svg", "img/sankyo-suwari.svg", "img/sankyo.svg", "img/shiho-hanmi.svg", "img/shiho.svg", "img/tenchi.svg", "img/udekime.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.concat(DRAWINGS))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
  );
});
