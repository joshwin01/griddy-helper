const CACHE = "griddy-helper-v18";
const SHELL = ["./","./index.html","./assets/index-D1tuy6m2.js","./assets/index-uOn0ONhd.css","./assets/sim.worker-R3aMJFNE.js","./icon-192.png","./icon-512.png","./manifest.webmanifest","./tesseract/eng.traineddata.gz","./tesseract/tesseract-core-lstm.wasm","./tesseract/tesseract-core-lstm.wasm.js","./tesseract/tesseract-core-relaxedsimd-lstm.wasm","./tesseract/tesseract-core-relaxedsimd-lstm.wasm.js","./tesseract/tesseract-core-simd-lstm.wasm","./tesseract/tesseract-core-simd-lstm.wasm.js","./tesseract/worker.min.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.endsWith("/players.json") || url.pathname.endsWith("/draft-sync") || url.pathname.endsWith("/pool-sync")) return;
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          return (await caches.match("./index.html")) || (await caches.match("./")) || Response.error();
        }
        return Response.error();
      }),
  );
});
