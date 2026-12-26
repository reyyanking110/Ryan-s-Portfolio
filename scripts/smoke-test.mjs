#!/usr/bin/env node
/**
 * Smoke test against a running server.
 * Usage: npm run build && npm run start -- -p 3100, then npm run test:smoke
 * Override target with SMOKE_BASE_URL (default http://localhost:3100).
 */
const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3100";

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function get(path) {
  return fetch(new URL(path, BASE), { redirect: "manual" });
}

try {
  const home = await get("/");
  check("GET / → 200", home.status === 200, `status ${home.status}`);
  const homeHtml = await home.text();
  check("homepage renders work section", homeHtml.includes("Selected work"));
  check("homepage links PWA manifest", homeHtml.includes("manifest.webmanifest"));

  const login = await get("/login");
  check("GET /login → 200", login.status === 200, `status ${login.status}`);

  const signup = await get("/signup");
  check("GET /signup → 200", signup.status === 200, `status ${signup.status}`);

  const health = await get("/api/health");
  const healthJson = await health.json().catch(() => ({}));
  check(
    "GET /api/health → ok",
    health.status === 200 && healthJson.status === "ok",
    JSON.stringify(healthJson),
  );

  for (const path of ["/dashboard", "/profile", "/settings", "/admin"]) {
    const res = await get(path);
    const location = res.headers.get("location") ?? "";
    check(
      `${path} redirects signed-out visitors to /login`,
      [307, 308].includes(res.status) && location.includes("/login"),
      `status ${res.status} loc ${location}`,
    );
  }

  const project = await get("/projects/flappy-club");
  check("GET /projects/flappy-club → 200", project.status === 200, `status ${project.status}`);

  const callback = await get("/auth/callback");
  check(
    "/auth/callback without code redirects to /login?error=auth",
    callback.status >= 300 &&
      callback.status < 400 &&
      (callback.headers.get("location") ?? "").includes("error=auth"),
    `status ${callback.status}`,
  );

  const offline = await get("/offline");
  check("GET /offline → 200", offline.status === 200, `status ${offline.status}`);

  const manifest = await get("/manifest.webmanifest");
  check("PWA manifest served", manifest.status === 200, `status ${manifest.status}`);

  const sw = await get("/sw.js");
  check("service worker served", sw.status === 200, `status ${sw.status}`);

  const missing = await get("/definitely-not-a-real-page");
  check("unknown route → 404", missing.status === 404, `status ${missing.status}`);

  const badInquiry = await fetch(new URL("/api/inquiries", BASE), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "hi" }),
  });
  check(
    "POST /api/inquiries rejects invalid payload (400)",
    badInquiry.status === 400,
    `status ${badInquiry.status}`,
  );
} catch (error) {
  check("smoke run completes", false, error instanceof Error ? error.message : String(error));
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} smoke checks passed`);
process.exit(failed.length > 0 ? 1 : 0);
