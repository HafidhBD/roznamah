---
name: Roznamah (رَزنامة)
description: The Year Planner — an Arabic-first wall planner where the whole year at a glance is the interface, and the real print-ready calendar is the proof.
world: The Year Planner (لوحة السنة)
colors:
  brand: "#662d91"
  brand-strong: "#4f2172"
  on-brand: "#ffffff"
  lav: "#f4eef9"
  lav-strong: "#e9dcf3"
  lav-ink: "#4f2172"
  today: "#3399d6"
  today-soft: "#e3f1fa"
  accent-ink: "#1f6fa8"
  bg: "#ffffff"
  surface: "#ffffff"
  bg-subtle: "#faf8fc"
  ink: "#1a1523"
  ink-muted: "#5e5670"
  ink-on-lav: "#5a4a6b"
  ink-on-lav-soft: "#6a5d7a"
  line: "#e7e2ee"
  line-strong: "#d8cfe4"
  line-lav: "#cdb9de"
  dot-idle: "#dccfe8"
  success: "#1f7a4d"
  success-soft: "#e9f6ef"
  warning: "#8a5a00"
  warning-soft: "#fdf3dc"
  danger: "#b42318"
  danger-soft: "#fdecea"
typography:
  display:
    fontFamily: "Rubik, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "62px"
    fontWeight: 700
    lineHeight: 1.08
  display-sm:
    fontFamily: "Rubik, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 700
    lineHeight: 1.08
  headline:
    fontFamily: "Rubik, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1.2
  title-lg:
    fontFamily: "Rubik, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Rubik, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.3
  title-sm:
    fontFamily: "Rubik, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.375
  date-numeral:
    fontFamily: "Rubik, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tnum"
  body-lg:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.8
  body:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  hijri-figure:
    fontFamily: "IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "tnum"
  micro:
    fontFamily: "IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "10px"
    fontWeight: 600
    lineHeight: 1
rounded:
  sheet: "3px"
  input: "12px"
  alert: "14px"
  card: "16px"
  plane: "24px"
  sheet-dialog: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  card: "20px"
  xl: "24px"
  2xl: "32px"
  section: "64px"
  section-lg: "96px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.brand-strong}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.lav}"
    textColor: "{colors.brand}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "40px"
  chip-selected:
    backgroundColor: "{colors.lav}"
    textColor: "{colors.brand}"
  option-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "12px 16px"
  option-card-selected:
    backgroundColor: "{colors.lav}"
    textColor: "{colors.brand}"
  input:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.input}"
    height: "44px"
  segmented:
    backgroundColor: "{colors.lav}"
    rounded: "{rounded.full}"
  year-ribbon:
    backgroundColor: "{colors.lav}"
    rounded: "{rounded.full}"
    height: "60px"
  year-ribbon-current:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
  planner-month:
    backgroundColor: "{colors.lav}"
    rounded: "{rounded.card}"
  plan-bar:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
---

# Design System: Roznamah (رَزنامة)

## Overview

**North star: the year on one wall.** The site is a twelve-month wall planner. The whole year at a glance is the interface: it is the home's first viewport (the coming year with its national and religious occasions already marked), the navigation spine (the Year Ribbon on the plan results and the calendar), and the shape of the results (suggestions laid out month by month, not a flat grid sorted by score). The real calendar, drawn by the print component, still sits beside the hero as the proof of the output.

The world is soft-edged and full-palette, taken from the Waves logo's rounded wave curves: a white ground with large lavender planes for month columns, panels and the footer; Waves Purple as the ink of marks and primary actions; Waves Blue as the fill for "today" and the plan bar's year capsule; occasion kinds as small dots in their own colours. Controls are pill capsules; panels have 16px corners; lines are 1px. Shadows are reserved for what floats (the plan bar, dialogs, the paper preview).

Scene: a designer at a desk in daylight, planning a client's year on a laptop, often checking it again on a phone. Light, calm, legible; Arabic first, English a true mirror.

The world lives under the `.yp` class that only the site layout puts on `<body>`. The admin never carries it, so it keeps the shared `:root` tokens and the 8px-corner look unchanged; primitives shared with the admin read their radii from variables (`--r-control`, `--r-input`, `--r-card`, `--r-alert`) whose fallbacks are the admin's values.

## Colors

### Primary
- **Waves Purple** `#662d91`: primary actions, marks, selected borders and text, the current Year Ribbon segment, the fit meter.
- **Deep Purple** `#4f2172`: primary hover; **Lavender Ink** `#4f2172` for strong text on lavender.

### Planes
- **Lavender** `#f4eef9`: the planner's month columns, panels (plan-builder footer, studio preview frame), selected chips and cards, the footer, segmented and nav capsules.
- **Lavender Strong** `#e9dcf3`: meter track, step rail, selection highlight.
- **Lavender line** `#cdb9de`: hover borders and dashed edges on lavender.

### Today
- **Waves Blue** `#3399d6`: a fill only: the today circle in the month grid (with ink text, 5.6:1), the today marker in the ribbon and planner, the plan bar's months capsule, the download progress bar.

### Neutral
White ground and surface, Aubergine Ink `#1a1523`, Dusk Muted `#5e5670`, Hairline `#e7e2ee`, Hairline Strong `#d8cfe4`, Mist `#faf8fc` (weekend cells). On lavender, secondary text is tinted from the plane: `#5a4a6b` and `#6a5d7a`, never gray.

### Status
Success, warning and danger pairs as before; warning marks estimated Hijri dates in badges.

### Named Rules
**The Mark, Not Text Rule.** Waves Blue is a fill or ring, never a text color. On the site, links are Waves Purple and underlined; Link Blue `#1f6fa8` survives only in the email palette constant.

**The Own-Colour Dot Rule.** An occasion is marked by a dot in its own catalogue colour. A confirmed date is a filled dot; an estimated (unannounced Hijri) date is a hollow ring of the same colour. The same grammar runs through the planner, the ribbon (filled = in your calendar, hollow = suggested), cards, the month grid and lists.

**The Quiet Selection Rule.** A chosen chip, option card or format is Lavender with a Waves Purple edge and text. Solid purple is reserved for the primary action, an added card's toggle, an on switch, the current page chip and the current Year Ribbon segment (a position, not a choice).

**The Scoped World Rule.** New values live under `.yp` or behind new token names. Never change a `:root` token in a way the admin would see.

**The Literal Mail Rule.** Email clients do not read CSS custom properties, so emails carry one inline palette constant whose values are literal copies of the root tokens: page Mist, card Paper White, Hairline, Aubergine Ink, Dusk Muted, Waves Purple and Link Blue. The `.yp` overrides do not reach email; when a root token changes, the constant changes with it.

**The Customer Palette Rule.** The calendar document takes color only from properties set on its root: the customer's primary (`--p`), secondary (`--s`) and computed ink (`--p-ink`); occasion colors are passed per label. The default calendar is Waves Purple with a warm gold secondary (#d8a54f).

## Typography

Display and headings: **Rubik** 600–700 (its rounded terminals echo the logo; it covers Arabic), self-hosted via `@fontsource/rubik` (500, 600, 700). Body and controls: **IBM Plex Sans Arabic** 400/500/600. Body is 15–17px with line-height 1.6–1.8; nothing a visitor reads is under 13px except the Hijri figures beneath dates (10–12px, tabular, muted) and ribbon counters.

### Dual-date notation
Dual-date typography is the type system. Every date is a Gregorian numeral in Rubik with its Umm al-Qura day beneath in smaller muted tabular figures (`DualDate`, sizes sm 13/10.5, md 17/10.5, lg 26/12). Every month label carries the Hijri months it spans beneath it («رجب – شعبان 1448»). Digits are Western and tabular everywhere.

### Hierarchy
Hero h1 44 → 56 → 58–62px; page h1 34–40px; section h2 28–34px; month group h3 20–22px; card titles 17px; planner month 14–15px.

## Layout
One 80rem (max-w-7xl) column with 16/24px gutters for every public page, so the planner's twelve columns have room (≈97px each at 1440). Home: hero row (copy start, compact paper preview end), then the full-width Year Planner inside the first desktop viewport; then the plan builder as a two-column block (sticky heading start, form panel end); results; How it works; footer. Calendar and studio keep the header edge (h1 aligns with the brand).

Minimum text size: Arabic labels are 13px or larger; only digit-only tabular figures (Hijri days, counters) go down to 12px.

Breakpoints: the planner is 12 columns from `lg`; below it, a 3×4 (4×3 from `sm`) grid of mini months with a detail panel. The Year Ribbon is 12-up from `md`, 6×2 below; it is sticky under the header on the plan results from `md` only.

## Elevation & Depth
Flat by default: 1px lines and lavender planes do the structure.
- **Float** `0 1px 2px rgb(58 22 86/.08), 0 10px 30px -6px rgb(58 22 86/.22)`: plan bar, dialogs and sheets, the download page card.
- **Paper** shadow: only real paper sheets (hero preview, studio preview).
- The current ribbon segment and the active nav/segmented pill carry a small offset shadow (`0 1px 3px` / `0 2px 8px -2px`).

## Shapes
Pills (9999px) for buttons, chips, toggles, nav, segmented controls, badges, the ribbon, the plan bar. 16px for cards, option cards and planner columns; 24px for large planes (studio frames, empty state); 12px for inputs and date blocks; 28px for the phone sheet's top corners; 3px only for paper sheets. Authored SVG only: the Roznamah mark is a rounded tile of 3×4 month dots with one blue "today" dot.

## Motion
Soft and continuous, from an already-visible default, only under `prefers-reduced-motion: no-preference`:
- Dots ink in along the year when results arrive (`yp-ink`: scale + fade, 300ms, `cubic-bezier(.22,1,.36,1)`, staggered 20ms by position).
- Planner entries and dialogs rise 8px (`yp-rise`, 360ms).
- A month switch slides 16px in reading direction (`yp-slide-next` / `yp-slide-prev`, 280ms; mirrored in RTL).
Reduced motion: nothing moves.

## Components

### Buttons
Pill. Primary Waves Purple → Deep Purple on hover. Secondary white with Hairline Strong border, hover Lavender with purple edge and text. Ghost purple text, Lavender hover. Loading shows a spinner, `aria-busy`, disabled.

### Chips
40px pill capsules with a leading circle that fills purple with a drawn check when selected (Lavender ground, purple border and text).

### Option Cards
16px corners; selected = Lavender, purple 1px border plus 1px inset ring.

### Inputs / Fields
12px corners, Hairline Strong border, purple focus ring; errors linked by `${id}-error`.

### Segmented Control / Toggle
Segmented: a Lavender capsule; the checked segment is a white pill with purple semibold text. Toggle: lavender-gray track, purple when on.

### Navigation
Header: the mark + Rubik wordmark (one link) and «من ويفز», a Lavender nav capsule whose current page is a white pill with purple text, a pill language toggle, a small primary «ابدأ». Phones: a solid white bottom bar; the current item's icon sits in a Lavender pill. Footer: a Lavender plane with the Waves logo, the tagline in Rubik, the service line, privacy link and language toggle.

### Year Planner (home)
Twelve Lavender month columns (empty months at 55% lavender), each: month name (Rubik), Hijri months beneath (13px, two lines reserved so every column aligns), then the month's days as a 7-column field of points directly under the header (occasion days in their colour, today blue; so an empty month still reads as a month), then up to three white entry tiles (DualDate sm, own-colour dot, two-line title) and «+N أخرى». All twelve columns end above the 900px fold at 1440 wide. The legend uses neutral dots: it explains filled (confirmed) against hollow (estimated); colour belongs to each occasion. Shows the visitor's own plan once it holds anything, else the national and religious occasions of the span. Phones: mini months (name, count, dots) as toggle buttons; the chosen month's occasions are read out below with DualDate md.

### Year Ribbon (signature)
A 12-segment Lavender capsule. Each segment: short month name and a stack of up to six 6px dots (filled = in the calendar, hollow = suggested), «+N» beyond. On plan results, picking a segment opens that month's section in full and scrolls to it; on the calendar the segments are the month strip (`strip-YYYY-MM`) and switch the month, or scroll to the month in list view. Current segment: solid purple with white dots. The studio's page pager uses the same vocabulary: one white capsule of 13 segments (cover + 12 months), each month with dots for the days holding occasions, the current page solid purple.

### Plan Builder
Two columns on desktop: the section heading and line (sticky) on the start side; a 16px-corner panel with four numbered steps (numbers in Lavender circles) and a Lavender footer band holding the start month and the primary «اقترح المناسبات».

### Recommendation Row
Suggestions are rows of their month's list (one 16px-corner bordered list per month, Hairline dividers), not a card grid. A row: the date once in dual-date notation (DualDate lg + short month, divided by a Hairline, no tile), then the title, one meta line (kind with its own-colour dot, the confirmed/estimated badge, the Hijri month and year; a range or second occurrence added there), reason pills (reasons that only restate the kind are dropped), then the fit score as a Rubik purple number with its label, and the add toggle. Added rows turn Lavender with a solid purple «مضافة».

Each month section's count pill counts every suggestion in that month, exactly as its ribbon segment does. Paging stays in score order (12 at a time, best first); a month's unrevealed suggestions show as a «اعرض N أخرى في هذا الشهر» row inside its section, which opens the month in place. «عرض المزيد» reveals the next 12 by score and scrolls the first newly revealed row into view.

### Floating Plan Bar
A white pill with the Float shadow: the count in Rubik purple, a 12-cell capsule where months holding occasions fill Waves Blue, and «عرض التقويم».

### Month Grid
16px-corner frame; Lavender weekday row; each day shows the numeral (Rubik) with its Hijri day beneath; today is a blue filled circle; selected is Lavender with a 2px purple inset; weekends Mist; blank cells carry a faint lavender hatch (site only, never in print). Occasion pills are Lavender capsules with an own-colour dot; estimated ones are dashed on white. Phones show dots instead of pills.

### Day Panel
The «suggested, not yet added» heading appears only when there are suggestions for that day.

### Dialogs
Centered 24px-corner card from `sm`, a bottom sheet with 28px top corners on phones; Float shadow; a Lavender round close button; Rubik title; the day panel's Hijri date sits in a Lavender capsule.

### Paper Preview
Real calendar pages rendered by the print component and scaled with a fixed transform: the hero shows a compact cover and month page (≈0.27 scale on desktop); the studio shows one page at a time in a Lavender frame with round prev/next buttons and the 13-segment page capsule described under Year Ribbon (the row fades at its end when it scrolls).

### Badges and Alerts
Badges are pills; alerts are 14px-corner tinted boxes with a round dismiss.

### Admin Panel
The workbench turned inward, Arabic and RTL only, on the same tokens and faces as the site.
- **Navigation:** sidebar links are 15px muted with an 18px stroke icon; hover goes ink on white; the current section is Lavender Wash with semibold Waves Purple text and 8px corners. On phones the same links form a 4-up grid of icon over 12px label.
- **Page header:** a Readex 28px title with an optional 15px muted line below; actions (a primary "new" button) sit on the end side, wrapping under the title when space runs out.
- **Tables:** every list sits in one scroll frame: positioned, horizontally scrollable, 12px corners, Hairline border, white. Each table sets its own minimum width (720px for the events list, 960px for the seven-column leads list; the shared class carries none, so the two never compete) so phones scroll the frame instead of crushing columns. The head row is Mist with 13px medium muted labels that never wrap; body rows are divided by Hairline and hover to Mist; secondary columns are muted, dates tabular and left-to-right; row actions are small ghost buttons on the end side.
- **Status:** state is always a Badge tone: success for active and confirmed, warning for estimated, danger for a missing date, brand for an override, neutral for inactive.
- **Row editors:** inline-edited lists (taxonomy) show one muted 13px column header row from 768px; below it each field carries its own 12px muted label, and the header disappears.
- **Overview:** four flat stat cards (two-up on phones) and flat work-list cards with a Hairline-divided head showing a tabular count. Empty lists are a dashed Hairline Strong 12px frame with centered muted text.
- **Sign-in:** a 400px raised card (16px corners) centered on Mist under the wordmark; the one raised surface in the admin.

### Email
One table layout serves the download, sign-in and lead emails: the Waves logo (28px tall), a Readex heading, muted paragraphs, one purple action, an optional note, and the raw link under a Hairline rule for clients that block the button. Direction and text alignment follow the language.
- **Button:** a bulletproof table-cell button: the cell carries the Waves Purple `bgcolor` attribute as well as the inline background, so Outlook paints it; the link inside is white 16px semibold with 14 by 28px padding and 8px corners.
- **Preheader:** a hidden first line (display none, zero height, colored like the page) sets the inbox preview.
- **Footer:** outside the card, centered 12px muted service line and an underlined muted privacy link.
- Light color scheme is declared; no dark-mode variant.

### Calendar Document (print)
The visitor's calendar, rendered for A4 and previewed on site. Two templates share the primitives: modern (a primary band, filled occasion pills) and official (a double-ruled frame, a ruled table, marked occasion lines).
- **Out-of-month days:** quiet, never decorated: the numeral drops to a pale violet-gray (#dcd8e4) at regular weight and carries no occasions; modern leaves the cell unfilled, official tints it 3% primary. No hatching, no extra rings.
- **Cell line budget:** each template has a measured millimeter budget for the space under the day numbers (less when the descriptions list and notes area are on). The layout fits whole labels to it: as many occasions as fit at one title line (plus one second-language line when bilingual), then spare height buys a second title line, then a second second-language line. What does not fit becomes a never-clipped «+N» line. A label is never cut in half.
- **Second language:** in bilingual mode the second-language title sits under the main title at 5.3pt, aligned with the main text, line-clamped to its budget and allowed to break anywhere rather than ellipsize.

### Component Conventions
**The Prop, Not Override Rule.** The class joiner concatenates without merging, and Tailwind resolves conflicts by stylesheet order, not by class order. A `className` passed to a primitive cannot reliably override a conflicting utility the primitive already sets. When a primitive needs a different look, add a prop (a variant, size or flag) to it; use `className` only for non-conflicting layout utilities such as width, margin or alignment.

**The Document Boundary Rule.** Site-wide element rules (heading wrap and anything like it) exclude `.rz-doc`. The calendar document carries the visitor's palette and type, renders on a print route with no site stylesheet, and its on-site previews must match the PDF line for line.

## Do's and Don'ts

### Do:
- **Do** show time: lay occasions along the year (planner, ribbon, month groups) rather than in flat lists.
- **Do** pair every date with its Hijri day (DualDate) and every month with its Hijri months.
- **Do** mark occasions with their own-colour dot; hollow for estimated.
- **Do** use pills for controls, 16px for panels, Lavender planes for structure.
- **Do** keep new tokens under `.yp`; let shared primitives read radii from variables with admin fallbacks.
- **Do** use Rubik for headings and numerals, Plex Sans Arabic for every control and paragraph.
- **Do** set counts, scores and dates in tabular Western digits.
- **Do** colour links Waves Purple (underlined); blue is fill-only (today, progress).
- **Do** build direction with logical properties and mirror physical motion in RTL.
- **Do** show the real calendar, rendered by the print component, wherever the product is being shown.
- **Do** use the shared focus ring (2px Waves Purple, 2px offset; inset inside grids and bars) on every interactive element.
- **Do** build email with tables, inline styles, the literal palette constant and a `bgcolor` table-cell button.
- **Do** size print grids to the month's weeks and fit occasions to the cell line budget.

### Don't:
- **Don't** set text in Waves Blue or Link Blue on the site; links are purple.
- **Don't** sort suggestions into a flat score grid with no sense of time.
- **Don't** put eyebrow labels above headings; the Waves gift line sits beside the hero action as a signature.
- **Don't** use shadows on in-flow cards; only floating bars, dialogs and paper.
- **Don't** change a `:root` token value the admin would see.
- **Don't** pass a conflicting utility through `className` to override a primitive.
- **Don't** let site-wide heading or element rules reach inside `.rz-doc`, or apply the site palette to the calendar document.
- **Don't** use the 3px corner for anything but paper sheets.
- **Don't** use CSS variables, flex or grid in email, or colors outside the email palette constant.
- **Don't** decorate out-of-month print days (hatching, rings, occasions) or print empty week rows.
- **Don't** present planned outputs (desk calendar, year-on-a-page, ICS, social images, Excel) as available.
