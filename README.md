# Alice Menta · Website

Static professional website for Alice Menta Beauty Consultant, built with Astro and editorially managed through Pages CMS.

Use Node 24 LTS from [`.nvmrc`](.nvmrc) and install the locked dependencies with `npm ci`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Astro development server |
| `npm run check` | Run Astro and TypeScript diagnostics |
| `npm test` | Run the shared Vitest suites |
| `npm run build` | Build and prune `dist/`, then run the blocking contact scan |
| `npm run test:e2e` | Build, scan and exercise the site in headless Chrome |
| `npm run preview` | Serve the built output locally |

Set `CHROME_BIN` for a custom Chromium path.

The six YAML documents in `src/content/` supply all Italian editorial copy, accessible labels and metadata. Astro generates four canonical pages, four static legacy aliases, a sitemap, robots, favicon and optimized media. The contact source is encoded during the build and expanded by a local browser script on each canonical page. The build checks the published files for plain contact information.

See the [v2 implementer contract](docs/dev-notes.md) for phase 2 ownership, imports, fragments, component props, media slots and verification.
