---
version: 1
slug: "src-app-site-page-tsx"
primary_target: "src/app/(site)/page.tsx"
related_targets: ["src/app/(site)/layout.tsx","src/app/(site)/calendar/page.tsx","src/app/(site)/studio/page.tsx","src/app/(site)/download/[token]/page.tsx","src/app/(site)/privacy/page.tsx"]
---

# Public site (home, calendar, studio, download, privacy)

Scope: all public routes under src/app/(site). Home is Persuade (with an embedded Operate tool); calendar, studio, download are Operate; privacy is Read.
Audience/job: agencies and designers building a client's 12-month occasions calendar; act = pick sector → get suggestions → brand in studio → download PDF.
Proof on hand: live occasion counts; the national occasions in the DB (drawn on the year planner); the real rendered calendar (CalendarDocument). Outputs today: wall PDF A4/A3 only. No testimonials, clients or stats beyond the DB counts.
Constraints: keep every data-testid, i18n key and behaviour; RTL first; 360px safe. New tokens live under the site-only `.yp` scope so the admin is unchanged.

## Direction contract

THESIS: The whole year at a glance is the interface: a twelve-month wall planner is the hero, the navigation spine and the shape of the results — refusing card grids sorted by score with no sense of time, and the single-month mock-up hero.
OWN-WORLD: Full-palette but soft-edged, taken from the Waves logo's rounded wave curves: white ground with large lavender planes (#F4EEF9) for the planner's month columns and panels, Waves purple #662D91 as the ink of marks and primary actions, Waves blue #3399D6 as the fill for «today» and the year-progress capsule, occasion kinds as small coloured dots (their own colours). Display: Rubik 600–700 (rounded terminals echoing the logo), body IBM Plex Sans Arabic. Dual-date typography is the type system: every date is a Gregorian numeral with its Hijri day beneath in smaller muted tabular figures. Pill capsules (999px) for chips and toggles, 16px-radius panels, 1px lines #E7E2EE, no heavy shadows except floating bars and dialogs.
STORY: The visitor sees the coming year as a wall planner with this year's national occasions already marked, understands Roznamah fills the year for them, picks sector/fields/audiences/uses, and gets suggestions laid out along the year — grouped by month, a year ribbon on top showing how many they added per month — then refines on a calendar that leads with the same year ribbon, brands it in the studio, and downloads.
FIRST VIEWPORT: Top: H1 (Rubik 700, 44–64px) + subtitle + stats + primary action «ابدأ بناء التقويم» → #plan, start-aligned, with the real printed page (HeroPreview: cover + month, CalendarDocument) compact at the end side of this row. Below it, still inside the first viewport on desktop: a full-width YEAR PLANNER — 12 month columns (month name, Hijri month range beneath, a vertical run of dot-marked occasions with truncated names, from the national occasions already loaded for the preview); on mobile a 3×4 grid of mini months with dots, tappable to reveal names. The planner is real data, not decoration.
SIGNATURE: Year ribbon. A 12-segment capsule ribbon appears in the plan builder results and at the top of the calendar: each month segment shows its occasion count as dot stacks; clicking a segment scrolls the results to that month group (home) or switches the calendar month (calendar). Results are grouped into month sections along the year instead of a flat score grid (score still shown per card; the add-all-high action and show-more keep working). Motion grammar: soft, continuous — dots ink in along the year (staggered 20ms, 300ms ease-out) when results arrive; month switches slide 16px in reading direction. Reduced motion: none.
FORM: grounded candidate 2 of 7 (the twelve-month wall year planner / Umm al-Qura almanac's dual-date notation). seed:79a66d61f6148154. Quality bar "Stripe, Canva, Linear".
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
