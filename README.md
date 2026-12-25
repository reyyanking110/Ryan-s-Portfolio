# Reyyan Graphix Designz — Portfolio

Personal portfolio for Syed Reyyan Abbas Rizvi. The redesign uses React, TypeScript and Vite, with a black-and-gold brand identity, pointer-responsive CSS 3D depth and motion, a pre-rendered homepage, local optimized screenshots and direct GitHub project links.

## Projects
| Project | Live site | Source |
| --- | --- | --- |
| Flappy Club | https://ryangame.vercel.app | https://github.com/reyyanking110/Ryan-s-Game |
| Flow Prompt Assistant | https://pmp4flow.vercel.app | https://github.com/reyyanking110/Video-prompt-gent |
| BlinkLens | https://blink-catcher.vercel.app | https://github.com/reyyanking110/blink-eye-catcher |
| Reyyan Graphix Designz | https://ryangraphix.vercel.app | https://github.com/reyyanking110/Ryan-s-Portfolio |

Project previews come from the actual project pages. BlinkLens was captured with camera tracking off. The portfolio preview shows this revised design. The supplied logo, portrait and service artwork are optimized locally under public/brand. No artificial work samples have been added. Motion respects the OS reduced-motion preference and disables hover depth for touch screens.

## Development
Use Node.js 20.19+ or 22.12+ and npm.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

The production build is pre-rendered to the static `dist/` directory. The React client hydrates to enable contact and navigation controls. No backend, credentials or environment variables are needed.

### Vercel
Use the existing Reyyan Graphix Designz project rather than creating another domain. Framework preset: Vite; install command: `npm ci`; build command: `npm run build`; output directory: `dist`. Review the diff against the current branch before committing to avoid overwriting later changes. After deploying, confirm that the four project links, screenshots, form and navigation still work.

The previous source assets remain in the repository. The two YouTube URLs that returned 404 during inspection have been excluded from the new navigation pending correct handles.

Contact form prepares an editable WhatsApp or email draft. It does not transmit anything itself. Styling respects reduced-motion settings and keyboard focus.
