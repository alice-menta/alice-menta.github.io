# Developer Notes · v2 foundation contract

## Phase 2 ownership

Assign exactly one owner per row after the Astra review in plan 1.6. Each owner edits only the four paths in their row.

| View | Module | Components | CSS | Tests |
| --- | --- | --- | --- | --- |
| A · Guide | `src/views/Guide.astro` | `src/components/guide/**` | `src/styles/guide.css` | `tests/guide.test.ts` |
| B · Center | `src/views/Center.astro` | `src/components/center/**` | `src/styles/center.css` | `tests/center.test.ts` |
| C · Clinic | `src/views/Clinic.astro` | `src/components/clinic/**` | `src/styles/clinic.css` | `tests/clinic.test.ts` |
| D · Training | `src/views/Training.astro` | `src/components/training/**` | `src/styles/training.css` | `tests/training.test.ts` |

With two implementers assign A+D and B+C. With three assign A, B and C+D. With four assign one row each. Import the view's own stylesheet and components from its row. Use `../` to reach shared modules from `src/views/*.astro` and `../../` from `src/components/<view>/*.astro`. Route entry points, layout, shared components and styles, libraries, scripts, YAML, CMS, assets, configuration, workflows and shared tests belong to the foundation owner. Route a shared fix to that owner for separate verification across affected views.

## Data and page boundaries

- `src/pages/index.astro` mounts Guide. `src/pages/[slug].astro` owns the static audience routes and aliases. Views supply the single H1, opening and editorial sections in DOM reading order. `SiteLayout` owns the document head, skip link, header, main slot, local contacts with `page.prompt`, Guide privacy and footer.
- Use `getSiteContent()`, `getGuideContent()`, `getAudienceContent(key)` and `getPageSeo(page)` from `src/lib/content.ts` in server frontmatter. The six YAML files are validated together and cached per build. Use `getAudiences()` for order, route and current CMS labels, and `getFormats()` for order, fragments and the comparison pairs. Use `loadContent(raw)` with a separate document map for editorial fixtures.
- `<Timing page="center" />` (or any `PageKey`) renders the common timing title and the page's specific answer when present. Guide uses the common answer. Optional blank, null and omitted values normalize to `undefined`. Use the CMS for all public copy, including accessible names and image alt text.
- The contact module owns the only public mount of the encoded payload. Client recovery requires the bundled local script. `getContactContent()` includes the server-side source values and belongs in shared frontmatter. The privacy link points to the local target. The build scans all published files and names after Astro and image pruning. Never commit generated output.

## Links, grid and fragments

- `<Action />` gets its label from `site.action` and links to the local contact section. Use it after the Guide comparison and after the work section of each audience view. `compact` is used in the header.
- `<TextLink href={href} label={label} icon="arrow-down" />` implements a permanently underlined text span with a fixed-width decorative arrow. Use `arrow-right` for onward, `arrow-down` or `arrow-up` for in-page direction, and `arrow-up-right` for external destinations. `Icon` forwards HTML/SVG attributes and is decorative. Use whitespace and paper/stone surfaces to separate content.
- `.container` and `.grid` provide 4, 8 and 12 columns at mobile, tablet and desktop. Column helpers use inclusive spans such as `.col-t-1-3`, `.col-d-7-12` and `.col-d-9-12`. Place any other columns in the local stylesheet. `.section`, `.section--hero`, `.hero-grid`, `.stack`, `.prose` and `.plain-list` establish common spacing. Preserve DOM order when repositioning across columns.
- Use `FRAGMENTS`, `FORMAT_FRAGMENTS`, `localFragment()` and `guideFragment()` from `src/lib/routes.ts`. Reserve `top`, `main` and `parliamone` for the layout on every canonical page, and `privacy` for the Guide layout. Guide owns `percorsi`, `come-lavoro`, `alice`, `formazione` and the four returned comparison fragments. Each audience view owns `esempio` and `lavoro`.
- Make every fragment target unique in its document and give it `tabindex="-1"` for focus and the shared 24 px scroll margin. Add `.target-heading` to its heading for the instant surface and diamond indicator. Label sections and navigation with existing CMS text or an existing heading ID.

| Alias | Base destination | Allowlisted legacy hashes |
| --- | --- | --- |
| `/home-page/` | `/` | |
| `/chi-sono/` | `/#alice` | `formazione` |
| `/servizi/` | `/#come-lavoro` | `consulenza`, `aula`, `affiancamento`, `studi-medici` |
| `/contatti/` | `/#parliamone` | `privacy` |

The registry drives both the static HTML refresh and the allowlisted script. The aliases use the Guide canonical, noindex and a visible CMS fallback link. The sitemap uses the positive list of four canonical paths.

## CMS photos and motion

Pass each file's real editorial field and slot, for example:

```astro
<Photo
  photo={data.hero.image}
  slot="arch"
  context={{ document: contentFile('center'), field: 'hero.image' }}
  entrance
/>
```

| Document and field | Slot | Default priority |
| --- | --- | --- |
| `site.logo` | `logo` | Eager, normal fetch priority |
| `guide.hero.image` | `conversation` | Hero |
| `guide.profile.image` | `portrait` | Lazy |
| `center.hero.image` | `arch` | Hero |
| `center.example.image` | `reception` | Lazy |
| `clinic.hero.image` | `office` | Hero |
| `clinic.example.image` | `consultation` | Lazy |
| `training.hero.image` | `lecture` | Hero |
| `training.example.image` | `workshop` | Lazy |

Use exactly one hero priority per canonical page. `Photo` resolves the CMS path case-sensitively and uses Astro Picture, the grid-based slot sizes and intrinsic bounds. Guide's profile photo also supplies the social cover and Person portrait. The example photos and complete page compositions are assigned to phase 2.

Place `data-entrance` on opening H1 and intro and pass `entrance` to the opening photo. Place `data-moment` on a short group and `data-moment-item` plus `--moment-index` on the individual items. Guide uses the four format titles and the principle as separate groups. Each audience view uses the two example titles in a single group. The shared observer activates once at an actual 25% intersection. Motion is progressively enhanced, direct hash loads skip the entrance, and reduced motion or missing APIs leave the static final state. The contact script initializes independently.

## Verification sequence

1. Select Node 24 from `.nvmrc` and run `npm ci`.
2. Run `npm run check` and `npm test`. Use Astro Container for view contracts and derive editorial assertions from loaded content. Use isolated fixtures to test text edits, list ordering and optional fields.
3. Run `npm run build`. The post-build scanner must pass on this build. It checks files, names, binary bytes and supported compressed payloads. Its diagnostics report the rule and a safe path.
4. Run `npm run test:e2e` with headless Chrome. The command rebuilds and scans before starting the browser. Set `CHROME_BIN` if needed.
5. Apply the corresponding phase 2 composition and Astra review checklist to every view, including 375×812, 768×1024, 1440×900, narrow reflow, keyboard and reduced motion. Phase 1 leaves the lead's 1.6 review open.

## Phase 1 verification record

The original v1 source and the protected design, archive and workflow files were reviewed before migration. The existing email and formatted phone match the v2 source values. The contact move preserved both, and the v2 copy carries forward confirmed credentials and the email response policy.

The available shell reported Node 26.13.0 and npm 11.20.0. The baseline `npm ci` stopped with EPERM on the existing Astro native compiler. Check, tests, build and E2E then stopped at the unavailable Astro or Vitest executable. A fresh lockfile install in an isolated workspace folder stopped with EACCES reaching the npm registry. This records the baseline and the installation blocker. Verification with the pinned Node version and a clean install remains open.

Isolated verification passed for 38 tests covering the schema, media resolver and pruning, metadata models, payload and artifact scanner. This run used cached Vitest, the installed YAML language server parser and test-only photo metadata in place of Astro conversion. The native Astro binding compiled all 19 templates, the six YAML blocks and CMS configuration matched the design files byte for byte, and the minified client contact bundle passed the contact scan. The Chrome harness disconnected in this environment. The existing v1 output failed the contact scan and was moved to the ignored `.build-v1-output/` directory, so `dist/` can be regenerated with a clean install.
