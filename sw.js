const CACHE_NAME = "expense-pro-v3";
const APP_FILE = "./index.html";

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.add(APP_FILE)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("expense-pro-") && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(c => c.put(req, copy)));
        }
        return res;
      })
      .catch(async () => (await caches.match(req)) || Response.error())
  );
});
