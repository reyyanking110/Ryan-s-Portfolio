# Ryan Graphix Designz Portfolio

A responsive personal portfolio for Syed Reyyan Abbas Rizvi, built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, and Lucide icons.

## Requirements

- Node.js 20.19+ or 22.12+ (required by Vite 7)
- npm

## Getting started

```bash
npm ci
npm run dev
```

Vite prints the local development URL after startup. The main portfolio content renders immediately beneath the introductory loader, so the page remains present in the document while the animation plays.

## Scripts

```bash
npm run dev        # Start the Vite development server
npm run typecheck  # Run TypeScript without emitting files
npm test           # Run the automated contact-flow tests once
npm run build      # Build the production site in dist/
npm run preview    # Serve the production build locally
```

Run `npm run typecheck`, `npm test`, and `npm run build` before submitting changes.

## Deployment

The production build is a static site. On Vercel, import the repository and use the default Vite settings, or configure:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Install command:** `npm ci`

No environment variables or backend services are required. The site can also be hosted on any static host that serves the generated `dist/` output. The Vite single-file plugin inlines the application assets into the built HTML document.

## Content and previews

Public profile links, project destinations, and channel links are maintained in `src/data.ts`. Project source repository links are intentionally omitted until verified project-specific URLs are available; the project cards link to the owner's GitHub profile instead. Project preview cards use their existing gradient/domain treatment rather than remote embedded sites. Add an optimized, verified screenshot as a local asset if one becomes available—do not substitute an unverified or invented image.

## Accessibility and motion

The app honors the operating system's reduced-motion preference through Framer Motion's application-level configuration and a shortened loader path. The contact form uses associated labels, accessible service-selection state, and live success/failure feedback. Links that launch email clients remain in the current browsing context.
