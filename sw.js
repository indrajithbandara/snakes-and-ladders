/* Standalone demo only. Scope is ./, more specific than the site root
   worker on the same host, and cache names use their own prefix so the
   two workers never delete each other's caches. */
const VERSION = "snakes-standalone-v2";
const FILES = ["./","index.html","game.css","core.js","links.js","personality.js","game.js","modes.js","pwa.js","manifest.webmanifest","icon.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k.startsWith("snakes-standalone-") && k !== VERSION).map(k => caches.delete(k)))
).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(hit => {
    const network = fetch(e.request).then(r => {
      if (r.ok) { const copy=r.clone(); caches.open(VERSION).then(c=>c.put(e.request,copy)); }
      return r;
    }).catch(() => hit);
    return hit || network;
  }));
});
