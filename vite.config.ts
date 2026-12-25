import path from "path";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    // Dev-server only: allows the hosted preview proxy to reach Vite.
    // Has no effect on the static production build.
    allowedHosts: true,
  },
  test: {
    environment: "jsdom",
    restoreMocks: true,
    setupFiles: ["./src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      reportsDirectory: "coverage",
      thresholds: {
        statements: 85,
        branches: 80,
        functions: 80,
        lines: 90,
      },
      exclude: [
        "src/entry-server.tsx",
        "src/main.tsx",
        "src/test/**",
        "**/*.test.{ts,tsx}",
        "vite.config.ts",
        "eslint.config.js",
      ],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
