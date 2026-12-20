# Astra review #2 — Four pages

**Overall verdict — APPROVED WITH FIXES**

The creative direction survives implementation. The interview structure, expressive Newsreader questions, restrained colour palette and photographs of Alice at work give the site a recognisable identity. The Home directory and Chi sono principles are the strongest expressions of *A due voci*. Servizi needs tighter editorial pacing. Contatti needs a more considered mobile treatment.

## Page verdicts

| Page | Verdict | Assessment |
|---|---|---|
| Home | APPROVED WITH FIXES | Strong opening and distinctive directory. Refine the tablet closing action and mobile reception crop. |
| Chi sono | APPROVED | The most resolved page. Excellent photographic hierarchy, expressive principles and readable curriculum. Shared fixes still apply. |
| Servizi | APPROVED WITH FIXES | Correct architecture and useful variations between chapters. Desktop spacing becomes mechanical, and index interactions are incomplete. |
| Contatti | APPROVED WITH FIXES | Clear, direct and appropriately restrained. The broken email wrap at 375px compromises its primary purpose. |

## Required fixes

### Home owner

No page-local functional defects. The tablet action and reception framing belong to shared components and media configuration.

### Chi sono owner

No required page-local changes. Preserve the existing composition and image limits.

### Servizi owner

1. **Minor — `src/styles/services.css:17–35`** — The four local index links thicken their underline, but the downward arrows remain stationary. Add the prescribed 3px downward movement with the 160ms interaction curve, gated by enhanced motion, `no-preference` and a fine hover pointer. Preserve instant keyboard feedback and static reduced-motion states.

2. **Minor — `src/styles/services.css:134–138`** — Applying an unrestricted `100svh` minimum to every chapter produces excessive empty space around short compositions. At 1440×900, the classroom content occupies approximately 467px, with over 210px above and below. Let the classroom chapter use its natural height with the prescribed 96px sectional padding, or distribute the excess through its composition. Cap viewport-derived minimum heights on taller displays. Preserve the current image limits and mobile order.

3. **Minor — `tests/services.test.ts:23–33,77–99`** — The tests establish valid fragment markup and independent disclosure markup, but do not exercise history navigation or actually open multiple answers. Complete the outstanding 3.5 behavioural verification with browser coverage for direct hashes, Home-to-service navigation, Back/Forward, simultaneous FAQ expansion and independent closing.

### Contatti owner

4. **Major — `src/styles/contact.css:1–11`, `src/pages/contatti/index.astro:19`** — At 375px the primary address breaks into `alicementa81@gmail.c` and `om`. This looks like a damaged address. Coordinate with the shared owner on fix 5. Retain the 30px contact typography and selectable text. Verify 320, 375 and 390px, including longer CMS addresses and zoom.

### Shared owners

5. **Major — Contatti — `src/components/ContactLinks.astro:41–44,147–165`** — Emergency wrapping is the only email break strategy. Insert a semantic `<wbr>` immediately after the `@` in the displayed address, derived from the validated CMS value. Keep the original `mailto:` unchanged, allow emergency wrapping within exceptionally long segments and prevent the arrow from shrinking. Verify that copying the address introduces no characters.

6. **Major — All pages — `src/scripts/menu.ts:13–20,54–59`** — Enhancement hides the fallback navigation before `matchMedia` is checked and event listeners are installed. I reproduced an exception with that API unavailable, leaving an enhanced header with an inert menu. Check required APIs and controls first, install listeners, then expose the toggle and set `data-menu-enhanced`. Retain the in-flow navigation whenever initialisation fails.

7. **Minor — All pages — `src/layouts/SiteLayout.astro:24–28`, `src/styles/base.css:65–72,213–217`** — `#top` lacks the specified `tabindex="-1"` and the skip destination explicitly suppresses its focus outline. Make `#top` focusable and provide a visible keyboard destination indicator for `main` and full-width fragment sections, positioned inside the viewport. Verify that subsequent Tab navigation starts at the intended destination.

8. **Minor — Home — `src/components/Action.astro:58–84`, `src/components/Closing.astro:55–64`** — At 768px the inverse closing button wraps with a left-aligned orphaned `succede`. Centre multiline labels and balance their wrapping. Prefer a single line where it fits through a small tablet-only adjustment to inline padding. Preserve the 5+3 grid and full-width mobile action.

9. **Minor — Home and Servizi — `src/components/IndexRow.astro:43–53`, `src/styles/base.css:331–359`** — Adjacent directory and FAQ targets currently have only a hairline between them. Provide the specified 8px separation between interactive hit areas while retaining the existing visual rhythm, continuous dividers, and minimum 56px FAQ target.

10. **Minor — Integration — `.gitignore:9`** — The page commit includes the new `.build-*/` exclusion outside the frozen ownership matrix. Have the integration owner explicitly retain or remove it in a separate housekeeping change. The plan checkbox edits are administrative. No frozen application component, content file, asset, script or shared stylesheet changed in this commit.

## Visual review

**Home.** At 1440 the opening ends exactly at 900px. The portrait balances the three-line headline, with complete curls and eyes in the upper third. The 768px landscape portrait works, and the 375px CTA and face are visible within the first screen. The method retains clear reading order at every width. Directory edges, interrupted rules and rust strokes align correctly. Empty testimonials leave no heading, divider or residual section.

**Chi sono.** The square lecture image preserves the projected title, gesture and jacket at all three widths. The principle rows have convincing baseline alignment and the rust typography earns its scale. The narrow figure remains within 104/128/160px. The five-line values heading at 768px is dense but intentional. All five training entries remain open, readable and faithful to `_source/content.md`. No invented qualification or date.

**Servizi.** The arch survives all crops, including the panoramic tablet treatment. The consultation photograph retains face and pen without the original bar. The classroom insert respects its 168/180/224px limits. The onsite and medical chapters provide genuine compositional variation. Mobile sequencing and list readability are good. The desktop classroom chapter is the weakest point in the site's rhythm. The medical copy consistently describes training and patient communication.

**Contatti.** Both participants remain visible without black bands or a white strip. The desktop photograph deliberately aligns with the channels, although the upper-right empty field is considerable. Tablet stacking works. At 375px every channel precedes the photograph, and the email wrap is the conspicuous defect. Privacy remains open and the absence of another closing invitation is correct.

**Shared system.** Header, logo, active navigation, footer, spacing scale and outer edges are consistent across all twelve captures. Rust closings on Home and Servizi, stone on Chi sono and paper-to-stone on Contatti establish the intended hierarchy. No generic card grids, unnecessary ornament or additional calls to action.

## Behaviour and editorial integrity

- All five YAML blocks match `copy.md` verbatim after line-ending normalisation. `.pages.yml` matches the content model. Production HTML contains the expected editorial fields, excluding the intentionally absent testimonial heading. No hard-coded public Italian copy found in page implementations.
- Each page has one H1, ordered headings, labelled sections, valid heading references, CMS-derived alt text, decorative SVGs and one high-priority hero photograph. No duplicate IDs found.
- Home and Servizi share the four correct ordered fragments. Training, services and privacy destinations have `tabindex="-1"` and the shared 24px scroll margin.
- Motion hooks, threshold, stagger, final states and CSS target underline match the specification. Mocked execution of the production script confirmed the 25% threshold, reduced-motion bypass and missing-observer fallback. The menu exception is covered by fix 6.
- FAQ markup uses independent, initially closed native disclosures with separate plus/minus wrappers. Answers are present in the initial HTML.
- Confirmed `mailto:alicementa81@gmail.com`, `tel:+393473096150` and `https://wa.me/393473096150`. The 24-hour promise belongs exclusively to email. No form, embed or third-party preload found.

## Creative refinements

- **Home mobile** — `src/lib/media.ts:176–199`. Trial a higher vertical focal point for the 3:2 reception crop, around 65–75% instead of 100%. The current image gives too much prominence to the floor and cuts through the upper niches. Preserve the original ceiling exclusion.
- **Contatti desktop** — Trial vertically centring the conversation photograph against the complete left composition while keeping its lower edge close to WhatsApp. Compare against the current version before adopting. Keep the complete photograph and 612px ceiling.

## Plan status

| Section | Tick now | Keep open |
|---|---|---|
| 3.2 | First checkbox, visual inspection | Second, keyboard, JS disabled and reduced motion |
| 3.4 | First checkbox, visual inspection | Second, live formation navigation, focus and reduced motion. Credentials verified |
| 3.6 | First checkbox, visual inspection | Second, live fragment navigation, focus and FAQ states |
| 3.8 | First checkbox, visual inspection | Second, keyboard and physical-phone destinations and footer privacy navigation |

The visual inspections are complete. Acceptance remains conditional on corrected captures and reinspection. The supplied green build and test results are acknowledged. This read-only review used existing production output, source inspection, screenshot measurements and mocked script execution. Live browser accessibility and physical-device interaction remain unverified.

**Proceed with parallel corrections. Hold final phase 3 acceptance until the required fixes and outstanding behavioural checks have been reviewed.**