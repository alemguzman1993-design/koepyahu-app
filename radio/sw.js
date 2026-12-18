// Guarda la app (pantalla, logo y fondos) para que abra rápido. El audio en vivo nunca se guarda.
const CACHE = "koepyahu-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "logo.png", "icon-192.png",
               "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE)
    .map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;  // el stream va directo
  if (url.pathname.endsWith("radio.json")) return;                          // el link siempre fresco
  if (e.request.mode === "navigate" || url.pathname.endsWith(".html")) {
    // la página: primero Internet (para recibir mejoras), si no hay, la guardada
    e.respondWith(fetch(e.request).then((r) => {
      const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html"))));
    return;
  }
  // imágenes: primero la guardada
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((resp) => {
    if (resp.ok) { const copy = resp.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return resp;
  })));
});
