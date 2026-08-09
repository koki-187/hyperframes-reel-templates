const CACHE = "14dna-mobile-v4.13";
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
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok && event.request.url.startsWith(self.location.origin)) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match("./offline.html"))));
});

self.addEventListener("message", event => {if (event.data?.type === "SKIP_WAITING") self.skipWaiting();});
