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
Constraints: keep every data-testid, i18n key and behaviour; RTL first; 360px safe. Admin shares :root tokens, so the poster world lives under a site-only scope.

## Direction contract

THESIS: Roznamah's year as a typographic poster in Waves purple — one huge numeral and the month name carry each page, like an Arabic-Swiss poster — refusing the split-hero-plus-equal-step-cards template and the quiet purple-SaaS look it replaces.
OWN-WORLD: Committed colour: Waves purple #662D91 drenches whole regions (the hero band, the closing band, the studio/calendar title bands, the plan bar) — not accents on white; working surfaces are white with hard 1px ink-tinted rules (#E6E1EC) and violet-tinted ink #1A1523 / muted #5E5670; Waves blue #3399D6 only as a fill (today ring, progress fill, focus halo on purple). Display: Alexandria 800–900 at poster scale (up to ~6rem desktop, tight leading 1.0–1.1), Alexandria 500/600 for UI labels and buttons; body IBM Plex Sans Arabic. Small 6px radii, square chips with full borders, no card shadows on in-flow content, Paper shadow only on printed sheets and floating bars. Numerals tabular and big.
STORY: A designer reads a «قوِّم عامك بمناسباتك»-level promise on a purple field next to the real printed page, starts the plan, answers four steps whose giant numerals fill in as each is answered, gets a ranked list that reads like a poster's index (rank, fit bar, dates), refines on a calendar headed by a giant month name, brands it in the studio, and sends it to their inbox.
FIRST VIEWPORT: Full-bleed purple band (~80vh desktop, auto on mobile). Start side: H1 in Alexandria 900 white 56–88px, subtitle in lavender-tinted white, the DB stats as one line of big tabular numerals with labels, primary action = white button with purple text (the existing «خطّط تقويمك» copy, which the e2e contract pins) → #plan, secondary text link to the calendar. End side: the real HeroPreview month page (CalendarDocument) at ~340px wide, straight (no tilt), Paper shadow, with a giant outlined «12» numeral (lighter purple stroke, decorative, aria-hidden) set behind it; the real cover sits straight behind the month page. Mobile: band with headline + CTA, sheet below it, all within the band.
SIGNATURE: the builder's step numerals (1–4, they carry the sequence) are giant Alexandria outlines in a start-side rail that fill solid purple when that step has an answer; a slim blue progress rule under the plan header advances with them. Motion grammar: one orchestrated hero entrance (headline lines clip-reveal upward, sheet rises 24px and fades in, 600ms expo-out, staggered 80ms), numeral fill 220ms; everything else 150ms colour transitions. Reduced motion: no entrance, instant fills.
FORM: grounded candidate 4 of 7 (Arabic-Swiss typographic poster), assigned by the roll; seed:79a66d61f6148154. Quality bar "Stripe, Canva, Linear".
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
