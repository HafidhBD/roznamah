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

THESIS: The category standard played straight — a calm, precise product site at the craft level of Stripe, Canva and Linear — refusing the themed-concept arrangements Waves declined and the bloated purple-SaaS template the site has today.
OWN-WORLD: White ground, purple-tinted neutrals (ink ~#1A1523, muted ~#5E5670, line ~#E9E5EF, bg-subtle ~#FAF9FB); Waves purple #662D91 for primary actions and selection, brand-soft ~#F4EEF9 for quiet selected states; Waves blue #3399D6 only as a fill/mark (today, live dot), accent-ink ~#1F6FA8 for text links; Readex Pro headings, IBM Plex Sans Arabic body; 8/12/16 radii, 1px lines, one layered raised shadow.
STORY: A designer sees a real print-ready calendar in the first viewport, trusts the Saudi-first dates, builds a plan in four numbered steps, refines on the calendar, brands it in the studio, and downloads a PDF by email.
FIRST VIEWPORT: Header (wordmark + «من ويفز», nav with active state, language, «ابدأ»). Hero: start side — Readex h1 40–56px, muted subtitle, one quiet stats line, primary CTA «ابدأ بناء التقويم» → #plan; end side — HeroPreview: real cover + first month page from the visitor's draft (or national occasions), 300px wide, month page overlapping with ≤4° tilt and raised shadow. Mobile stacks copy, CTA, then preview.
FORM: canon (standing exit), seed:56c8bc3b5753b04f — «التصميم المعتاد»; quality bar "Stripe, Canva, Linear".
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
