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
typography:
  display:
    fontFamily: "Readex Pro, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: 1.1
  headline:
    fontFamily: "Readex Pro, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1.25
  title-lg:
    fontFamily: "Readex Pro, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.3
  title:
    fontFamily: "Readex Pro, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.4
  title-sm:
    fontFamily: "Readex Pro, IBM Plex Sans Arabic, system-ui, sans-serif"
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
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    size: "28px"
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

**Creative North Star: "The Proof on the Desk"**

The site is a quiet, exact workbench laid around one object: the visitor's own calendar, drawn by the same component that prints it. Everything else steps back. White ground, purple-tinted neutrals, one brand purple that marks the action and the current choice, and hairline 1px lines doing the structural work. The category standard played straight, at the craft level of Stripe, Canva and Linear: no themed arrangement, no gradient SaaS dressing.

Density is medium and calm. Pages are a single column of generous blocks (64 to 96px apart on home), each block either flat on the page or, when it is the page's working surface or floats above the flow, lifted with one layered shadow. Arabic is the first reading direction; the English mirror is built from the same logical properties, so nothing is designed twice.

The only expressive gesture is the paper: printed sheets appear as real pages with a 3px corner, a hairline ring, a deep paper shadow and, in the hero, a 3 degree tilt that mirrors with direction.

The same system dresses four surfaces. The public site, the transactional emails and the Arabic-only admin panel all wear the Waves palette and the Readex / Plex pairing; the admin is the same workbench turned inward (a Mist sidebar, flat hairline tables), and email is the same white card on Mist, rebuilt in tables. The printed calendar is the exception by design: it wears the customer's palette and answers to the page, not the screen.

**Key Characteristics:**
- White ground, purple-tinted neutrals, a single brand purple for action and selection.
- Readex Pro for headings, IBM Plex Sans Arabic for everything else.
- 1px lines over fills; nested radii of 16, 12, 8 and 6px.
- One raised shadow for working and floating surfaces; one paper shadow for printed sheets.
- RTL-first, mirrored by logical properties; Western tabular digits for counts and dates.
- One system across site, email and admin; the printed calendar wears the customer's palette.

## Colors

A restrained purple-on-white palette: the brand purple and its soft tint carry all emphasis, the Waves blue appears only as a mark, and every neutral leans faintly violet.

### Primary
- **Waves Purple** (brand): primary buttons, the active nav underline, selected borders and text on chips and option cards, the fit meter fill, step numerals, the focus ring, the text caret and the wordmark.
- **Deep Waves Purple** (brand-strong): hover and pressed state of the primary button; selection text color.
- **Lavender Wash** (brand-soft): quiet selected states (selected chip, option card, added recommendation card, selected calendar day), ghost-button hover, step-number discs, text selection background.

### Secondary
- **Waves Blue** (accent): a fill or mark only, never text: the 2px ring around today's date and the secondary color of the Waves palette in the hero preview. It sits near 3.2:1 on white.
- **Link Blue** (accent-ink): inline text links (the privacy contact address), underlined with a 4px offset.

### Neutral
- **Paper White** (bg, surface): the page ground and every card, panel, input and header surface.
- **Mist** (bg-subtle): the footer band, weekend and empty calendar cells, the weekday header row, reason tags, the studio preview frame, info alerts, hover fill for neutral controls.
- **Aubergine Ink** (ink): headings, body text on interactive surfaces, active nav text. Long-form reading text on the privacy page sets ink at 85% opacity.
- **Dusk Muted** (ink-muted): subtitles, hints, captions, inactive nav, counts' labels, placeholder text.
- **Hairline** (line): every resting border, divider and ring.
- **Hairline Strong** (line-strong): secondary-button and input borders, hover borders on neutral controls, dashed borders for estimated or empty states.

### Status
- **Forest / Mint** (success, success-soft): confirmed dates, the "saved" dot.
- **Amber / Cream** (warning, warning-soft): estimated dates, the "saving" dot, an unset contact notice.
- **Brick / Blush** (danger, danger-soft): errors, invalid-field borders, failure alerts.

### Named Rules
**The Mark, Not Text Rule.** Waves Blue is a fill or ring, never a text color. Any blue text is Link Blue.

**The Quiet Selection Rule.** A selected choice is Lavender Wash plus a Waves Purple border and text, never a solid purple fill. Solid purple is reserved for the primary action and an on toggle.

**The Tinted Neutral Rule.** Neutrals are violet-tinted (Aubergine Ink, Dusk Muted, Hairline, Mist). Pure grays appear only inside miniature print thumbnails, which depict paper.

**The Literal Mail Rule.** Email clients do not read CSS custom properties, so emails carry one inline palette constant whose values are literal copies of the tokens: page Mist, card Paper White, Hairline, Aubergine Ink, Dusk Muted, Waves Purple and Link Blue. It is the only place token values are restated; when a token changes, the constant changes with it, and email uses nothing outside those seven.

**The Customer Palette Rule.** The calendar document takes color only from three properties set on its root: the customer's primary (`--p`), secondary (`--s`) and a computed readable ink on the primary (`--p-ink`); occasion colors are passed per label the same way. Its tints are `color-mix` of those with white. The default calendar is Waves Purple with a warm gold secondary (#d8a54f).

## Typography

**Display Font:** Readex Pro (600, 700), falling back to IBM Plex Sans Arabic
**Body Font:** IBM Plex Sans Arabic (400, 500, 600), falling back to system-ui
**Label/Mono Font:** system mono only for hex color inputs and download links

**Character:** Readex Pro gives headings a round, modern Arabic geometry with weight; Plex Sans Arabic is the even, legible working voice for every control and paragraph. Both cover Latin, so the English mirror keeps the same pairing.

### Hierarchy
- **Display** (700, 56px desktop, 48px tablet, 40px mobile, line-height 1.1 to 1.15): the home hero headline only, capped near 20ch and balanced.
- **Headline** (700, 36px desktop, 30px mobile): page titles on calendar, studio and privacy.
- **Title Large** (600, 24 to 28px): section headings such as "How it works", results heading, download status title.
- **Title** (600, 20px): subsections, privacy section heads, calendar month heading.
- **Title Small** (600, 18px; 17px on recommendation cards): plan-builder step titles, modal titles, step names.
- **Body Large** (400, 17px, line-height 1.8): long-form reading (privacy), kept to a 680px measure. The hero subtitle uses 17 to 19px at 1.625.
- **Body** (400 to 600, 15px): buttons, nav links, option-card titles, date lines.
- **Body Small** (400 to 600, 14px): chips, field labels (500), alerts, segmented controls, subtitles under page titles.
- **Caption** (400, 13px): field hints and errors, Hijri date lines.
- **Label** (500 to 600, 12px): badges, occasion-kind lines, mobile nav labels, weekday headers. 10 to 11px appears only inside calendar cells and pills.

Form controls set 16px text so mobile browsers do not zoom on focus.

In the admin, page titles are Readex 28px bold, card and section heads Readex 18px semibold, and overview stat numerals Readex 32px bold in tabular figures; table cells are 14px. In email, the heading is Readex 24px bold at 1.4 and paragraphs are 16px at 1.8 in Dusk Muted; font stacks fall back through Segoe UI, Tahoma and Geneva because web fonts rarely load in mail.

### Named Rules
**The Two Voices Rule.** Readex Pro is for headings, the wordmark, step numerals and the preview page label. Every button, label, chip and paragraph is Plex Sans Arabic.

**The Tabular Count Rule.** Every count, score, date numeral and step number uses tabular figures in Western digits, so numbers align and never jitter as they update.

**The Balanced Heading Rule.** Site headings (h1 to h3) balance their lines, but the rule must not reach inside the calendar document (`.rz-doc`): the print route loads no site stylesheet, and previews must wrap exactly like the PDF.

## Layout

A single centered column. The default container is 1152px wide; the studio uses 1280px. Gutters are 16px on mobile and 24px from 640px. The sticky header is 64px tall, and anchor scrolling leaves 88px of padding for it.

Main content sits 32px below the header (48px from 768px). Home stacks hero, plan builder and "How it works" with 64px between them (96px from 768px). Inside panels, the rhythm is 8, 12, 16 and 24px; card padding is 20px, the plan builder's padding is 20px on mobile and 32px from 768px, and its steps are separated by 28px of space and a hairline divider.

Responsive behavior follows the Tailwind steps: 480px (sector cards go two-up), 640px (row layouts for forms and headers), 768px (desktop nav replaces the bottom bar; how-it-works goes three-up; recommendation cards two-up) and 1024px (hero goes two-column with the preview on the end side; studio splits into a settings column and a sticky preview frame). On mobile, a fixed bottom navigation bar takes 64px plus the safe-area inset, and the floating plan bar sits above it.

**Admin.** From 768px a 240px sidebar sits sticky at full height on the start side, Mist with a Hairline end border: wordmark at top, section links, the signed-in address and sign-out at the foot. Below 768px the sidebar becomes a top band (Mist, Hairline bottom border) with the wordmark and sign-out in one row and the sections as a 4-up tab grid of icon over label. The main column pads 16px (40px from 768px), caps at 1152px and stacks blocks 24 to 32px apart.

**Email.** A full-width Mist table centers a 560px-max white card with 40px page padding (16px at the sides), 40px inner inline padding and 32px between logo and heading. No flex, no grid, no CSS variables: tables and inline styles only.

**Print.** Month grids lay out only the weeks the month needs (4 to 6): the template passes the count as `--weeks` and the grid repeats that many equal rows, so a page never ends in empty rows and each row gets the freed height.

**The Mirror Rule.** Layout uses logical properties only (start/end, inline-start, ms/me, ps/pe). Anything with a physical direction, such as the hero sheet tilt, declares its RTL counterpart.

## Elevation & Depth

Mostly flat, lifted by exception. Resting cards, the studio settings column, the month grid and lists rely on 1px Hairline borders and Mist fills for depth. Shadow is reserved for the page's main working surface and for anything that floats: the plan builder, the floating plan bar, modals, the download status card and the hero cover sheet. Printed-page replicas take a deeper paper shadow. Small controls carry a near-invisible 1px contact shadow.

### Shadow Vocabulary
- **Raised** (`0 1px 1px rgb(26 21 35 / 0.04), 0 2px 4px -1px rgb(26 21 35 / 0.06), 0 12px 28px -8px rgb(26 21 35 / 0.14)`): working surfaces and floating elements; always paired with the 16px radius and a Hairline border, except on paper sheets.
- **Paper** (`0 1px 2px rgb(26 21 35 / 0.08), 0 18px 40px -12px rgb(26 21 35 / 0.28)`): the tilted month sheet in the hero preview.
- **Contact** (`0 1px 2px rgb(26 21 35 / 0.12)`): the primary button and the active segment of a segmented control; the toggle knob uses the same at 0.25.

### Named Rules
**The Lift Means Float Rule.** Only a page's main working surface or something above the flow is raised. An ordinary card stays flat with a Hairline border.

**The Paper Rule.** A printed sheet is shown as paper: 3px corners, a black 5% hairline ring, white fill, Raised or Paper shadow. No other surface uses the 3px corner.

## Shapes

Gently rounded, nested by size. Outer panels and floating surfaces use 16px; cards inside them, option cards, the month grid and lists use 12px; controls (buttons, inputs, chips, alerts, the segmented track) use 8px; small tags, badges and segment items use 6px; calendar pills use 5px; paper sheets 3px. Circles are kept for status dots, occasion color dots, step-number discs, the today ring and toggles.

Email repeats the nesting: the card takes 16px, the button 8px.

Borders are always 1px. Dashed Hairline Strong borders mean "not settled yet": estimated occasions, empty states, the logo drop zone and the custom-occasion slot. A selected option card thickens its border to 2px with an inset 1px brand ring rather than changing its size.

## Components

Refined and restrained: every control is a hairline-bordered white shape that turns Lavender and purple when chosen.

### Buttons
- **Shape:** gently curved (8px), 44px tall (36px small), semibold.
- **Primary:** Waves Purple fill, white text, contact shadow, 20px inline padding (14px small).
- **Hover / Focus:** hover deepens to Deep Waves Purple over 150ms; focus shows a 2px Waves Purple outline at 2px offset. Disabled drops to 55% opacity. Loading shows a 14px spinner before the label and sets aria-busy.
- **Secondary:** white with a Hairline Strong border and ink text; hover turns border and text Waves Purple.
- **Ghost:** Waves Purple text, no border; hover fills Lavender Wash. Used for the "added" state of a recommendation toggle.
- Links that look like buttons use the same class function, so a link and a button are indistinguishable.

### Chips
- **Style:** 36px tall, 8px corners, white with a Hairline border, ink text, 14px.
- **State:** selected turns Lavender Wash with a Waves Purple border, semibold purple text and a leading check stroke; unselected hover shifts to Hairline Strong and Mist. Multi-select, exposed as pressed buttons.

### Option Cards
- **Style:** full-width, at least 56px tall, 12px corners, white with a Hairline border, 15px semibold title and optional 14px muted description.
- **State:** selected becomes Lavender Wash with a 2px brand border (border plus inset ring) and purple title. Used for sector, font and template choices; inside a radio group they expose aria-checked.

### Cards / Containers
- **Corner Style:** 12px flat, 16px raised.
- **Background:** Paper White; Mist for the studio preview frame and for inset notes.
- **Shadow Strategy:** flat by default; Raised only per the Lift Means Float Rule.
- **Border:** 1px Hairline always.
- **Internal Padding:** 20px cards, 20 to 32px raised panels.

### Inputs / Fields
- **Style:** 44px tall, 8px corners, white, 1px Hairline Strong border, 16px ink text, muted placeholder; hover darkens the border one step.
- **Focus:** border turns Waves Purple and the shared 2px focus outline appears.
- **Error / Disabled:** invalid fields take a Brick border; the error line below is 13px Brick with role alert, replacing the 13px muted hint. Labels are 14px medium ink above the control with a 6px gap.
- **Width:** the shared field look comes in two forms: the base (no width) for inline filter rows, where each control sets its own minimum width and the search box grows; and the full-width form for stacked form fields. Use the base form rather than overriding the full-width one.

### Segmented Control
A faint violet track (8px corners, 4px padding) holding equal-width 36px segments; the active segment is a white 6px-cornered chip with the contact shadow and ink text, inactive segments are muted. Arrow keys move the selection and respect direction.

### Toggle
A 40 by 24px track, violet-gray when off and Waves Purple when on, with a white 20px knob that slides along the inline axis. Built on a real checkbox with role switch; the label sits on the start side.

### Badges and Alerts
- **Badges:** 12px semibold on a soft tint with 6px corners: success for confirmed dates, warning for estimated, brand, neutral (Mist with a Hairline ring), danger.
- **Alerts:** 8px corners, 1px tinted border, soft fill, 14px text, optional dismiss cross drawn as an SVG stroke.

### Navigation
- **Header:** sticky, 64px, white at 95% with a light backdrop blur and a Hairline bottom border. Start side: the Readex wordmark in Waves Purple (22px bold) with a 12px muted "from Waves" line, then nav links. End side: language toggle (a small bordered button) and a small primary "Start" button from 768px.
- **Links:** 15px muted; hover goes ink; the current page is semibold ink with a 2px rounded Waves Purple underline sitting on the header's bottom border.
- **Mobile:** a fixed bottom bar of three equal columns, each a 24px stroke icon over a 12px label; the current page is Waves Purple with a slightly heavier stroke. The focus ring is drawn inside the cell.
- **Footer:** Mist band with a Hairline top border, the Waves logo, a muted service line, a privacy link and a second language toggle.

### Plan Builder (signature)
The raised working surface on home: four numbered steps, each a 28px Lavender disc holding a tabular purple numeral, an 18px Readex title and an optional muted hint, separated by Hairline dividers. Step one uses option cards, two to four use chips. A footer row holds the start-month select and the primary "suggest" action.

### Recommendation Card
A flat 12px card listing an occasion: a colored kind dot with a 12px muted kind label, a 17px Readex title, the Gregorian date with a confirmed/estimated badge, a muted Hijri line, Mist reason tags, and a 4px fit meter in Waves Purple with a tabular score. Added cards drop their border and fill with Lavender Wash; the toggle switches from secondary "add" to ghost "added".

### Floating Plan Bar
A 560px-max raised pill-card (16px corners) pinned above the mobile nav (bottom 16px on desktop) showing the tabular purple count and a small primary link to the calendar. While it shows, the footer grows by its height so it can scroll clear.

### Month Grid
A 12px-cornered, Hairline-bordered seven-column grid with a Mist weekday row. Day cells are buttons at least 68px tall (112px from 640px); weekends and empty cells are Mist; hover is Lavender at 60%; selected is Lavender Wash; today carries a 2px Waves Blue ring on the day numeral; the Hijri day sits small and muted on the end side. Occasions show as 5px-cornered Mist pills with a 6px color dot, dashed when estimated, collapsing to dots on mobile.

### Paper Preview
Real calendar pages rendered by the print component and scaled with a fixed transform: the hero overlaps a raised cover and a paper-shadowed month page tilted 3 degrees (mirrored in RTL); the studio shows one page at a time in a Mist frame with square prev/next buttons and month tabs.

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
- **Do** give every resting surface a 1px Hairline border and keep it flat; raise only the working surface or something floating, with the Raised shadow and 16px corners.
- **Do** nest radii 16 / 12 / 8 / 6px from panel to tag.
- **Do** use Readex Pro for headings and Plex Sans Arabic for every control and paragraph.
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
- **Don't** put the Raised shadow on an ordinary in-flow card.
- **Don't** pass a conflicting utility through `className` to override a primitive.
- **Don't** let site-wide heading or element rules reach inside `.rz-doc`.
- **Don't** apply the site palette to the calendar document; it wears the visitor's identity.
- **Don't** use the 3px corner for anything but paper sheets.
- **Don't** use CSS variables, flex or grid in email, or colors outside the email palette constant.
- **Don't** decorate out-of-month print days (hatching, rings, occasions) or print empty week rows.
