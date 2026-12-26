import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

/**
 * PWA via Serwist: builds src/app/sw.ts into public/sw.js at build time
 * and registers it automatically. Disabled in development so HMR stays clean.
 */
const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  cacheOnNavigation: true,
  reloadOnOnline: true,
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Admin-entered project images may be hosted anywhere (seeded images are local).
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withSerwist(nextConfig);
