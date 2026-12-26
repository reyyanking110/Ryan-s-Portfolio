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
  // NOTE: cacheComponents/PPR intentionally OFF. With PPR, page content
  // sits in dynamic holes streamed to the browser via inline scripts —
  // visitors whose JavaScript is slow, blocked, or outdated see only
  // loading skeletons forever. Classic static/ISR rendering (via
  // route-segment `revalidate`) ships complete HTML for public pages,
  // which renders correctly with or without JavaScript.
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
