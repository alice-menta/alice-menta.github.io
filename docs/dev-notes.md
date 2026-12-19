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
} from '../lib/content';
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
} from '../lib/routes';
```

- Routes: `home -> '/'`, `about -> '/chi-sono/'`, `services -> '/servizi/'`, `contact -> '/contatti/'`, `privacy -> '/contatti/#privacy'`.
- Fragments: `FRAGMENTS.top` (`'top'`), `FRAGMENTS.main` (`'main'`), `FRAGMENTS.training` (`'formazione'`), `FRAGMENTS.privacy` (`'privacy'`).
- Service fragments: `consulting -> 'consulenza'`, `classroom -> 'aula'`, `onsite -> 'affiancamento'`, `medical -> 'studi-medici'`.
- `getContactHrefs(site.channels)` returns `{ emailHref, phoneHref, whatsappHref, phoneE164, whatsappDigits }` (`mailto:alicementa81@gmail.com`, `tel:+393473096150`, `https://wa.me/393473096150`).

### 3. Rendering CMS Images (`src/components/Photo.astro` & `src/lib/media.ts`)

Never use raw `<img>` with `/media/...` paths and never import from `_source/`. Always pass the YAML `photo` object (`{ src, alt }`) and the prescribed `slot` to `<Photo />`:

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

`Photo.astro` props:
- `photo: PhotoData` — `{ src, alt }` from YAML
- `slot: PhotoSlot` — one of the 11 configured slots below
- `priority?: 'hero' | 'logo' | 'lazy'` — optional override (defaults per slot; only one image per page should be `'hero'`)
- `context?: { document?: string; field?: string }` — improves build error messages if an asset is missing/invalid
- `entrance?: boolean` — attaches `data-entrance-media` for the 620 ms `1.025 -> 1` hero entrance
- `decorative?: boolean` — sets `alt=""` and `aria-hidden="true"` if needed
- `class?: string` — extra wrapper classes

Configured `PhotoSlot` values (matching `docs/design/design-spec.md`):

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
| `conversation` | `contact.hero` | `contain` | max 612 px | `hero` |

`src/lib/media.ts` also exports `resolveMediaAsset`, `generateSocialCover` (1200×630 JPEG), `generateOptimizedPortrait`, `generateFaviconBuffer` (64×64 PNG on `#F4F4F4`), and `getFaviconHref` (`'/favicon.png'`).

### 4. Shared Layout & Components

| File | Props | Notes |
| --- | --- | --- |
| `src/layouts/SiteLayout.astro` | `page: PageKey`, `mainClass?: string` | Renders `<html lang="it">`, `<Head page={page} />`, skip link, `<Header />`, `<main id="main" tabindex="-1">`, `<Footer />`, and loads `menu.ts` + `moments.ts`. |
| `src/components/Head.astro` | `page: PageKey` | Automatically wired by `SiteLayout`. Emits exact SEO title/description, canonical, OG/Twitter 1200×630 cover, 64×64 PNG favicon, and JSON-LD (`Person` everywhere + 4 `Service` nodes on `services`). |
| `src/components/Action.astro` | `label: string`, `href?: string`, `variant?: 'primary' \| 'inverse' \| 'secondary'`, `icon?: 'arrow-right' \| 'arrow-up-right' \| 'arrow-down' \| 'none'`, `type?: 'button' \| 'submit' \| 'reset'`, `entrance?: boolean`, `external?: boolean`, `ariaLabel?: string`, `class?: string` | Renders `<a>` when `href` is set, `<button>` otherwise. Full-width on mobile for `primary`/`inverse`. |
| `src/components/Closing.astro` | `title: string`, `actionLabel: string`, `href: string`, `tone: 'rust' \| 'stone'`, `id?: string`, `headingId?: string`, `class?: string` | Use `tone="rust"` on Home and Services (links to `/contatti/`), `tone="stone"` on About (links to `/servizi/`). Omit on Contact. |
| `src/components/IndexRow.astro` | `question: string`, `title: string`, `href: string`, `index?: number`, `class?: string` | Single `<a>` wrapping question, service title, and right arrow inside an `<li>` with `.split-rule` and `.index-row__accent`. Wrap in a `<ul>` with `data-moment="home-directory"`. |
| `src/components/ContactLinks.astro` | `variant: 'footer' \| 'contact'`, `reply?: string`, `class?: string` | Renders `<address>` from `site.channels`. In `variant="contact"`, pass `reply={contact.hero.reply}` (rendered under email only) and includes the interactive bottom rule ("Momento Contatti"). |
| `src/components/Icon.astro` | `name: 'arrow-right' \| 'arrow-up-right' \| 'arrow-down' \| 'arrow-up' \| 'menu' \| 'close' \| 'plus' \| 'minus'`, `class?: string` | 20×20 inline SVG (`stroke-width="1.5"`, `currentColor`, `aria-hidden="true"`). |

### 5. Shared CSS Classes (`src/styles/{tokens,base,layout,motion}.css`)

- **Surfaces:** `.surface-paper`, `.surface-stone`, `.surface-brand`, `.surface-rust`
- **Sections & Grid:** `.section`, `.section--hero`, `.container`, `.grid` (4 / 8 / 12 columns), column helpers `.col-t-*` (tablet `>=768px`) and `.col-d-*` (desktop `>=1024px`), `.stack`, `.stack--action`
- **Typography:** `h1`/`.t-h1`, `h2`/`.t-h2`, `h3`/`.t-h3`, `.t-principle`, `.t-question`, `.t-lead`, `.t-body`, `.t-note`, `.t-ui`, `.break-anywhere`, `.sr-only`
- **Dividers:** `.split-rule` (interrupted 1px rule; override `--split-at-tablet` / `--split-at-desktop` if a split differs from 50%), `.rule` (continuous 1px rule)
- **Lists & Patterns:** `.list-activities` (rust-dash `<ul>`), `.list-steps` (unnumbered `<ol>`), `.list-ruled`, `.definition-list` + `.definition-list__item`, `.faq-list` + `details.faq-item` + `summary.faq-item__summary` + `.faq-item__icon--plus`/`.faq-item__icon--minus` + `.faq-item__body`, `.voice-list` + `.voice-item` + `blockquote.voice-quote` + `.voice-quote__text` + `.voice-quote__attribution`

### 6. Motion Hooks

All animations are progressively enhanced: with JavaScript disabled or `prefers-reduced-motion: reduce`, every element renders in its final readable state.

1. **Page Hero Entrance (all pages):**
   - Put `data-entrance` on hero title and intro/text elements (`420ms`, `8px` rise, opacity `0.8 -> 1`).
   - Pass `entrance` prop to hero `<Action entrance ... />` (`70ms` delay, `300ms`).
   - Pass `entrance` prop to hero `<Photo entrance ... />` (`620ms`, `1.025 -> 1` inside frame).
2. **Home Directory Moment:**
   - Put `data-moment="home-directory"` on the `<ul>` containing `<IndexRow index={i} ... />` items. `src/scripts/moments.ts` observes it once at `threshold: 0.25` and reveals the `48px` rust stroke with `70ms` stagger.
3. **About Vision Moment:**
   - Put `data-moment="about-vision"` on the `<dl>` or container of the three principles.
   - Put `data-moment-item` and `style={`--moment-index: ${i};`}` on each principle `<dt>` (`Sapere`, `Saper fare`, `Saper essere`). `moments.ts` shifts them from `ink` to `rust` sequentially (`320ms`, `120ms` stagger) and keeps the final `rust` color.
4. **Services `:target` Moment (pure CSS):**
   - Give each service `<section>` the class `service-chapter`, `id={service.fragment}`, and `tabindex="-1"`.
   - Give its `<h2>` the class `service-chapter__heading`. Navigating to `#consulenza` / `#aula` / `#affiancamento` / `#studi-medici` draws a `64px` rust underline beneath the H2 in `380ms`.
5. **Contacts Moment (pure CSS):**
   - Built into `<ContactLinks variant="contact" reply={contact.hero.reply} />`.

### 7. Non-Negotiable Guardrails for Phase 3

- Zero hard-coded Italian strings in `.astro`, `.ts`, or `.css` files (including `aria-label`, `alt`, and CSS `content`).
- Every fragment target (`#formazione`, `#consulenza`, `#aula`, `#affiancamento`, `#studi-medici`, `#privacy`) must have `tabindex="-1"` so programmatic/fragment focus works and inherits `scroll-margin-block-start: 24px`.
- Do not add `public/CNAME`, trackers, forms, embeds, or external requests.
