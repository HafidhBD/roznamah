---
version: 1
slug: "src-app-site-page-tsx"
primary_target: "src/app/(site)/page.tsx"
related_targets: ["src/app/(site)/layout.tsx","src/app/(site)/calendar/page.tsx","src/app/(site)/studio/page.tsx","src/app/(site)/download/[token]/page.tsx","src/app/(site)/privacy/page.tsx"]
---

# Public site (home, calendar, studio, download, privacy)

Scope: all public routes under src/app/(site). Home is Persuade (with an embedded Operate tool); calendar, studio, download are Operate; privacy is Read.
Audience/job: agencies and designers building a client's 12-month occasions calendar; act = pick sector → get suggestions → brand in studio → download PDF.
Proof on hand: live occasion counts; the real rendered calendar (CalendarDocument). Outputs today: wall PDF A4/A3 only. No testimonials, clients or stats beyond the DB counts.
Constraints: keep every data-testid, i18n key and behaviour; RTL first; 360px safe.

## Direction contract

THESIS: Every screen is a printer's proof on a light table: the visitor's own calendar is imposed on a press sheet with crop marks and a slug line, and it is proofed live as they build — refusing the static hero mock-up that never changes and the card-grid builder beside it.
OWN-WORLD: Restrained-but-material: a cool violet-grey light-table ground (#EFEDF3, never cream) holding white sheets with 3px corners and the Paper shadow; crop marks (thin ink L-marks just outside sheet corners) and a registration colour bar reinterpreted in the Waves inks (purple #662D91, blue #3399D6, ink #1A1523, lavender #CDB8E0) as the brand signature; slug lines in small tabular type stating real spec facts only (A4 / A3, 210×297 mm, 3 mm bleed, crop marks, 12 months, start month). Display: Noto Kufi Arabic 700 (the Kufi of Saudi print), UI/body IBM Plex Sans Arabic, numerals tabular. 1px hairlines #DCD7E4; 8px radii for controls; selected state = lavender wash + purple border (quiet selection). Waves blue only as fill/mark.
STORY: The visitor sees a real proof sheet of a calendar (cover + month page imposed side by side) on the light table, understands it is print-ready, scrolls into the builder where a sticky live proof of the month page beside the steps fills with each occasion they add; then the calendar and studio sit on the same light table; the download dialog is a press docket ("send to press" with email), and the download page is a job ticket with status.
FIRST VIEWPORT: Light-table ground. One wide press sheet (white, crop marks at its four corners, slug line along its foot) spanning the container: its head margin carries the H1 (Noto Kufi 700, 40–60px) and subtitle; its body imposes the real cover and first busy month page side by side (HeroPreview, CalendarDocument, untilted, each ~260–300px wide with a fold/gutter line between); its foot margin carries the stats line and the primary action «ابدأ بناء التقويم» → #plan as a press instruction, plus the slug «A4 · 210×297 مم · نزف 3 مم · علامات قص». Mobile: the sheet narrows, the month page alone is imposed, H1 above it, CTA below it, all on the sheet.
SIGNATURE: Live proof. On home ≥1024px the plan builder runs in two columns: steps + results in the main column, a sticky proof of the month page at the end side rendered with the same CalendarDocument from the visitor's design and current draft events (assembleSnapshot, client side), switching to the month of the occasion most recently added and briefly marking it (a registration-mark pulse on that sheet, 600ms); on mobile the plan bar carries a small proof thumbnail. Motion grammar: sheets slide in like paper on a table (translateY 12px + shadow growth, 400ms expo-out), ink-in for marks; no bouncing. Reduced motion: instant.
FORM: grounded candidate 1 of 7 (printer's proof / press sheet), IMPECCABLE'S PICK (top-ranked grounded candidate; honest risk: print-proof motifs are a familiar designer trope and can read as costume if marks are overused — keep marks to sheet corners, slug lines and the colour bar). seed:79a66d61f6148154. Quality bar "Stripe, Canva, Linear".
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
