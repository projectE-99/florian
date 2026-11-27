// Offline-Speicher für den Florian Prüfungstrainer.
// Die Versionsnummer kommt aus APP_VERSION in index.html.
const CACHE = "florian-v3";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-512.png"];

// Beim Installieren immer frisch vom Server laden, nie aus dem Browser-Zwischenspeicher.
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Erst aus dem Speicher antworten (funktioniert offline), im Hintergrund aktualisieren.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === "navigate" ? "./index.html" : req;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(key);
    const update = fetch(req.url, { cache: "no-cache" }).then(res => {
      if (res.ok) cache.put(key, res.clone());
      return res;
    }).catch(() => cached);
    return cached || update;
  }));
});
