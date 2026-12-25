import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

/**
 * Prerender entry point (see scripts/prerender.mjs). The tree must
 * match src/main.tsx exactly, including the StrictMode wrapper.
 */
export function render() {
  return renderToString(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
