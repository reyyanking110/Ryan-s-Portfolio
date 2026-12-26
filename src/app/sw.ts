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

export {};
