# Alice Menta · Website

Static professional website for **Alice Menta Beauty Consultant** built with [Astro](https://astro.build/) and managed through [Pages CMS](https://pagescms.org/).

## Prerequisites & Reproducible Setup

- Node.js **24 LTS** (pinned in [`.nvmrc`](.nvmrc); Astro requires `>=22.23.4` in [`package.json`](package.json))
- npm `>=9.6.5`

Install exact locked dependencies:

```bash
npm ci
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Astro dev server |
| `npm run check` | Run `astro check` (TypeScript + Astro diagnostics) |
| `npm test` | Run Vitest suites (`tests/*.test.ts`) |
| `npm run test:e2e` | Build and test the site in headless Chrome via Astro preview. Set `CHROME_BIN` for a custom Chromium path. |
| `npm run build` | Build static site into `dist/` (HTML, sitemap, `robots.txt`, `favicon.png`, optimized images) |
| `npm run preview` | Preview the built `dist/` site locally |

## Conventions & Architecture

- **English code, Italian editorial data:** All source files, components, CSS tokens, comments, and technical identifiers are in English. Every public Italian string (copy, navigation labels, accessible names, image `alt`, and SEO metadata) lives exclusively in the five YAML files under `src/content/` and is validated at build time.
- **No runtime CMS or UI framework:** Static output (`output: 'static'`, `site: 'https://www.alicementabeautyconsultant.com'`, `base: '/'`, `trailingSlash: 'always'`). Zero client frameworks, trackers, cookies, or third-party font CDNs.
- **Media pipeline:** Editable images live in `src/assets/media/` and are referenced in YAML via logical `/media/...` paths (matching `.pages.yml`). `src/lib/media.ts` validates and resolves them via `import.meta.glob` into Astro `ImageMetadata` for `<Photo />`, the `1200x630` social cover, and the `64x64` PNG favicon. Never reference `_source/` at runtime.
- **Sitemap & legacy alias:** `@astrojs/sitemap` emits the four canonical URLs (`/`, `/chi-sono/`, `/servizi/`, `/contatti/`) and excludes the static compatibility alias `/home-page/`. `public/CNAME` is intentionally absent until the DNS cutover phase.

## Implementer Contract

See [`docs/dev-notes.md`](docs/dev-notes.md) for the complete public API reference (layouts, components, data loaders, routes, media slots, CSS utilities, and motion hooks).
