var CACHE = "florichdev-v16-e6b56e8b7cd6";
var ASSETS = [
  "./index.html",
  "./assets/style.css",
  "./assets/icons.js",
  "./assets/app.js",
  "./assets/vendor/react.production.min.js",
  "./assets/vendor/react-dom.production.min.js",
  "./assets/images/logo-icon.svg",
  "./favicon.svg",
  "./apple-touch-icon.svg",
  "./manifest.json",
  "./assets/fonts/manrope-cyrillic-wght-normal.woff2",
  "./assets/fonts/manrope-latin-wght-normal.woff2",
  "./assets/fonts/unbounded-latin-wght-normal.woff2",
  "./assets/images/icon-192.png",
  "./assets/images/icon-512.png",
  "./assets/images/touch-ai.png"
];

const root = new URL("./", self.location.href);
const files = new Set(ASSETS.map(path => new URL(path, root).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(ASSETS))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(key => /^florichdev-v\d+(-[a-f0-9]{12})?$/.test(key) && key !== CACHE)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== root.origin) return;
  url.search = "";
  if (url.href === root.href) url.pathname += "index.html";
  if (!files.has(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let response;
    try {
      response = await fetch(request, { cache: "no-cache" });
    } catch (error) {
      const saved = await cache.match(url.href);
      if (saved) return saved;
      throw error;
    }
    if (response.ok && !response.redirected && response.status === 200) {
      await cache.put(url.href, response.clone()).catch(() => {});
    }
    return response;
  })());
});
