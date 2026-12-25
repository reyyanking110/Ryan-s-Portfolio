import path from "path";
import { fileURLToPath } from "url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  plugins: [react()],
  server: { allowedHosts: true },
  test: { environment: "jsdom", restoreMocks: true },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
});
