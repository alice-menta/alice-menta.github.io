# Alice Menta — colour directions

All three palettes retain Newsreader, DM Sans and the seven existing colour roles. I verified the logo JPEG directly. **1,275 of 1,280 perimeter pixels are `#F4F4F4`**, so the header and favicon background should remain unchanged.

## 1. Sea Glass — recommended

Pale eucalyptus, deep jade and green-black ink give Alice a distinctive identity that connects skincare, personal consultation and professional expertise.

```css
:root {
  --color-paper: #F5FBF9;
  --color-stone: #DCEEE8;
  --color-brand-surface: #F4F4F4;
  --color-ink: #172D29;
  --color-muted: #495F59;
  --color-rust: #006855;
  --color-rust-deep: #004B3E;
}
```

## 2. Mineral Blue

Cool porcelain, mist blue and saturated marine blue emphasise precision and trust, particularly for medical-aesthetic practices and training companies.

```css
:root {
  --color-paper: #F7FAFE;
  --color-stone: #DFEAF5;
  --color-brand-surface: #F4F4F4;
  --color-ink: #172838;
  --color-muted: #4A5C6D;
  --color-rust: #155990;
  --color-rust-deep: #103E66;
}
```

## 3. Silver & Raspberry

Silver-grey surfaces, graphite typography and a cool raspberry accent create a more fashion-conscious, editorial beauty identity.

```css
:root {
  --color-paper: #FAFAFB;
  --color-stone: #E6E9EC;
  --color-brand-surface: #F4F4F4;
  --color-ink: #242529;
  --color-muted: #585B62;
  --color-rust: #A31755;
  --color-rust-deep: #77103D;
}
```

## Computed WCAG contrast

Each cell gives ratios against **paper / stone / brand-surface**, respectively, rounded to two decimals.

| Role | Sea Glass | Mineral Blue | Silver & Raspberry |
|---|---|---|---|
| Ink | 13.89 / 12.08 / 13.22 | 14.36 / 12.33 / 13.67 | 14.68 / 12.56 / 13.92 |
| Muted | 6.54 / 5.69 / 6.23 | 6.59 / 5.66 / 6.27 | 6.52 / 5.58 / 6.18 |
| Accent and focus | 6.44 / 5.60 / 6.14 | 7.01 / 6.02 / 6.67 | 7.16 / 6.13 / 6.79 |
| Deep accent | 9.66 / 8.40 / 9.20 | 10.54 / 9.05 / 10.03 | 10.45 / 8.95 / 9.91 |
| CTA text, default / hover | 6.44 / 9.66 | 7.01 / 10.54 | 7.16 / 10.45 |

**All three pass** the specified 4.5:1 text and 3:1 focus thresholds. The existing surface and target aliases resolve automatically.

## Provisional preference

**Sea Glass.** The jade complements Alice’s warm portrait and orange lecture jacket, while the pale green surfaces sit comfortably beside the reception’s architectural neutrals. It gives the three audiences a coherent identity, creates immediate separation from Aura Libris and makes a subtle connection to the name *Menta*.

## Colour literals outside `tokens.css`

| File and line | Required action |
|---|---|
| `src/lib/metadata.ts:4` | Replace `#F8F5F0` with the selected paper hex. |
| `src/lib/media.ts:11` | Keep `#F4F4F4` for favicon padding. |
| `docs/design/design-spec.md:62–68` | Update the six changed hex values, retaining line 64. Recalculate the summary at line 58. |

No further colour literals require changes. `Head.astro:51` consumes metadata, `media.ts:366` uses a full-bleed OG photograph, and `Icon.astro:24–25` uses `none` and `currentColor`. No scripts or tests hard-code palette colours. The repository remains untouched.