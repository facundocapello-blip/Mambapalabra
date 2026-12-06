// Mambapalabra — Service Worker (Cabina de Estudio PWA)
// Network-first para HTML/CSS/JS (sin quedar trabado en caché vieja);
// Cache-first para assets estáticos y audios ya reproducidos.
const SHELL_CACHE = "mambapalabra-shell-v1";
const MEDIA_CACHE = "mambapalabra-media-v1";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=6",
  "./game-modes.js",
  "./audio-map.json",
  "./manifest.webmanifest",
  "./static/faca-sprite.webp",
  "./static/logo-mambapalabra.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([SHELL_CACHE, MEDIA_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Nunca interceptar llamadas a Supabase Online ni orígenes externos
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  const isMedia = /\/(fish-bank|fish-audio|new-audio|static)\//.test(path)
    || /\.(mp3|webp|png|svg|woff2?)$/i.test(path);

  if (isMedia) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // Network-first para navegaciones, HTML, CSS, JS y manifest
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      })
  );
});
