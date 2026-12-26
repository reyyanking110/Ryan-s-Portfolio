/// <reference lib="webworker" />
import { defaultCache } from "@serwist/next/worker";
import * as serwist from "serwist";

/**
 * Service worker (built by @serwist/next from this entry point).
 * - Precaches the app shell + prerendered pages (injected manifest).
 * - Runtime-caches pages/static assets with the recommended Next.js
 *   strategies from `defaultCache`.
 * - Falls back to /offline for document requests when the network fails.
 */
declare const self: ServiceWorkerGlobalScope & {
  __SW_MANIFEST: readonly { url: string; revision?: string | null }[];
};

const serwistInstance = new serwist.Serwist({
  precacheEntries: [...self.__SW_MANIFEST],
  skipWaiting: true,
  clientsClaim: true,
  runtimeCaching: defaultCache,
  fallbacks: {
    entries: [
      {
        url: "/offline",
        matcher: ({ request }) => request.mode === "navigate",
      },
    ],
  },
});

serwistInstance.addEventListeners();

// Self-heal visitors upgrading from the previous (Vite-era) deployment:
// its service worker used different cache names ("workbox-precache-*")
// and can serve a stale app shell whose assets no longer exist. Once
// this worker takes control (skipWaiting + clientsClaim above), delete
// every cache that does not belong to Serwist so the old shell can
// never be served again.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((name) => !name.startsWith("serwist")).map((name) => caches.delete(name)),
      );
    })(),
  );
});

export {};
