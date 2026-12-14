// Guarda o app no celular para funcionar sem internet.
// Com internet: busca sempre a versão nova do app e do acervo.
// Sem internet: usa a cópia guardada.
const V = "sorteio-v6";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "acervo.csv"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});

function networkFirst(req, key) {
  return fetch(req, {cache: "no-cache"}).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key, {ignoreSearch: true}));
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || req.url.endsWith("sw.js")) return;
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "index.html")); return; }
  if (req.url.includes("acervo.csv")) { e.respondWith(networkFirst(req, "acervo.csv")); return; }
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(r => r || fetch(req)));
});
