const CACHE_NAME = "danairs-cozy-living-shell-v66";
const APP_SHELL = [
  "./",
  "./index.html",
  "./policies.html",
  "./contact.html",
  "./message.html",
  "./e-gift-cards.html",
  "./styles.css?v=66",
  "./app.js",
  "./Join%20our%20little%20coastal%20community._20261231_002837_0000.pdf",
  "./Join%20our%20little%20coastal%20community._20261231_084548_0000.png?v=58",
  "./supabase-client.js",
  "./digital-products.html",
  "./digital-products.js?v=64",
  "./digital-catalog.html",
  "./digital-catalog.js?v=64",
  "./product-detail.html",
  "./cart.html",
  "./product-detail.js?v=66",
  "./manifest.webmanifest",
  "./Untitled%20design.png",
  "./assets/store-scenes.jpg",
  "./assets/dc6a8cd2-5342-448c-96bf-612e6b07a5d1.png",
  "./assets/89d39efe-9cc5-4434-90cf-e8e6177f1043.png",
  "./assets/cozy-living-home-hero-1.jpg",
  "./Your%20paragraph%20text_20261229_220548_0000.png",
  "./Your%20paragraph%20text_20261229_220549_0001.png",
  "./Your%20paragraph%20text_20261229_220549_0002.png",
  "./Your%20paragraph%20text_20261229_220550_0003.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("danairs-cozy-living-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(() => {
        if (event.request.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      });
    })
  );
});
