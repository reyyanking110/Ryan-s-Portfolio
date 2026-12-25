/**
 * Reyyan Graphix Designz — service worker.
 *
 * Runtime caching (no precache list, so hashed build assets never go
 * stale):
 *   - Navigations: network-first, falling back to the cached page
 *     when offline.
 *   - Images: stale-while-revalidate (instant from cache, refreshed
 *     in the background).
 *   - Scripts/styles/fonts/workers: cache-first (their URLs are
 *     content-hashed by Vite), filled on first use.
 *
 * Bump CACHE_NAME whenever the caching strategy itself changes.
 * The file is served with `Cache-Control: no-cache` (see vercel.json)
 * so browsers always re-check for a new worker.
 */
const CACHE_NAME = "reyyan-graphix-v2";
const OFFLINE_PAGE = "/index.html";
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/brand/logo.webp",
  "/icon-192.png",
  "/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      // Cache individually so one missing optional asset can't fail install.
      await Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: true });
    const offline = await caches.match(OFFLINE_PAGE);
    return cached || offline || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await caches.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached || Response.error());
  return cached || network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }

  const isImage =
    request.destination === "image" || /\.(webp|png|jpe?g|svg|ico)$/i.test(url.pathname);
  if (isImage) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  const isStatic =
    ["script", "style", "font", "worker"].includes(request.destination) ||
    url.pathname.startsWith("/assets/");
  if (isStatic) {
    event.respondWith(cacheFirst(request));
    return;
  }

  event.respondWith(networkFirst(request));
});
