const CACHE = "14dna-mobile-v4.14";
const CORE = ["./", "./index.html", "./advanced.html", "./editor.html", "./library.html", "./review.html", "./admin.html", "./manifest.webmanifest", "./offline.html"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  const isNavigation = event.request.mode === "navigate";
  if (isNavigation) {
    event.respondWith(fetch(event.request).then(response => {
      if (response.ok && requestUrl.origin === self.location.origin) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
      return response;
    }).catch(() => caches.match(event.request).then(cached => cached || caches.match("./offline.html"))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && requestUrl.origin === self.location.origin) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
    return response;
  }).catch(() => caches.match("./offline.html"))));
});

self.addEventListener("message", event => {if (event.data?.type === "SKIP_WAITING") self.skipWaiting();});
