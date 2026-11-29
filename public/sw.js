/* Citizen Bank service worker — caches the app shell only. Banking data
   (/api/*) is never cached, so balances are always fresh and nothing sensitive
   is stored on the device. */
const CACHE = "cb-shell-v7-recipient-discovery";
const SHELL = ["/mobile/app.css", "/mobile/app.js", "/mobile/account-sharing.js", "/mobile/recipient-picker.js", "/vendor/anime.min.js", "/brand/logo.png", "/brand/coin.png", "/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("cb-shell-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  if (SHELL.includes(url.pathname)) {
    // Stale-while-revalidate for static shell assets.
    e.respondWith(caches.open(CACHE).then(async (c) => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
