// Bump this version whenever an application asset changes.
const prefix = "prescriptions:" + self.registration.scope + ":";
const cacheName = prefix + "v1";
const assets = [
  "index.html", "styles.css", "app.js", "model.js", "medications.svg",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
  "icons/maskable-512.png", "icons/apple-touch-icon.png"
].map(path => new URL(path, self.registration.scope).href);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map(url => new Request(url, { cache: "reload" })));
  })());
});

// Let existing tabs finish with their version before activating the replacement.
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  const asset = url.href === self.registration.scope ? assets[0] : url.href;
  if (!assets.includes(asset)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(asset)) || fetch(request);
  })());
});
