---
name: Roznamah (رَزنامة)
description: A calm, precise Arabic-first product site where a real print-ready calendar is the proof.
colors:
  brand: "#662d91"
  brand-strong: "#4f2172"
  brand-soft: "#f4eef9"
  on-brand: "#ffffff"
  accent: "#3399d6"
  accent-ink: "#1f6fa8"
  bg: "#ffffff"
  surface: "#ffffff"
  bg-subtle: "#faf9fb"
  ink: "#1a1523"
  ink-muted: "#5e5670"
  line: "#e9e5ef"
  line-strong: "#d9d2e3"
  success: "#1f7a4d"
  success-soft: "#e9f6ef"
  warning: "#8a5a00"
  warning-soft: "#fdf3dc"
  danger: "#b42318"
  danger-soft: "#fdecea"
  table: "#efedf3"
  table-edge: "#e6e2ec"
  site-mist: "#f6f5f9"
  site-line: "#dcd7e4"
  site-line-strong: "#c9c1d6"
  lavender-ink: "#cdb8e0"
typography:
  display:
    fontFamily: "Noto Kufi Arabic, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "60px"
    fontWeight: 700
    lineHeight: 1.12
  page-title:
    fontFamily: "Noto Kufi Arabic, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1.25
  slug:
    fontFamily: "IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.67
  headline:
    fontFamily: "Noto Kufi Arabic, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1.25
  title-lg:
    fontFamily: "Noto Kufi Arabic, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.3
  title:
    fontFamily: "Noto Kufi Arabic, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.4
  title-sm:
    fontFamily: "Noto Kufi Arabic, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.375
  body-lg:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.8
  body:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.43
  caption:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.33
rounded:
  sheet: "3px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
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
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.brand-strong}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  button-secondary-hover:
    textColor: "{colors.brand}"
  button-ghost:
    textColor: "{colors.brand}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.brand-soft}"
  button-sm:
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  chip-selected:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand}"
  option-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
    height: "56px"
  option-card-selected:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
  segmented-item-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    height: "36px"
  badge-brand:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-neutral:
    backgroundColor: "{colors.bg-subtle}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.card}"
  card-raised:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "{spacing.2xl}"
  step-number:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.brand}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    size: "28px"
  press-sheet:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sheet}"
    padding: "40px 56px 28px"
  control-panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "32px"
  slug-line:
    textColor: "{colors.ink-muted}"
    typography: "{typography.slug}"
  site-ground:
    backgroundColor: "{colors.table}"
  nav-link:
    textColor: "{colors.ink-muted}"
    typography: "{typography.body}"
    padding: "0 12px"
    height: "64px"
  nav-link-active:
    textColor: "{colors.ink}"
  admin-nav-item:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  admin-nav-item-active:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand}"
  table-head:
    backgroundColor: "{colors.bg-subtle}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.caption}"
    padding: "10px 16px"
  email-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.xl}"
    padding: "32px 40px 40px"
    width: "560px"
  email-button:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    rounded: "{rounded.md}"
    padding: "14px 28px"
  calendar-pill:
    backgroundColor: "{colors.bg-subtle}"
    textColor: "{colors.ink}"
    rounded: "5px"
    padding: "2px 6px"
---

# Design System: Roznamah (رَزنامة)

## Overview

**Creative North Star: "The Press Proof" (بروفة الطباعة).** The public site is a printer's light table. The ground is a cool violet-grey table (#EFEDF3, never cream); on it lie white sheets of paper with 3px corners and the Paper shadow. The visitor's own calendar, drawn by the same component that prints it, is imposed on those sheets, framed by crop marks just outside their corners and captioned by a slug line of real spec facts. Working surfaces that stand for a job on the press (the plan-builder form, the "how it works" ticket) are also white paper with the Paper shadow but carry no crop marks; settings panels, lists and rows are flat white panels with a hairline and 8px corners.

The signature is the **live proof**. On the home page from 1024px the plan builder runs in two columns: the steps and suggestions in the main column, and a sticky proof of one month page at the end side, rendered from the visitor's design and current draft. Adding an occasion turns the proof to that occasion's month and lands a registration mark on its day (600 ms). On phones the floating plan bar carries a small proof thumbnail of the same page.

Print motifs are rationed to three places: crop marks at sheet corners, slug lines, and the colour bar (solid and 40% tint patches of the four Waves inks closed by a registration target). Nothing else on the site wears them. The admin panel and the emails do not carry the world: the admin keeps the white-ground system, and every press-proof token is scoped to `.rz-site`, a class only the public layout's `<body>` carries.

Scene sentence: a designer at an agency desk in daylight, reviewing a client's calendar the way they would review a printer's proof, then sending it to press.

## Colors

Restrained but material: a tinted neutral ground, white paper, violet-tinted ink and hairlines, Waves Purple for action and selection, and the Waves inks only as marks.

### Primary
- **Waves Purple** (#662D91): the one primary action per area, selected borders and text, the step numbers, the colour bar's first ink.
- **Purple Pressed** (#4F2172): hover of the primary action.
- **Lavender Wash** (#F4EEF9): selected fills (chips, option cards, an added suggestion row, the current month in the strip).

### Secondary
- **Waves Blue** (#3399D6): a fill or mark only: the live dot beside "البروفة الحيّة", today's ring, the progress fill, the colour bar. Never text.
- **Link Blue** (#1F6FA8): text links.
- **Lavender Ink** (#CDB8E0): the fourth ink of the colour bar and the text selection colour.

### Neutral
- **Light Table** (#EFEDF3): the site ground (`--bg` inside `.rz-site`) and the header.
- **Table Edge** (#E6E2EC): the footer colophon and the segmented-control track.
- **Paper White** (#FFFFFF): sheets, panels, dialogs, inputs.
- **Site Mist** (#F6F5F9): weekend and out-of-month cells, docket strips, quiet wells inside white panels.
- **Aubergine Ink** (#1A1523): text; crop marks at 70%.
- **Dusk Muted** (#5E5670): secondary text, slug lines.
- **Site Hairline** (#DCD7E4) and **Site Hairline Strong** (#C9C1D6): borders on the table (the admin keeps #E9E5EF / #D9D2E3).

### Status
Success #1F7A4D on #E9F6EF, warning #8A5A00 on #FDF3DC, danger #B42318 on #FDECEA. An estimated date is always a warning tone or a dashed border.

### Named Rules
**The Mark, Not Text Rule.** Waves Blue is a fill or ring, never a text color. Any blue text is Link Blue.

**The Quiet Selection Rule.** A selected choice is Lavender Wash plus a Waves Purple border and text, never a solid purple fill. Solid purple is reserved for the primary action and an on toggle.

**The Tinted Neutral Rule.** Neutrals are violet-tinted. Pure grays appear only inside print thumbnails, which depict paper.

**The Scoped World Rule.** Press-proof values live under `.rz-site` or under new token names (`--table`, `--table-edge`, `--ink-lavender`, `--font-kufi`, `--ease-paper`). Existing `:root` token values are never changed, because the admin shares them.

**The Literal Mail Rule.** Email clients do not read CSS custom properties, so emails carry one inline palette constant whose values are literal copies of the tokens: page Mist, card Paper White, Hairline, Aubergine Ink, Dusk Muted, Waves Purple and Link Blue. It is the only place token values are restated; when a token changes, the constant changes with it, and email uses nothing outside those seven.

**The Customer Palette Rule.** The calendar document takes color only from three properties set on its root: the customer's primary (`--p`), secondary (`--s`) and a computed readable ink on the primary (`--p-ink`); occasion colors are passed per label the same way. Its tints are `color-mix` of those with white. A first visit previews the calendar in the Waves palette.

## Typography

**Display and headings: Noto Kufi Arabic** (600, 700), the Kufi of Saudi print, inside `.rz-site` through `--font-heading`. **UI and body: IBM Plex Sans Arabic** (400, 500, 600). Every count, date, score and slug is tabular Western digits. Outside `.rz-site` (the admin panel and the emails) headings keep Readex Pro, the `:root` value of `--font-heading`.

### Hierarchy
- **Display** (Kufi 700, 60px desktop / 48px tablet / 40px phone, line-height 1.12–1.2): the hero H1 only.
- **Page title** (Kufi 700, 40px / 30px phone): calendar, studio, privacy, download ticket (30px).
- **Section** (Kufi 700, 24–28px): suggestions, how it works.
- **Title** (Kufi 600–700, 15–18px): step titles, panel section titles, suggestion titles, dialog titles.
- **Body** (Plex 400, 15–17px, line-height 1.8 for Arabic paragraphs); lead lines 17–19px medium.
- **Slug** (Plex 400, 12px, tabular, Dusk Muted): spec facts outside a sheet.

### Named Rules
**The Readable Arabic Rule.** Arabic body text is never under 15px and paragraphs run at line-height 1.8.

**The Document Boundary Rule.** Site-wide element rules (heading balance and the like) exclude `.rz-doc`; the calendar document keeps its own faces.

## Layout

One container (max 72rem, 16px gutter on phones, 24px up). Home: the press sheet hero, then the plan builder (main column + 22rem sticky proof column from 1024px), then "how it works" as three columns divided by hairlines, ending 104px above the footer. Calendar and studio open with a Kufi page title and the primary action on the end side. Crop marks sit 4px (phones) or 6px outside a sheet's corners, and every sheet keeps enough gutter for them so phones never scroll sideways.

## Elevation & Depth

Two depths. **Paper** (0 1px 2px / 0 18px 40px -12px, ink-tinted) belongs to sheets: the hero sheet, imposed pages, the live proof, the calendar month sheet, the studio preview, dialogs, the download ticket, the privacy sheet. **Raised** belongs only to the floating plan bar. Panels and rows are flat with a hairline.

### Motion
One grammar. A sheet is laid on the table: it slides up 12px while its shadow grows from contact to Paper, 400ms on `cubic-bezier(0.16, 1, 0.3, 1)`, from an already-visible state (no fades, no bounce). Crop marks and registration targets ink in (stroke draws, 500ms). The live proof's registration mark pulses once on the added day (600ms). Under `prefers-reduced-motion` every one is instant.

## Shapes

3px corners for paper only (sheets, pages, dialogs on desktop, the ticket); 8px for controls and panels (buttons, inputs, chips, option cards, rows, the plan bar); 6px for tags and badges; full round only for dots, switches and today's ring.

## Components

### Press vocabulary (`src/components/site/press.tsx`)
- **Sheet:** white, 3px, Paper shadow, `CropMarks` outside its corners; `lay` adds the laying motion.
- **CropMarks:** four L-marks of 1px Aubergine Ink at 70%, 14px on phones and 22px up, offset just outside the corner.
- **Slug:** a 12px tabular line of facts set under a sheet (page "1 / 13", "A4 · 210×297 مم", a month's occasion count).
- **ColorBar:** eight 10px patches (Purple, Blue, Ink, Lavender Ink, each solid and at 40%) plus a registration target. Used in the hero slug, the footer colophon, the download docket and the job ticket.

### Buttons
Primary Waves Purple, 8px, 44px (`md`), 36px (`sm`) or 48px (`lg`, the hero CTA, the docket's send action, the ticket actions). Secondary: white with Hairline Strong, hover to a purple border and text. Ghost: purple text, Lavender Wash hover. Loading shows a spinner with `aria-busy`.

### Chips, option cards, segmented control, toggle
Chips and option cards are white with Hairline, selected in Lavender Wash with a purple border (cards add a 1px inset ring for a 2px edge). The segmented control's track is Table Edge with a white active segment. The toggle is a purple switch on a real checkbox.

### Navigation
Header on the Light Table with a hairline below: the Kufi wordmark «رَزنامة» in purple, a hairline divider, «من ويفز», nav links with a 2px purple underline on the current page, the language toggle and the «ابدأ» action. Phones get a white bottom bar with stroke icons. The footer is a Table Edge colophon: Waves logo, service line, colour bar, privacy link, language toggle.

### Home hero (press sheet)
One wide sheet: its head margin carries the Kufi H1 on the start side and the lead and body on the end side; its body imposes the real cover and the first busy month page side by side, untilted, with a dashed fold between them and a folio caption under each (phones impose the month alone at 0.24 scale and hide the body line); its foot margin carries the live counts and the CTA (on phones the CTA comes first, full width, so it clears the bottom bar in a 390×844 first viewport). Imposed pages are 0.38 scale on desktop (about 300px wide each). The slug under the sheet reads «إهداء من ويفز · A4 · 210×297 مم · نزف 3 مم · علامات قص» with the colour bar at the end.

### Plan builder and live proof (signature)
The steps sit on one white sheet (Paper shadow, 3px, no crop marks), divided by hairlines, each titled by a 28px outlined number box and a Kufi title. Suggestions are one list in a white panel: each row shows the kind, the Kufi title, dates with a confirmed/estimated badge and the Hijri date, the reasons, and on the end side the add toggle above the fit score, set as a plain Kufi number (no bar); an added row turns Lavender Wash. The live proof is a 0.36-scale month page inside crop marks; before the visitor adds anything it shows the national occasions the hero previews, then switches to their draft. It has with prev/next page buttons, a slug ("month · N this month · A4") and a one-line hint. The floating plan bar (white, 8px, Raised) shows the count and the calendar link, plus a 0.05-scale proof thumbnail below 1024px.

### How it works (job ticket)
One white sheet with a Site Mist head strip carrying the Kufi title and the colour bar. Three stations (choose, refine, download) each marked by a purple registration target on a dashed run line (across on desktop, down the start edge on phones). No numbered boxes.

### Calendar
The month strip and the month title sit on the table; the month grid is a sheet with crop marks and a slug (month · count · "n / 12"). Out-of-month and weekend cells are Site Mist; selected days Lavender Wash; today a Waves Blue ring; estimated pills dashed. The empty state is a blank proof sheet with a drawn empty month and one primary action. The day panel and custom form are dialogs; the day panel shows its suggestions heading only while loading, on error, or when there are suggestions.

### Dialogs and the download docket
A dialog is a sheet: white, 3px corners on desktop (8px top corners as a bottom sheet on phones), Paper shadow, laid in with the sheet motion over a 45% ink scrim. Height is capped at 88dvh and the scroll body pads for the bottom safe area. The download dialog adds a docket strip (Site Mist) with the colour bar and "A4 · A3" above its Kufi title.

### Studio
Settings in one flat white panel divided by hairlines (the route loads every face the font picker samples: Plex, Tajawal, Cairo, Readex, Noto Kufi); the preview stands on the table as a sheet with crop marks, the page chips below, and a slug "n / 13 · A4 عمودي · 210×297 مم".

### Download page (job ticket)
A sheet with crop marks whose head strip carries the colour bar and "A4 · A3 · PDF"; inside, the status header, the progress and the three steps (preparing), the files list (ready), or the warning/danger alert and "request again" (expired, failed); not found sets its message as a plain centred paragraph, with no box inside the sheet. Text links on the site are Waves Purple and underlined.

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
- **Do** use Waves Purple for the one primary action per area and for selected borders and text; use Lavender Wash for selected fills.
- **Do** put output on paper (white Sheet, 3px, Paper shadow, crop marks) and tools on flat white panels with a hairline and 8px corners.
- **Do** keep print marks to sheet corners, slug lines and the colour bar.
- **Do** use Noto Kufi Arabic for site headings and Plex Sans Arabic for every control and paragraph.
- **Do** scope press-proof tokens to `.rz-site` or new token names; leave existing `:root` values for the admin.
- **Do** set counts, scores and dates in tabular Western digits.
- **Do** build direction with logical properties and give any physical transform an RTL counterpart.
- **Do** show the real calendar, rendered by the print component, wherever the product is being shown.
- **Do** use the shared focus ring (2px Waves Purple, 2px offset; inset inside grids and bars) on every interactive element.
- **Do** add a prop to a ui primitive when it needs a different look.
- **Do** put every admin list in the shared scroll frame with a minimum table width, and show state with a Badge tone.
- **Do** build email with tables, inline styles, the literal palette constant and a `bgcolor` table-cell button.
- **Do** size print grids to the month's weeks and fit occasions to the cell line budget.

### Don't:
- **Don't** set text in Waves Blue; use Link Blue for links.
- **Don't** fill a selected chip or card with solid purple.
- **Don't** use pure gray neutrals on site surfaces.
- **Don't** put the Raised shadow on anything but the floating plan bar.
- **Don't** state a spec in a slug line that the product does not deliver (only A4/A3 wall PDF, 3mm bleed, crop marks).
- **Don't** use a cream or warm ground; the table is cool violet-grey.
- **Don't** pass a conflicting utility through `className` to override a primitive.
- **Don't** let site-wide heading or element rules reach inside `.rz-doc`.
- **Don't** apply the site palette to the calendar document; it wears the visitor's identity.
- **Don't** use the 3px corner for anything but paper sheets.
- **Don't** use CSS variables, flex or grid in email, or colors outside the email palette constant.
- **Don't** decorate out-of-month print days (hatching, rings, occasions) or print empty week rows.
