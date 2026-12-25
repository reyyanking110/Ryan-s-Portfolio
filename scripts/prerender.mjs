/**
 * Injects the server-rendered app into the client build output.
 *
 * Run order (see the `build` script in package.json):
 *   1. `vite build`                    -> dist/index.html (empty #root)
 *   2. `vite build --ssr ...`          -> .prerender/entry-server.js
 *   3. this script                     -> dist/index.html (prerendered)
 *
 * The placeholder check fails the build loudly if Vite's output
 * shape changes, rather than silently shipping an empty page.
 */
import { readFile, writeFile } from "node:fs/promises";
import { render } from "../.prerender/entry-server.js";

const pathname = new URL("../dist/index.html", import.meta.url);
const html = await readFile(pathname, "utf8");
const placeholder = '<div id="root"></div>';

if (!html.includes(placeholder)) {
  throw new Error("Root placeholder missing from build output");
}

const rendered = render();
if (!rendered.trim()) {
  throw new Error("Prerender produced empty HTML");
}

await writeFile(pathname, html.replace(placeholder, `<div id="root">${rendered}</div>`));
