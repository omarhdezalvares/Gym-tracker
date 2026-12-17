/* Service worker de Gymbros: deja abrir la app sin señal.
   - La app (index.html) se pide primero a la red y, si no hay, se usa la última copia.
   - Íconos, logo y fuentes se guardan la primera vez y luego salen de la copia.
   - Los datos (api.github.com) NO pasan por aquí: los maneja la app con su propia copia. */
const CACHE = "gymbros-v1";
const SHELL = ["./", "./index.html", "./manifest.json", "./logo.svg", "./icon-180.png?v=3", "./icon-192.png?v=3", "./icon-512.png?v=3"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!sameOrigin && !isFont) return;               // GitHub API y demás: directo a la red
  if (sameOrigin && url.searchParams.has("check")) return; // revisión de versión nueva: siempre a la red
  if (sameOrigin && /\/logs\/|data\.json/.test(url.pathname)) return; // archivos de datos: los maneja la app

  const isPage = req.mode === "navigate" || /\.html$|\/$/.test(url.pathname);
  if (isPage) {
    // red primero, para que las versiones nuevas lleguen; sin red, la última copia
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); }
      return res;
    }).catch(() => caches.match("./index.html").then(r => r || caches.match("./"))));
    return;
  }
  // íconos, manifest y fuentes: copia primero, red si no está
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
