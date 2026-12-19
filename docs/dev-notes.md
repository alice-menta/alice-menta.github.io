# Developer Notes · Shared Contracts for Page Implementers

This document defines the frozen shared interfaces built in phases 1–2 for implementing the four pages (`Home`, `Chi sono`, `Servizi`, `Contatti`).

## Commands

```bash
npm ci              # Reproducible install (Node 24 LTS via .nvmrc)
npm run dev         # Local dev server
npm run check       # Astro + strict TypeScript check
npm test            # Vitest suites (content, media, metadata, contracts)
npm run build       # Static production build into dist/
npm run preview     # Serve dist/ locally
```

## Phase 3 Exclusive Ownership Matrix

Each page implementer owns **only** the route, component directory, stylesheet, and test listed in its row:

| Page | Owned route | Owned components | Owned stylesheet | Owned test |
| --- | --- | --- | --- | --- |
| Home | `src/pages/index.astro` | `src/components/home/**` | `src/styles/home.css` | `tests/home.test.ts` |
| Chi sono | `src/pages/chi-sono/index.astro` | `src/components/about/**` | `src/styles/about.css` | `tests/about.test.ts` |
| Servizi | `src/pages/servizi/index.astro` | `src/components/services/**` | `src/styles/services.css` | `tests/services.test.ts` |
| Contatti | `src/pages/contatti/index.astro` | `src/components/contact/**` | `src/styles/contact.css` | `tests/contact.test.ts` |

### Do Not Edit (Shared / Frozen Files)

Page implementers must **not** edit any of the following:
- Root configuration (`package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `.nvmrc`, `.gitignore`, `README.md`), dependencies, or lockfile
- `.pages.yml` and `src/content/**`
- `src/assets/**`
- `src/lib/**`
- `src/layouts/**`
- `src/scripts/**`
- Existing shared components (`src/components/{Action,Closing,ContactLinks,Footer,Head,Header,Icon,IndexRow,Photo}.astro`)
- The four shared stylesheets (`src/styles/{tokens,base,layout,motion}.css`)
- Shared tests (`tests/{content,media,metadata,contracts}.test.ts`)
- Legacy alias and endpoints (`src/pages/home-page/index.astro`, `src/pages/robots.txt.ts`, `src/pages/favicon.png.ts`)

If a shared defect is discovered, report it to its owner rather than modifying frozen shared files.

## Import Paths & Page Stylesheets

- **Relative import depth:**
  - From `src/pages/index.astro` (root route), import shared modules with `../`: e.g. `../layouts/SiteLayout.astro`, `../lib/content`, `../components/Photo.astro`, `../styles/home.css`.
  - From nested routes (`src/pages/chi-sono/index.astro`, `src/pages/servizi/index.astro`, `src/pages/contatti/index.astro`) and from `src/components/<page>/*.astro`, import shared modules with `../../`: e.g. `../../layouts/SiteLayout.astro`, `../../lib/content`, `../../components/Photo.astro`, `../../styles/about.css`.
- **Page-local stylesheets:** Import each page's stylesheet locally in its own route file (for example `import '../styles/home.css';` in `src/pages/index.astro`, `import '../../styles/services.css';` in `src/pages/servizi/index.astro`). Do not register page stylesheets in `SiteLayout.astro`.

## Public Modules & Imports

### 1. Content Loaders (`src/lib/content.ts`)

Server-side only (Astro frontmatter / build endpoints). Reads the five YAML files via Vite `?raw`, parses with `yaml`, validates with strict Zod schemas, and caches per build.

```ts
import {
  getSiteContent,
  getHomeContent,
  getAboutContent,
  getServicesContent,
  getContactContent,
  getPageSeo,
  getOrderedServices,
  type PhotoData,
  type PairContent,
  type ServiceContent,
  type VoiceEntry,
} from '../lib/content'; // use '../../lib/content' from nested routes/components
```

Key guarantees:
- `getSiteContent().legalLine` is `string | undefined` (normalized to `undefined` when empty/null/absent — omit the element when `undefined`).
- `getHomeContent().voices.entries` is `VoiceEntry[]` (normalized to `[]` when empty/null/absent — omit the entire `home.voices` section including heading, dividers, and spacing when `entries.length === 0`).
- `getOrderedServices()` returns the four services in fixed canonical order `consulting -> classroom -> onsite -> medical`, each as `{ key, fragment, href, inPageHref, data }`. Always drive Home's directory, Services' local index, and Services' chapters from this helper so fragments stay stable even if titles are edited in Pages CMS.

### 2. Routes & Contact Helpers (`src/lib/routes.ts`)

```ts
import {
  SITE_ORIGIN,
  PAGE_KEYS,
  SERVICE_KEYS,
  ROUTES,
  SERVICE_FRAGMENTS,
  FRAGMENTS,
  getPagePath,
  getNavHref,
  getServiceFragment,
  getServiceHref,
  getCanonicalUrl,
  getContactHrefs,
  type PageKey,
  type ServiceKey,
} from '../lib/routes'; // use '../../lib/routes' from nested routes/components
```

- Routes: `home -> '/'`, `about -> '/chi-sono/'`, `services -> '/servizi/'`, `contact -> '/contatti/'`, `privacy -> '/contatti/#privacy'`.
- Fragments: `FRAGMENTS.top` (`'top'`), `FRAGMENTS.main` (`'main'`), `FRAGMENTS.training` (`'formazione'`), `FRAGMENTS.privacy` (`'privacy'`).
- Service fragments: `consulting -> 'consulenza'`, `classroom -> 'aula'`, `onsite -> 'affiancamento'`, `medical -> 'studi-medici'`.
- `getContactHrefs(site.channels)` returns `{ emailHref, phoneHref, whatsappHref, phoneE164, whatsappDigits }`. Always derive hrefs from `site.channels`, never hard-code them.

### 3. Rendering CMS Images (`src/components/Photo.astro` & `src/lib/media.ts`)

Never use raw `<img>` with `/media/...` paths and never import from `_source/`. Always pass the YAML `photo` object (`{ src, alt }`), the prescribed `slot`, and an explicit `context` at **every** `<Photo />` call site:

```astro
---
import Photo from '../components/Photo.astro';
import { getHomeContent } from '../lib/content';
const home = getHomeContent();
---

<Photo
  photo={home.hero.image}
  slot="portrait"
  context={{ document: 'src/content/home.yml', field: 'hero.image' }}
  entrance
/>
```

`Photo.astro` rules and props:
- `photo: PhotoData` — `{ src, alt }` from YAML
- `slot: PhotoSlot` — one of the 11 prescribed slots below (never invent ad-hoc slots)
- `context: { document: string; field: string }` — **required at every call site** so missing/invalid CMS uploads produce clear build errors naming the document and field
- `priority?: 'hero' | 'logo' | 'lazy'` — optional override (defaults per slot; use **exactly one** `'hero'` priority image per page, which is the page's hero photograph; leave secondary photos `'lazy'`)
- `entrance?: boolean` — attaches `data-entrance-media` for the 620 ms `1.025 -> 1` hero entrance
- `decorative?: boolean` — sets `alt=""` and `aria-hidden="true"` if needed
- `class?: string` — extra wrapper classes

Configured `PhotoSlot` values (matching `docs/design/design-spec.md`; intrinsic width/height limits are enforced automatically so replacement images are never upscaled):

| Slot | Page / Section | Fit | Desktop / Tablet / Mobile framing | Default priority |
| --- | --- | --- | --- | --- |
| `logo` | Header | `contain` | width 88 / 76 / 64 px | `logo` |
| `portrait` | `home.hero` | `cover` | 7:8 / 3:2 / 5:4 @ `51% 42%` | `hero` |
| `reception` | `home.method` | `cover` | 4:5 / 4:5 / 3:2 @ `60% 100%` | `lazy` |
| `lecture` | `about.hero` | `contain` | 1:1 (max 612 / 600 / 100%) | `hero` |
| `speaker` | `about.values` | `contain` | max 160 / 128 / 104 px | `lazy` |
| `arch` | `services.hero` | `cover` | 4:5 @ `72% 45%` / 2:1 @ `60% 0%` / 4:3 @ `64% 0%` | `hero` |
| `consultation` | `services.consulting` | `contain` | max 400 px | `lazy` |
| `workshop` | `services.classroom` | `contain` | max 224 / 180 / 168 px | `lazy` |
| `entrance` | `services.onsite` | `cover` | 5:4 @ `50% 70%` / 4:5 @ `50% 70%` / 3:2 @ `50% 65%` | `lazy` |
| `office` | `services.medical` | `contain` | 1:1, max 416 px | `lazy` |
| `conversation` | `contact.hero` | `contain` | max 612 px (all breakpoints, incl. wide phones) | `hero` |

`src/lib/media.ts` also exports `resolveMediaAsset`, `computeCandidateWidths`, `computeSlotSizes`, `generateSocialCover` (1200×630 JPEG), `generateOptimizedPortrait`, `generateFaviconBuffer` (64×64 PNG on `#F4F4F4`), and `getFaviconHref` (`'/favicon.png'`).

### 4. Shared Layout & Components

| File | Props | Notes |
| --- | --- | --- |
| `src/layouts/SiteLayout.astro` | `page: PageKey`, `mainClass?: string` | Renders `<html lang="it">`, `<Head page={page} />`, skip link, `<Header />`, `<main id="main" tabindex="-1">`, `<Footer />`, and loads `menu.ts` + `moments.ts`. |
| `src/components/Head.astro` | `page: PageKey` | Automatically wired by `SiteLayout`. Emits exact SEO title/description, canonical, OG/Twitter 1200×630 cover, 64×64 PNG favicon, and JSON-LD (`Person` everywhere + 4 `Service` nodes on `services`). |
| `src/components/Action.astro` | `label: string`, `href?: string`, `variant?: 'primary' \| 'inverse' \| 'secondary'`, `icon?: 'arrow-right' \| 'arrow-up-right' \| 'arrow-down' \| 'none'`, `type?: 'button' \| 'submit' \| 'reset'`, `entrance?: boolean`, `external?: boolean`, `ariaLabel?: string`, `class?: string` | Renders `<a>` when `href` is set, `<button>` otherwise. Full-width on mobile for `primary`/`inverse`. |
| `src/components/Closing.astro` | `title: string`, `actionLabel: string`, `href: string`, `tone: 'rust' \| 'stone'`, `id?: string`, `headingId?: string`, `class?: string` | Use `tone="rust"` on Home and Services (links to `/contatti/`), `tone="stone"` on About (links to `/servizi/`). Omit on Contact. Always pass a unique `headingId` (e.g. `home-closing-heading`, `about-closing-heading`, `services-closing-heading`) so `<section aria-labelledby={headingId}>` is wired cleanly. |
| `src/components/IndexRow.astro` | `question: string`, `title: string`, `href: string`, `index?: number`, `class?: string` | Single `<a>` wrapping question (cols 1–6), service title (cols 7–11), and right arrow (col 12) inside an `<li>` with `.split-rule` and `.index-row__accent`. Wrap in a `<ul>` with `data-moment="home-directory"` and reset `margin: 0; padding: 0; list-style: none;` on that `<ul>` in `src/styles/home.css`. |
| `src/components/ContactLinks.astro` | `variant: 'footer' \| 'contact'`, `reply?: string`, `class?: string` | Renders `<address>` from `site.channels`. In `variant="contact"`, pass `reply={contact.hero.reply}` (rendered under email only) and includes the interactive bottom rule ("Momento Contatti"). |
| `src/components/Icon.astro` | `name: 'arrow-right' \| 'arrow-up-right' \| 'arrow-down' \| 'arrow-up' \| 'menu' \| 'close' \| 'plus' \| 'minus'`, `class?: string` | 20×20 inline SVG (`stroke-width="1.5"`, `currentColor`, `aria-hidden="true"`). Uses zero-specificity `:where(.icon)` and forwards extra attributes. |

### 5. Shared CSS Classes & Layout Patterns (`src/styles/{tokens,base,layout,motion}.css`)

- **Surfaces:** `.surface-paper`, `.surface-stone`, `.surface-brand`, `.surface-rust`
- **Sections & Grid:** `.section`, `.section--hero`, `.container`, `.grid` (4 / 8 / 12 columns), `.stack`, `.stack--action`
- **Available column helpers (`src/styles/layout.css`):**
  - Tablet (`>= 768px`, 8 columns): `.col-t-1-3`, `.col-t-1-4`, `.col-t-1-5`, `.col-t-1-8`, `.col-t-4-8`, `.col-t-5-8`, `.col-t-6-8`
  - Desktop (`>= 1024px`, 12 columns): `.col-d-1-4`, `.col-d-1-5`, `.col-d-1-6`, `.col-d-1-8`, `.col-d-1-12`, `.col-d-5-12`, `.col-d-6-12`, `.col-d-7-11`, `.col-d-7-12`, `.col-d-8-12`, `.col-d-9-12`, `.col-d-12`
  - Add any page-specific column placement or row/grid-area rules in the page's own stylesheet rather than editing `layout.css`.
- **Explicit mobile ordering:** Keep DOM order aligned with the sensible keyboard/reading flow specified in `docs/design/design-spec.md` for mobile (`< 768px`) and apply explicit grid placement (`grid-column` / `grid-row` / `order` only when visual and reading order remain coherent) at tablet/desktop breakpoints. Specifically verify:
  - Home hero: CTA before portrait on mobile; `home.method`: photo between intro example and steps, link at the end.
  - About hero: action immediately after intro, then second paragraph (`about.hero.text`), then full photo; `about.values`: title, narrow figure aligned left, then values list.
  - Services hero: vertical index before arch photo on mobile; `services.consulting`: title, question, intro, photo, list; `services.classroom`: inset photo between intro example and topics list; `services.onsite`: photo after question, then intro and list; `services.medical`: H2, question, intro, list, then photo.
  - Contact hero: three channels before conversation photo on mobile, with `.break-anywhere` on email.
- **Directory `<ul>` reset:** Browser defaults add left padding and top/bottom margins to `<ul>`. In `src/styles/home.css`, explicitly set `margin: 0; padding: 0; list-style: none;` on the `<ul data-moment="home-directory">` wrapping `<IndexRow />` so the `.split-rule` and grid columns align flush with the container.
- **Typography:** `h1`/`.t-h1`, `h2`/`.t-h2`, `h3`/`.t-h3`, `.t-principle`, `.t-question`, `.t-lead`, `.t-body`, `.t-note`, `.t-ui`, `.break-anywhere`, `.sr-only`
- **Dividers:** `.split-rule` (interrupted 1px rule; override `--split-at-tablet` / `--split-at-desktop` if a split differs from 50%), `.rule` (continuous 1px rule)
- **Semantic lists:**
  - Method steps (`home.method.steps`): `<ol class="list-steps">` (unnumbered ordered list, no printed numbers).
  - Service activities (`items`): `<ul class="list-activities">` (rust-dash list) or `<ul class="list-ruled">` (for `services.classroom` topics separated by hairlines).
  - Principles (`about.vision.lines`) and values (`about.values.items`): `<dl class="definition-list">` with `<div class="definition-list__item"><dt>...</dt><dd>...</dd></div>`.
  - Training items (`about.training.items`) and privacy items (`contact.privacy.items`): semantic list or stacked articles with `<h3>` and `<p>` separated by hairlines (all open and printable, no accordions or invented dates).
  - Authorized testimonials (`home.voices.entries`): `<ul class="voice-list">` -> `<li class="voice-item"><blockquote class="voice-quote"><p class="voice-quote__text">...</p><footer class="voice-quote__attribution">...</footer></blockquote></li>` (never rendered when `entries.length === 0`).
- **FAQ disclosure markup (`services.faq`):**
  - Use independent native `<details class="faq-item">` elements (do **not** set a shared `name` attribute so opening one answer leaves others unchanged, and do **not** animate height).
  - Wrap the plus and minus icons inside `<span class="faq-item__icon faq-item__icon--plus" aria-hidden="true"><Icon name="plus" /></span>` and `<span class="faq-item__icon faq-item__icon--minus" aria-hidden="true"><Icon name="minus" /></span>` inside `<summary class="faq-item__summary">`. Put the answer inside `<div class="faq-item__body"><p>...</p></div>`.

### 6. Motion Hooks

All animations, transitions, smooth scrolling, and hover/press transforms are progressively enhanced and gated behind `html[data-motion="enhanced"]` (set by `src/scripts/moments.ts`) and `@media (prefers-reduced-motion: no-preference)`. With JavaScript disabled, required APIs unavailable, or `prefers-reduced-motion: reduce`, every element renders in its static final readable state with instant underline, focus, contact, and `:target` indicators.

1. **Page Hero Entrance (all pages):**
   - Put `data-entrance` on hero title and intro/text elements (`420ms`, `8px` rise, opacity `0.8 -> 1`, `backwards` fill).
   - Pass `entrance` prop to hero `<Action entrance ... />` (`70ms` delay, `300ms`, `backwards` fill so hover/press transforms continue working after entrance).
   - Pass `entrance` prop to hero `<Photo entrance ... />` (`620ms`, `1.025 -> 1` inside frame, `backwards` fill).
2. **Home Directory Moment:**
   - Put `data-moment="home-directory"` on the `<ul>` containing `<IndexRow index={i} ... />` items. `src/scripts/moments.ts` observes it once at `threshold: 0.25` (requiring `entry.intersectionRatio >= 0.25`) and reveals the `48px` rust stroke immediately after the split-rule gap with `70ms` stagger.
3. **About Vision Moment:**
   - Put `data-moment="about-vision"` on the `<dl>` or container of the three principles.
   - Put `data-moment-item` and `style={`--moment-index: ${i};`}` on each principle `<dt>`. `moments.ts` shifts them from `ink` to `rust` sequentially (`320ms`, `120ms` stagger) and keeps the final `rust` color.
4. **Services `:target` Moment:**
   - Give each service `<section>` the class `service-chapter`, `id={service.fragment}`, and `tabindex="-1"`.
   - Give its `<h2>` the class `service-chapter__heading`. Navigating to `#consulenza` / `#aula` / `#affiancamento` / `#studi-medici` draws a `64px` rust underline beneath the H2 in `380ms` when motion is enhanced (or shows it instantaneously without motion).
5. **Contacts Moment:**
   - Built into `<ContactLinks variant="contact" reply={contact.hero.reply} />`.

### 7. Testing, Acceptance Criteria & Viewport Reviews (Plan Sections 3.1–3.8)

- **CMS-resilient page tests (`tests/{home,about,services,contact}.test.ts`):**
  - Never hard-code initial editorial copy, exact list lengths (other than contractual fixed counts such as 3 method steps or 3 vision principles), or fixed image dimensions against production YAML.
  - Derive production assertions from validated content loaders (`getHomeContent()`, `getOrderedServices()`, etc.).
  - Use **isolated fixtures** for CMS-edit simulations (e.g., populated vs empty `home.voices.entries`, edited service titles keeping `#consulenza`/`#aula`/`#affiancamento`/`#studi-medici`, edited FAQ/list counts, multiple open `<details>`).
- **Non-negotiable guardrails:**
  - Zero hard-coded Italian strings in `.astro`, `.ts`, or `.css` files (including `aria-label`, `alt`, and CSS `content`).
  - Every fragment target (`#formazione`, `#consulenza`, `#aula`, `#affiancamento`, `#studi-medici`, `#privacy`) must have `tabindex="-1"` so programmatic/fragment focus works and inherits `scroll-margin-block-start: 24px`.
  - Do not add `public/CNAME`, trackers, forms, embeds, or external requests.
- **Page-specific acceptance & viewport reviews (`docs/plans/sito-plan.md` sections 3.1–3.8):**
  - Before marking a page ready for Astra's review (3.2 Home, 3.4 Chi sono, 3.6 Servizi, 3.8 Contatti), verify the page at **375px / 768px / 1440px** (plus 320px reflow), keyboard navigation, JavaScript disabled, and `prefers-reduced-motion: reduce`, against every acceptance criterion in its corresponding plan section:
    - **Home (3.1–3.2):** `portrait.jpg` hero with curls intact and eyes in upper third, `reception.jpg` without AC unit, no duplicate service titles, four directory links to stable service fragments, rust stroke after split-rule gap, zero trace of `home.voices` when empty.
    - **Chi sono (3.3–3.4):** `lecture.jpg` square framing intact, three vision pairs readable with ink-to-rust accent, `speaker.jpg` never enlarged above limit and aligned left without background box, training items faithful to `_source/content.md` with `#formazione` reachable and all text open/printable.
    - **Servizi (3.5–3.6):** four unique stable fragments (`#consulenza`, `#aula`, `#affiancamento`, `#studi-medici`) matching Home index order, `:target` H2 underline, cropped `consultation.jpg` (face + pen visible, no bottom bar), `workshop.jpg` inset <= 224 px, independent native FAQ disclosures usable without JS, no suggestion of medical procedures performed by Alice.
    - **Contatti (3.7–3.8):** `mailto:`, `tel:`, and `https://wa.me/` hrefs derived from `site.channels`, `reply` attached to email only (never WhatsApp), selectable contact values with email wrapping cleanly on narrow screens, cropped `conversation.jpg` (no side bars/bottom strip, <= 612 px even on wide phones), `#privacy` reachable from footer with provider link and rights email, zero forms or third-party preload.
