**Verdict: APPROVED WITH FIXES**

The foundation is structurally sound. Phase 3 can proceed in parallel once the shared owners address the major findings below. The shared interfaces are close to ready for a freeze.

## Required fixes

1. **Major — `tests/media.test.ts:32–40`** — The exact eleven-file inventory and fixed dimensions make legitimate CMS uploads, replacements and removals fail CI. Move initial inventory checks to isolated fixtures. Validate every currently referenced CMS asset and allow additional files.

2. **Major — `tests/content.test.ts:43–156`, `tests/metadata.test.ts:59–68`** — Tests depend on initial editorial values, list lengths, empty testimonials and literal YAML formatting. Valid CMS edits will break deployment. Use isolated fixtures for mutation and normalization tests. Derive production expectations from validated content and enforce only contractual constraints.

3. **Major — `src/components/Icon.astro:17–31`** — Parent-scoped arrow styles do not reach the SVG. Confirmed in generated HTML and CSS, where the SVG lacks the parent's scope attribute. Forward Astro's remaining scope attributes to the SVG or use appropriately scoped global descendant selectors. Verify Action, IndexRow, Header, Footer and ContactLinks arrow states. Ensure FAQ minus icons remain hidden when closed despite `.icon` display specificity.

4. **Major — `src/styles/motion.css:5–38,112–142`, `src/styles/base.css:44`** — No-JS still runs entrance animations, target animation and smooth scrolling. Reduced motion shortens transitions but leaves hover and pressed transforms active. Gate motion behind successful enhancement and `no-preference`. Keep default states static, including instant contact and target indicators.

5. **Major — `src/scripts/moments.ts:21–27`** — `isIntersecting` alone can activate an accent before 25% visibility. Require `entry.intersectionRatio >= 0.25` before activating and unobserving.

6. **Major — `src/lib/media.ts:85–229`, `src/styles/base.css:443–525`** — Several `sizes` values assume fixed reference widths throughout fluid breakpoints. At 1023px, for example, the full-width tablet hero occupies 943px but advertises 688px. Conversation can exceed its 612px ceiling on wide phones, and replacement images can be enlarged beyond intrinsic width. Calculate sizes from actual grid spans, margins and caps, preserve portrait crop compensation, and enforce intrinsic limits.

7. **Major — `src/lib/media.ts:262–267,374–382`** — Existing `dist/_astro/` contains all eleven unoptimized source JPEGs, including unused photographs. Reading the tracked `meta.src` getter also marks originals as referenced. Validate metadata without triggering that getter and ensure the final build excludes unreferenced originals and unused uploads. Add an output regression check.

8. **Major — `src/components/Header.astro:339–341`** — Mobile current-page indication relies entirely on color. Add the persistent 2px rust underline required on desktop and mobile, retaining `aria-current="page"`.

9. **Minor — `src/styles/motion.css:30–31`** — Entrance animation uses `both`, retaining the final transform and masking subsequent CTA hover and press transforms. Use backwards fill or animate an inner wrapper so interaction transforms work after entrance.

10. **Minor — `src/styles/base.css:189–191,348–360`** — Generic visited links inherit surrounding text color, and FAQ questions use H3 typography. Preserve the normal link color when visited and apply the specified body typography to FAQ summaries.

11. **Minor — `src/components/IndexRow.astro:109–111`, `src/styles/motion.css:43–57`** — Desktop titles may occupy column 12, and the mobile accent starts at the left edge of the question rule. Reserve desktop columns 7–11 for the title and 12 for the arrow. Start the mobile accent immediately after the interrupted rule's gap.

12. **Minor — `src/styles/base.css:3–28`** — The three delivered WOFF2 files total 159,536 bytes, approximately 155.8 KiB against the 150 KiB budget. Reduce the delivered font payload while retaining both families, true italic, prescribed weights and Italian glyph coverage.

13. **Minor — `package.json:17–29`, `src/lib/media.ts:520`** — Sharp is imported directly but provided only transitively through Astro's optional dependencies. Declare it explicitly and update the lockfile through the integration owner.

## Additions to `docs/dev-notes.md`

- Add the exclusive ownership matrix below. Each implementer owns only the listed route, component directory, stylesheet and test.
  - Home — `src/pages/index.astro`, `src/components/home/**`, `src/styles/home.css`, `tests/home.test.ts`.
  - Chi sono — `src/pages/chi-sono/index.astro`, `src/components/about/**`, `src/styles/about.css`, `tests/about.test.ts`.
  - Servizi — `src/pages/servizi/index.astro`, `src/components/services/**`, `src/styles/services.css`, `tests/services.test.ts`.
  - Contatti — `src/pages/contatti/index.astro`, `src/components/contact/**`, `src/styles/contact.css`, `tests/contact.test.ts`.
- **Do not edit** root configuration, dependencies, lockfile, `.pages.yml`, `src/content/**`, `src/assets/**`, `src/lib/**`, `src/layouts/**`, `src/scripts/**`, existing shared components, four shared stylesheets, shared tests, alias or endpoints. Report shared defects to their owners.
- Import each page stylesheet locally. Document `../` versus `../../` imports, available column helpers, explicit mobile ordering and the need to reset the directory `<ul>` margins and padding.
- Require `Photo.context` at every call site. Use one hero priority, prescribed slots and the existing motion hooks.
- Document FAQ icon wrappers, independent native disclosures, unique closing heading IDs, semantic lists and isolated CMS-edit test fixtures.
- Require the page-specific acceptance criteria and viewport reviews from plan sections 3.1–3.8.

## Verification and plan status

Scaffold configuration, strict TypeScript, routes, palette, contrast, grid, SEO, JSON-LD, robots, sitemap and alias pass inspection. All five YAML blocks and `.pages.yml` match verbatim after line-ending normalization. Configuration agrees with the [Pages CMS reference](https://pagescms.org/docs/reference/) and [media settings](https://pagescms.org/docs/configuration/media/). All eleven photographs match their prescribed sources and crop coordinates. The generated social cover and favicon have correct dimensions, and the cover preserves the face. No hard-coded public Italian copy was found.

Keep 1.2 open pending a clean-install verification under Node 24. Reopen the affected checks in 2.1–2.4 and 2.6 until corrections are verified. Section 2.5 passes. I relied on the supplied green command results and inspected existing output without rebuilding. Live CMS round-trip and browser accessibility remain scheduled checks.

## Design decisions

No creative direction changes. Clarify `content-model.md:74` to say three initial crops, including reception. Retain the existing typography, photographic direction, motion concept and performance budgets.