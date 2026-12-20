## Decision — keep Newsreader + DM Sans

The current pairing best balances professional authority, personal warmth and editorial character. It feels appropriate for someone who works equally comfortably in a beauty centre, a medical practice and a training room.

### Ranking

| Rank | Pairing | Assessment |
|---|---|---|
| **1** | **Newsreader + DM Sans** | The strongest balance. Confident serif, approachable body text, excellent Italian readability and a distinctive true italic for reflective questions. |
| **2** | **Fraunces + Instrument Sans** | More personality and warmth. Slightly too expressive for medical audiences. The mobile headline nearly exhausts the available width. |
| **3** | **Schibsted Grotesk** | Excellent professional credibility and small-screen clarity. Loses some humanity and weakens the distinction between explanatory text and reflective questions. |
| **4** | **Cormorant Garamond + DM Sans** | Elegant and sympathetic to the logo, but the delicate strokes make the hierarchy feel less authoritative, particularly on mobile. Leans towards luxury beauty. |
| **5** | **Instrument Serif + Instrument Sans** | Beautiful editorial character and efficient wrapping. The condensed proportions and tightly packed letters make longer Italian headings feel fragile. Too fashion-oriented for this positioning. |
| **6** | **Work Sans** | Friendly and legible, but comparatively generic. Wide metrics produce a four-line mobile headline and less economical body copy. |

### Why the current pairing wins

- **Desktop:** The three-line hero and three-line method heading have the best combination of presence and breathing room.
- **Mobile:** The headline retains its character across three lines, with all three audience choices comfortably visible.
- **Brand:** Newsreader lends Alice a recognisable voice. DM Sans keeps services, navigation and actions practical and accessible.
- **Italic questions:** Newsreader's true italic supports the design spec's central narrative device. This assessment is based on the typeface and implementation, since the screenshots don't show that treatment.

### Implementation

Keep the existing configuration unchanged.

- `src/styles/tokens.css` — retain both font stacks and all responsive sizes.
- `src/styles/base.css` — retain Newsreader 450, true italic 400 and DM Sans 400/500/600.
- Keep existing tracking, line heights, fallbacks and `font-display: swap`. No metric overrides are currently defined.
- **Maximum payload: 3 Latin WOFF2 files, 116.8 KiB combined**, verified against the local assets, comfortably within the 150 KiB budget.

**No additional pairing warrants testing.** Fraunces is the only alternative I would seriously consider if the brand deliberately moved towards a more expressive, beauty-led identity. For Alice's current positioning, Newsreader is the better choice.