# Brand Guidelines for the Lead Magnet Collection

> **DRAFT v1.0 — pending Truth J Blue approval. Not for publication, sending or scheduling.**

These rules were applied to every asset. They restate the directive and the Voice Guide as recorded in Notion; they do not replace the founder's own brand documents.

## Palette
| Colour | Hex | Use |
|---|---|---|
| Imperial Blue | #081F3A | Covers, headings, table headers, call-out panels |
| Solar Gold | #C9A24D | Rules, kickers on dark, motif accents |
| Sacred White | #F5F7FA | Text on dark; page tint |
| Stone Gray | #8A8F98 | Secondary marks on dark |
| Veil Black | #0A0D14 | Body text on white |

Where gold or gray must appear as text on white, darker ink tints are used (kicker gold-ink, footer gray-ink) so contrast holds. Measured contrast ratios (all pass WCAG AA; minimum 5.48:1):
- Body headings (Imperial Blue on white): 16.57:1
- Body text (Veil Black on white): 19.43:1
- Cover text (Sacred White on Imperial Blue): 15.44:1
- Gold on Imperial Blue (cover accents): 6.91:1
- Gold-ink on white (kickers): 6.23:1
- Gray-ink on white (footers/fine print): 8.11:1
- Gold-ink on gold-tint (box titles): 5.48:1
- Gray-ink on tint (notes): 7.15:1
- Cover footer text: 8.85:1

## Typography
Libre Caslon Text (headings, quotations, body) and Inter (labels, tables, UI text). Both are SIL Open Font License; the fonts are embedded in every PDF and base64-embedded in the editable HTML.

## Editions
- **Digital** — 6 × 9 in, dark cover, comfortable on a phone, tagged PDF with a real heading outline, selectable text and an English language tag.
- **Print** — US Letter, white body, larger type, extra writing lines.

## Language rules
- Say **adventure**, never "journey" (the Voice Guide retires it). Automated scans fail the build if it appears in new copy.
- No fabricated quotes, testimonials, statistics or results. Where a statement rests on research, it is attributed and hedged.
- No income, health, cure, guarantee or outcome promises. Safety notes appear wherever content touches mental health.
- No prices, discounts or payment links are stated; the CTAs point to existing pages only.
- Scripture is quoted in the World English Bible (public domain) and attributed. The Voice Guide default is the BSB, which could not be retrieved; see Approval Register A-03.

## Imagery
Abstract geometric motifs only (rings, horizon, arc, bars, bridge and similar). **No crosses or crucifixes, no depiction of Jesus, no invented likenesses of any person.**

## Accessibility
Tagged PDFs with a title and language, logical reading order, selectable text, minimum body size suited to phones, no information carried by colour alone, no timed elements, and a plain-text manuscript (`03-Manuscript/*.md`) for every asset.

## Component vocabulary (build system)
`callout`, `reflect`, `try`, `note`, `warn`, `cta`, `fine`, `cols`, `card`, `write` (ruled lines), `rate` (1–5 rows), and `{{scr: Book C:V}}` scripture tokens. See `Build-System/README.md` for the build commands.

## Every asset carries
A visible "Release status: DRAFT v1.0 — pending Truth J Blue approval" line on its copyright page, a not-therapy / not-professional-advice notice, and a note on where Scripture comes from.
