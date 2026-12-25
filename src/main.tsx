import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerServiceWorker } from "./pwa";

const el = document.getElementById("root");
if (!el) throw new Error("Root element #root not found in index.html");

// Must stay in sync with src/entry-server.tsx (same StrictMode wrapper)
// so the prerendered tree matches the hydrated tree exactly.
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (el.hasChildNodes()) {
  hydrateRoot(el, app, {
    onRecoverableError: (error) => {
      console.error("Hydration failed; falling back to client rendering.", error);
    },
  });
} else {
  createRoot(el).render(app);
}

// Register the offline/installable service worker after load so it
// never competes with first paint. No-ops outside production.
window.addEventListener("load", () => {
  void registerServiceWorker();
});
