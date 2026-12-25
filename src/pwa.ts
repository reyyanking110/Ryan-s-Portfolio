/**
 * Service-worker registration for the installable/offline PWA shell
 * (see `public/sw.js` and `public/manifest.webmanifest`).
 *
 * Registration is production-only by default: in dev, Vite serves
 * unhashed modules that a cache-first worker would pin stale.
 * `enabled` is injectable for tests.
 */
export async function registerServiceWorker(
  enabled: boolean = import.meta.env.PROD,
): Promise<ServiceWorkerRegistration | undefined> {
  if (!enabled || typeof navigator.serviceWorker === "undefined") return undefined;

  try {
    return await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
    });
  } catch (error) {
    // A failed registration must never break the page itself.
    console.error("Service worker registration failed.", error);
    return undefined;
  }
}
