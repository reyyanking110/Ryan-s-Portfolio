# Customize the GitHub README artwork

The README graphics are lightweight, self-contained SVG files in `assets/`. Edit the source SVGs directly; they do not require a build step.

## Colors

The portfolio palette is defined in `src/index.css`: background `#07060d`, foreground `#e9e7f5`, violet `#a855f7`, and cyan `#22d3ee`. Keep README accents to violet and cyan. In the SVGs, update the corresponding `stop-color`, `fill`, or `stroke` values in `<defs>` and the artwork. `logo-dark.svg` uses a pale wordmark for dark surfaces; `logo-light.svg` uses a dark wordmark for light surfaces.

## Text

- `assets/hero.svg`: update the title/description and visible text elements to change the banner identity or role line. Keep the `viewBox="0 0 1200 400"` for the intended 3:1 banner proportions.
- `assets/logo-dark.svg` and `assets/logo-light.svg`: update the accessible `<title>` and visible wordmark together.
- `assets/divider.svg` and `assets/section-header.svg`: update their `<title>` elements if you change their visual purpose.
- `README.md`: edit the tagline, biography, links, table, and setup instructions. Keep URLs factual and confirm commands against `package.json`.

## Animation

The hero and decorative SVGs use inline CSS keyframes. Adjust durations, easing, and keyframe values to change motion. Each animated file includes a `prefers-reduced-motion: reduce` media query; preserve it and ensure the static artwork still reads clearly. If adding motion to another asset, include a comparable reduced-motion override.

Keep assets self-contained, avoid external dependencies in SVGs, and retain descriptive accessible titles and README image alt text. `public/og-image.png` is social-preview artwork, not a screenshot of the live site.
