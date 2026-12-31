# LawCation Design System

## Colors (Pure White / Pure Black Minimalist)
- `#FFFFFF` — Light canvas; dark-mode primary ink and primary button fill.
- `#000000` — Dark canvas; light-mode primary ink and primary button fill.
- `#F5F5F5` — Light subtle surface (docket strip, active wash, redaction preview).
- `#111111` — Dark subtle surface (same role in dark mode).
- `#E5E5E5` (light) / `#262626` (dark) — Single `1px` structural hairline borders.
- `#525252` (light) / `#A3A3A3` (dark) — Secondary readable copy.

Functional semantic accents (text-paired only, used sparingly):
- Free human legal aid: `#0F5132` (dark: `#6EE7B7`).
- Deadlines and limits: `#991B1B` (dark: `#FCA5A5`).

## Typography
- Primary typeface: **Montserrat** (`400`, `500`, `600`, `700`) with native Indic script fallbacks for Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, and Malayalam.
- Pending licensed/clarified fonts: `[NEEDS: Historica commercial .woff2 file]` and `[NEEDS: Staberlin exact spelling or .woff2 file]`.
- Scale (sentence case, zero decorative all-caps eyebrows):
  - H1: `clamp(2rem, 4.4vw, 3.25rem)`, weight `700`, tracking `-0.03em`, leading `1.08`.
  - H2: `1.375rem–1.5rem`, weight `600`, tracking `-0.02em`.
  - H3 (forum name): `1.125rem–1.25rem`, weight `600`.
  - Body: `16px`, weight `400`, leading `1.6`.
  - Controls / metadata: `13px–14px`, weight `500–600`, tabular numerals on helplines, ranks, and counters.

## Spacing & Radius
- `4px` base spacing grid (`8 / 12 / 16 / 24 / 32 / 48 / 64px`).
- Interactive controls (buttons, inputs, language tiles, answer toggles): `6px` radius, `44px` minimum touch target.
- Content bands (follow-ups, ranked forums, checklists, legal aid): `0px` flat ledger rows divided by single `1px` horizontal hairlines.
- Zero drop shadows, zero blur headers, zero nested bordered cards inside cards.

## Memorable Product-Native Element
- **Filing Docket Strip**: a crisp monochrome acknowledgement slip showing real escalation paths (e.g., Bank Nodal Officer -> RBI Ombudsman 14448 -> Consumer Commission), live redaction tokens (`[PHONE REMOVED]`, `[AADHAAR REMOVED]`), and a compact `#1 / #2 / #3` jump index on results.
