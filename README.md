# Reyyan Graphix Designz — Portfolio

Personal portfolio for Syed Reyyan Abbas Rizvi. React, TypeScript and Vite with a black-and-gold brand identity, pointer-responsive CSS 3D depth, a pre-rendered homepage, locally optimized screenshots, and direct links to live projects and their source code.

## Projects

| Project                | Live site                        | Source                                             |
| ---------------------- | -------------------------------- | -------------------------------------------------- |
| Flappy Club            | https://ryangame.vercel.app      | https://github.com/reyyanking110/Ryan-s-Game       |
| Flow Prompt Assistant  | https://pmp4flow.vercel.app      | https://github.com/reyyanking110/Video-prompt-gent |
| BlinkLens              | https://blink-catcher.vercel.app | https://github.com/reyyanking110/blink-eye-catcher |
| Reyyan Graphix Designz | https://ryangraphix.vercel.app   | https://github.com/reyyanking110/Ryan-s-Portfolio  |

Project previews are captured from the actual project pages (BlinkLens with camera tracking off). The portfolio preview shows the current design; re-capture it after any visual redesign. The supplied logo, portrait and service artwork live under `public/brand/`. No artificial work samples have been added.

Motion respects the OS `prefers-reduced-motion` setting and disables hover depth on touch screens.

## Architecture

Only the files below are part of the live site — start here when editing:

| File                         | Purpose                                                                                                                                 |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `src/App.tsx`                | The whole page: header/nav, hero, projects, about, services, channels, footer. Pointer tilt is a small CSS-variable handler (`onTilt`). |
| `src/components/Contact.tsx` | Contact section and form (WhatsApp/email drafts — see below).                                                                           |
| `src/data.ts`                | Single source of truth for brand contacts, projects and channels. `src/data.test.ts` guards its shape and image references.             |
| `src/index.css`              | All styling (plain CSS custom properties; no Tailwind, no CSS framework).                                                               |
| `src/main.tsx`               | Client entry: hydrates the prerendered HTML, or client-renders in dev.                                                                  |
| `src/entry-server.tsx`       | Server entry used only at build time to pre-render the page.                                                                            |
| `scripts/prerender.mjs`      | Injects the pre-rendered markup into `dist/index.html` during build.                                                                    |

There is intentionally no backend and only two runtime dependencies (`react`, `react-dom`). Everything else is dev tooling.

### Why prerender + hydrate?

`npm run build` produces a static `dist/` where the homepage HTML is already rendered (fast first paint, readable by crawlers/no-JS visitors), then React hydrates it to enable the menu and contact form. `npm run dev` serves the same app without prerendering, so treat the production build — not dev — as the source of truth for initial HTML. The copyright year is the one deliberate exception: it is filled in after hydration so a long-lived deploy never shows a stale year.

## Loading screen & web app (PWA)

**Loading screen.** A self-contained intro lives directly in `index.html` (`#app-loader` with critical inline CSS), so it paints instantly — before the JS bundle — with a 3D gold coin, orbiting halo, staggered brand letters and a progress bar. Because it sits outside `#root`, it never interferes with hydration. On mount, `src/App.tsx` dismisses it once the window has loaded (minimum 1.5 s display, 4 s safety timeout), playing a curtain exit. Repeat views within the same tab session skip the intro instantly, users with `prefers-reduced-motion` skip straight through, a CSS failsafe hides the loader after 6 s even if the JS bundle fails, and with JavaScript disabled a `<noscript>` style hides it entirely.

**Installable web app.** The site is an installable PWA:

- `public/manifest.webmanifest` — name, standalone display, theme colors, and 192/512 + maskable icons (generated from `public/brand/logo.webp` by `scripts/optimize-images.py`, alongside the Apple touch icon).
- `public/sw.js` — a small hand-written service worker (no library): precaches the app shell, serves navigations network-first with an offline fallback to the cached page, images stale-while-revalidate, and hashed JS/CSS cache-first. It is registered in production only, after window load, via `src/pwa.ts`. Bump `CACHE_NAME` in `sw.js` when the caching strategy changes; `sw.js` itself is served `no-cache` (see `vercel.json`) so updates are picked up promptly.

After deploying, verify in Chrome DevTools → Application that the manifest is valid, the service worker is active, and the site still loads with the network throttled to “Offline” (reload once online first so the cache is warm).

## Development

Use Node.js 20.19+ or 22.12+ (pinned in `.nvmrc` and `engines` in `package.json`) and npm.

```sh
npm ci
npm run dev            # local development (no prerender)
npm run typecheck
npm run lint
npm run format         # format the repo with Prettier
npm run format:check
npm test
npm run test:coverage
npm run build          # production build + prerender into dist/
npm run preview        # serve the production build locally
```

No backend, credentials or environment variables are needed. CI (`.github/workflows/ci.yml`) runs format-check, lint, typecheck, tests with coverage, and the full build on every push and pull request — run the same commands before pushing.

### Images

Full-size source images are committed under `public/brand/` and `public/previews/`. Responsive variants (`portrait-480.webp`, `flappy-640.webp`, …), the 1200×630 social-share image (`public/previews/og.webp`), and the PWA app icons (`icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png`) are derived files. After replacing any source image, regenerate them with:

```sh
pip install pillow
python3 scripts/optimize-images.py
```

Commit the regenerated variants together with the new source image. `src/data.test.ts` fails if a referenced image or variant is missing.

### Contact form

The form does not transmit anything itself. It validates name/message (with an accessible live-region error and focus moved to the offending field), then opens WhatsApp or the visitor's email app with a pre-filled draft — nothing sends automatically. Character limits (100 for name, 2000 for message) keep `mailto:`/WhatsApp links within practical URL limits.

## Deployment (Vercel)

Deployment settings are committed in `vercel.json` (Vite framework, `npm ci` install, `npm run build`, `dist` output, security headers, and cache rules for hashed assets vs. brand/preview images). Use the existing **Reyyan Graphix Designz** Vercel project rather than creating another domain.

After deploying, confirm the four project links, screenshots, contact form and navigation still work — including on a mobile viewport, where the menu and form are exercised differently.

## Notes

- **Channels:** only handles verified live are listed in `src/data.ts`. Two earlier YouTube URLs returned 404 and were removed; re-add them there (not in markup) once correct handles are confirmed.
- **License:** see [`LICENSE`](LICENSE) — all rights reserved; brand artwork is not for reuse.

Styling respects reduced-motion settings and keyboard focus (visible focus outline, skip link, labelled fields, Escape-to-close mobile menu).
