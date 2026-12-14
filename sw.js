// Guarda o app no celular para funcionar sem internet.
const V = "sorteio-v5";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "acervo.csv"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // acervo.csv: tenta a versão nova da internet primeiro; sem rede, usa a guardada
  if (e.request.url.includes("acervo.csv")) {
    e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open(V).then(c => c.put("acervo.csv", copy)); return res; })
      .catch(() => caches.match("acervo.csv")));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(V).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match("index.html"))));
});
