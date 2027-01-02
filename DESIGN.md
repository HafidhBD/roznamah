---
name: Roznamah (رَزنامة)
description: The year as a typographic poster in Waves purple — one huge numeral and a month name carry each page.
colors:
  brand: "#662d91"
  brand-strong: "#4f2172"
  brand-soft: "#f4eef9"
  brand-wash: "#efe7f6"
  on-brand: "#ffffff"
  on-brand-muted: "#dccdea"
  on-brand-faint: "#b99ad2"
  brand-outline: "#9466bd"
  brand-rule: "rgb(255 255 255 / 0.2)"
  accent: "#3399d6"
  accent-ink: "#1f6fa8"
  bg: "#ffffff"
  surface: "#ffffff"
  bg-subtle: "#f6f3f9"
  ink: "#1a1523"
  ink-muted: "#5e5670"
  line: "#e6e1ec"
  line-strong: "#cbc2d7"
  admin-bg-subtle: "#faf9fb"
  admin-line: "#e9e5ef"
  admin-line-strong: "#d9d2e3"
  success: "#1f7a4d"
  success-soft: "#e9f6ef"
  warning: "#8a5a00"
  warning-soft: "#fdf3dc"
  danger: "#b42318"
  danger-soft: "#fdecea"
typography:
  poster:
    fontFamily: "Alexandria, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "88px"
    fontWeight: 900
    lineHeight: 1.05
    letterSpacing: "0em"
  display:
    fontFamily: "Alexandria, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "64px"
    fontWeight: 900
    lineHeight: 1.05
  headline:
    fontFamily: "Alexandria, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 900
    lineHeight: 1.1
  title:
    fontFamily: "Alexandria, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.35
  title-sm:
    fontFamily: "Alexandria, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 800
    lineHeight: 1.4
  numeral:
    fontFamily: "Alexandria, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "128px"
    fontWeight: 900
    lineHeight: 0.85
  label:
    fontFamily: "Alexandria, IBM Plex Sans Arabic, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
  body-lg:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.8
  body:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.7
  caption:
    fontFamily: "IBM Plex Sans Arabic, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sheet: "3px"
  tag: "3px"
  ctl: "6px"
  card: "6px"
  panel: "6px"
  admin-ctl: "8px"
  admin-card: "12px"
  admin-panel: "16px"
spacing:
  gutter: "16px"
  gutter-sm: "24px"
  band-y: "40px"
  band-y-md: "56px"
  section-y: "64px"
  section-y-md: "96px"
  rail: "160px"
components:
  band:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    padding: "56px 24px"
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    typography: "{typography.label}"
    rounded: "{rounded.ctl}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.brand-strong}"
  button-inverse:
    backgroundColor: "{colors.on-brand}"
    textColor: "{colors.brand}"
    typography: "{typography.label}"
    rounded: "{rounded.ctl}"
    padding: "0 28px"
    height: "52px"
  button-inverse-hover:
    backgroundColor: "{colors.brand-wash}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.ctl}"
    padding: "0 20px"
    height: "44px"
  button-secondary-hover:
    textColor: "{colors.brand}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
    padding: "0 14px"
    height: "40px"
  chip-selected:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
  option-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "12px 16px"
    height: "56px"
  option-card-selected:
    backgroundColor: "{colors.brand-wash}"
    textColor: "{colors.brand}"
  segmented-item-active:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    rounded: "{rounded.tag}"
    height: "36px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ctl}"
    padding: "0 12px"
    height: "44px"
  badge-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    rounded: "{rounded.tag}"
    padding: "2px 8px"
  badge-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    rounded: "{rounded.tag}"
    padding: "2px 8px"
  step-numeral:
    textColor: "{colors.brand}"
    typography: "{typography.numeral}"
  plan-bar:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    rounded: "{rounded.panel}"
    width: "560px"
  month-strip-active:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    height: "56px"
  modal-head:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    padding: "20px 24px"
  email-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.admin-panel}"
    padding: "32px 40px 40px"
    width: "560px"
  email-button:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-brand}"
    rounded: "{rounded.admin-ctl}"
    padding: "14px 28px"
---

# Design System: Roznamah (رَزنامة)

## Overview

**Creative North Star: "The Poster"** (الملصق)

The public site treats the visitor's year as an Arabic-Swiss typographic poster in Waves purple. Waves Purple is not an accent on white: it drenches whole regions (the home hero band, the title band at the top of the calendar, studio, privacy and download pages, every dialog head, the journey bar). Between the bands the working surfaces are plain white, structured by hard 1px violet-tinted rules instead of cards and shadows. Alexandria at 800–900 sets the display type at poster scale and every label and button at 500–600; IBM Plex Sans Arabic carries the reading text. Numerals are the ornament: the giant outlined «12» behind the hero's printed page (desktop only), the light 1–4 on the plan builder's cards, the rank column of the suggestions index, the month name set at 80px over the month grid.

The one object the site exists to show is still the real calendar, drawn by the print component (`CalendarDocument`) and set straight, as paper, on the purple field.

Arabic is the first reading direction; English is the same build mirrored through logical properties.

**Scope of the world.** The poster world lives under `.rz-poster`, a class only the site layout's `<body>` carries. The admin panel (its own root layout) and the transactional email keep the incumbent `:root` values — the same Waves palette and Readex / Plex pairing with 8/12/16px radii — so this world never reaches them. The printed calendar wears the customer's palette, not this one.

**Key Characteristics:**
- Committed colour: purple bands own whole regions; white working surfaces in between.
- Thmanyah Sans throughout: Light for display, Bold for headings and numerals, Regular and Medium for text and labels.
- Hard 1px rules (#e6e1ec, #cbc2d7) and 2px ink rules at the head of an index; no card shadows in flow.
- Small square radii: 6px controls and panels, 3px tags, chips and paper.
- Waves Blue only as a fill: the plan progress rule, the render progress bar, today's ring, the focus ring on purple.
- One orchestrated entrance on the home hero; 150ms colour changes everywhere else.

## Colors

### Primary
- **Waves Purple** (`brand`, #662d91): the bands, primary buttons, selected chips and segments, the active month in the strip, filled step numerals, rank numerals, fit bars, the current stage, text links.
- **Deep Waves Purple** (`brand-strong`): primary hover.
- **Lavender Wash** (`brand-wash`, #f1e7ee on the public site): a chosen option card, an added suggestion row, the selected calendar day, the studio preview field, inverse-button hover.
- **On-brand whites**: white for headings and numerals on purple; **Lavender White** (`on-brand-muted`, #dccdea, about 6:1 on purple) for secondary text on purple; **Outline Purple** (`brand-outline`) for the hero «12»; **Band Rule** (white 20%) for rules inside bands.

### Secondary
- **Waves Blue** (`accent`, #3399d6): a fill or ring only, never text.

### Neutral (site, under `.rz-poster`)
- **Paper White** (`bg`, `surface`): page ground, inputs, panels.
- **Mist** (`bg-subtle`, #f6f3f9): weekend and blank calendar cells, the plan builder's action strip, inset notes.
- **Aubergine Ink** (#1a1523) and **Dusk Muted** (#5e5670): text.
- **Rule** (`line`, #e6e1ec) and **Rule Strong** (`line-strong`, #cbc2d7): every border; Rule Strong outlines resting controls.

### Status
Forest / Mint (confirmed, saved), Amber / Cream (estimated), Brick / Blush (errors). On a purple band the save state uses a lit green, amber or white dot with lavender text instead.

### Named Rules
**The One Plum Rule.** The public site has one colour family, taken from the hero. Dark grounds (title bands, dialog heads, the journey bar, the closing band) are `--plum` (#3b1b34). What is chosen, linked or marked is `--brand`, there a step lighter (#5c2d54), with pale washes of the same hue. Every filled button is the hero's button (`--btn`, through `btn-fill` or `rz-glass-btn`), on white and on plum alike; the others are outlined. Waves Purple stays in the logo, the admin and the calendars' default colours. This replaces the purple described elsewhere in this file.

**The Drench Rule.** Colour is applied as a whole band, edge to edge, or as a solid selected state. Never scatter purple tints as decoration across white.

**The Mark, Not Text Rule.** Waves Blue is a fill or ring, never text. Text links are Waves Purple, underlined.

**The Admin Keeps Its Values Rule.** `:root` tokens are the admin's and the email's. New site values are either new token names or re-set under `.rz-poster`; a `:root` value never changes for the site's sake.

**The Literal Mail Rule.** Email clients do not read CSS custom properties, so emails carry one inline palette constant whose values are literal copies of the `:root` tokens (page `admin-bg-subtle`, card white, `admin-line`, ink, muted, Waves Purple, Link Blue). It is the only place token values are restated.

**The Customer Palette Rule.** The calendar document takes colour only from `--p`, `--s` and `--p-ink` on its root. The default calendar is Waves Purple with a warm gold secondary (#d8a54f); a first visit's hero preview uses Waves Purple and Waves Blue.

## Typography

**The site is set in Thmanyah Sans throughout**, in three voices: Light (300) for page titles and other display lines, Bold (700) for headings within a page and numerals, Regular and Medium for text and labels. Where the notes below name Alexandria, Plex or a 900 weight, this comes first.

**Display / label face:** Alexandria (500, 600, 800, 900, self-hosted from `@fontsource/alexandria`)
**Body face:** IBM Plex Sans Arabic (400, 500, 600)

Alexandria's geometric Arabic holds together at 88px and stays crisp at 13px, so one face carries both the poster and the controls; Plex is the even reading voice. Both cover Latin.

### Hierarchy
- **Poster** (900, 56 / 72 / 88px, line-height 1.05): the home H1 only, max 12ch.
- **Display** (900, 44 → 88px): page titles in the title bands, the closing band's route line «اختر ← عدّل ← حمّل», the month name (44 → 80px) with the year at 24 → 40px in purple.
- **Headline** (900, 32 → 56px): plan builder title, results title, download status title, privacy title.
- **Title** (800, 20–24px): step titles, privacy sections, dialog titles, list-view month heads (28 → 36px).
- **Title Small** (800, 15–18px): occasion titles in the index, day panel and list.
- **Numeral** (900, tabular): step numerals 56 → 128px, hero «12» 440px (hidden below 1024px), rank 28 → 36px, stats 40 → 48px, counts 26–40px.
- **Label** (Alexandria 500–600, 12–16px): buttons, chips, nav, field labels, hints, badges.
- **Body** (Plex 400, 15–17px, line-height 1.7–1.9): paragraphs; never below 15px for Arabic reading text. Form controls are 16px so phones do not zoom.

### Named Rules
**The Tabular Count Rule.** Every count, score, rank, date and step numeral is tabular and in Western digits.

**The Outline Numeral Rule.** Outlined numerals are drawn with `paint-order: stroke fill`, a fill in the ground colour and a stroke twice the visible width (`.rz-outline`, `.rz-outline-on-brand`, `.rz-outline-light`), because Alexandria's digits are built from overlapping contours that a plain text-stroke would reveal.

**The Balanced Heading Rule.** Site h1–h3 balance their lines, never inside `.rz-doc`.

## Layout

Short English month names are three letters everywhere (`en-US` short month: «Sep», never «Sept»).


One centred container: 1152px (`Container`), 760px for reading pages (`size="narrow"`: privacy, download status). Gutters 16px, 24px from 640px. The sticky white header is 64px with a 1px rule; anchors leave 88px.

Pages start with a full-bleed purple band directly under the header (`main` carries no padding; each page owns its rhythm). Home: hero band (min 80vh minus the header on desktop), the plan builder on white (64 → 96px padding), the closing band, then the footer with no gap. Calendar, studio, privacy and download: a title band (40 → 56px padding) then white content 32–40px below.

The plan builder is a rail layout: step numerals sit in a 64px (160px from 768px) start rail, step content beside them, steps divided by 1px rules. The suggestions index is one column of rows with a 2px ink rule at its head; from 1024px each row is a five-column grid (rank · title, kind, reasons · dates · fit · action).

Breakpoints: 480 (sector cards two-up), 640, 768 (desktop nav, bottom bar hidden), 1024 (hero two-column, studio split, index rows).

**The Mirror Rule.** Logical properties throughout. The hero «12» sits on the physical left in both directions and the sheet stack takes the side nearest the copy (`lg:justify-end lg:rtl:justify-start`), because an `inset-inline` on the LTR-forced numeral resolves against its own direction.

## Elevation & Depth

Flat by default. Depth comes from purple versus white and from rules. Shadows are reserved for things that are paper or float:
- **Paper** (`--shadow-paper`): printed sheets (hero, studio preview), the journey bar, dialogs.
- **Raised** stays defined for the admin only.
- Controls carry no contact shadow under `.rz-poster` (`--ctl-shadow: none`).

## Shapes

Square and small: 6px for buttons, inputs, alerts, option cards, panels and dialog corners; 3px for chips, tags, badges, segment items and paper sheets; 1–2px for colour swatches, kind markers and status dots (squares, not circles). Circles remain only for the today ring. Dashed borders mean "not settled": estimated occasions, the empty day, the logo drop zone.

## Components

### Bands (`.rz-band`)
Purple ground, white text. Inside a band: focus rings turn Waves Blue at 3px, selection inverts to white, rules are white 20%, buttons use `inverse` (white, purple text) or `outline-inverse`.

### Buttons
Alexandria 600; `sm` 36px, `md` 44px, `lg` 52px; 6px corners. Variants: `primary` (purple, deep purple on hover), `secondary` (white, Rule Strong border; purple border and text on hover), `ghost`, `inverse`, `outline-inverse`. Disabled 55%; loading shows a spinner and sets `aria-busy`.

### Chips
40px, 3px corners, full Rule Strong border, Alexandria 500. Selected chips are **solid purple with white text** and a check stroke. Multi-select via `aria-pressed`.

### Option Cards
6px, Rule Strong border; selected: Lavender Wash with a 2px purple frame (border plus inset ring).

### Segmented Control
A ruled 6px track; the active segment is solid purple with white text. Arrow keys follow direction.

### Toggle
A 44×24 square-cornered track (3px) with an 18px square knob; purple when on.

### Closing band
The approved footer artwork, rebuilt live (`ClosingBand`, `public/band`): plum with the hero's photographs sunk into it. At the start, the invitation («اختر قطاعك ومجالك») in Thmanyah Light with the glass button; in the middle, the two printed wall calendars; at the end, the Great Place To Work badge over the «الحي يحييك» and Waves marks. Text and button are never part of the picture. Below 64rem the three parts stack. The white colophon stays under it.

### Glass button (`.rz-glass-btn`)
For plum grounds only: a mauve gradient lit from below, 1px pale border, 12px corners, 56px high, regular weight. The shared Button's filled variants take the same look on the public site.

### The annual calendar's button
The first thing in the hero, over the other two and as wide as both: Waves' ready-made calendar with the year's main occasions (`src/lib/annual.ts`), downloaded in one press with no form. The same plum glass as the others, set apart by its size, its download icon and a second line that says what the file is. The file is the calendar document in Waves' own design, A4 for print, in the page's language; the worker prints it at start and again when the library's dates change. Until it exists the button is left out.

### Plan Builder (signature)
Two halves edge to edge (`Questions`, `LiveCalendar`): white at the start with the four questions, a pale plum (#f4edf2) at the end, so the calendar does not run into the dark hero above it, with the calendar the answers are making. The questions are one list between 1px rules. One is open under a 2px purple rule: a bold title, a hint, and its options in two columns read downward, each with a line icon (Lucide drawings kept in `icons.tsx`); a chosen one takes the Lavender Wash and a tick. The closed ones show the question small and the answer bold, with «تغيير», or «اختر» while unanswered; the whole row is the button. Choosing a sector opens the next question by itself after 380ms unless the visitor does something else or has already answered it. When a question opens, focus moves to its title.

The live calendar is a wall calendar's sheet: the wire, the month's own plum-washed photograph (`public/plan/month`), the month with its five best fitting days in plum circles, and their names. Under it, what the answers bring in words and the twelve months with their counts; pressing one turns the leaf (520ms). The year stands at the photograph's head on wide sheets and at its foot on phones and over the two portraits: nothing is written over a face or the flag. It stays on its month while answers change, so the days are seen to light up. Before any answer it shows the national and religious occasions. From 64rem it stays in view while the questions scroll; below, it follows them, and the count is repeated over the button.

### Phone hero, and the cost of motion
On phones the hero is re-set, not shrunk: the two big columns stand whole at the screen's edges, in front of the ribbon; the small ones, dimmed, look out from behind the year. Phones get the changing photographs and a short entrance in `opacity` and `transform` alone. Moving masks, blend modes, blurs and endless loops start at 768px, and every loop stops while the hero is off screen.

Pictures come in the size they are shown at (`-800`, `-1100`, `phone/`, `-strip`), and a changed picture that must show at once gets a new file name, because browsers keep the old one for a day. Fonts are WOFF2 in `public/fonts`; only the first screen's two weights are preloaded.

### Everything suggested is in
Asking for suggestions puts all of them in the calendar, and the visitor takes out what does not suit: each line's button reads «مضافة», and one button removes or adds all that the filter shows. Changes show at once and are saved behind the visitor. What was taken out stays out when suggestions are asked for again.

### Suggestions index
Rows, not cards, and no label above the title: purple rank numeral, Title Small occasion name, then a tag row led by the kind (square colour marker and kind name) followed by the reasons, minus any reason that only restates the kind, Gregorian date with confirmed/estimated badge and Hijri line, a square 6px fit bar with the score, and the add toggle (secondary "add", primary "added"). An added row takes the Lavender Wash.

### Journey Bar
A purple 560px bar (6px corners, Paper shadow), floating above the phone's bottom steps, in the same place on all three working stages: the way back at the start (an arrow, with its label from 640px), where you stand in the middle (the white tabular count at 26px with a lavender suffix; in the studio, the save state), and the one next action at the end as an inverse button. It is the only place the next step lives, so a stage never needs a second one. Hidden while the calendar is empty, except in the studio.

### Calendar
Title band with the count and an inverse "add occasion" button. A ruled month strip whose active month is a solid purple cell with its count. The month name at poster scale with the year in purple, square prev/next buttons. The grid: 6px outer corner, a 2px ink rule under the weekday row, Mist weekends and blanks, Alexandria day numerals, the Hijri day small at the end side, today ringed in Waves Blue, the selected day Lavender Wash with a 2px purple inset frame. Pills are 3px, white with a Rule Strong border and a square colour marker; estimated pills are dashed. The empty state is a giant outlined «0» between two rules. The list view sets each month as a Title head over a 2px ink rule with purple day numerals.

### Dialogs (`Modal`)
A purple head band (title in Alexandria 800, white; subtitle lavender; white close button) over a white body; Paper shadow; bottom sheet on phones.

### Studio
Title band; the save state and the download button live in the Journey Bar. Settings in one ruled panel of sections; the preview on a Lavender Wash field with the page as paper, square nav buttons and a chip row whose active page is solid purple.

### Download status
A title band holding a squared status mark, the status title and explanation; below, the blue render progress bar with three squared steps, or the file rows (purple file tile, Title Small name, the page count and size set in Alexandria 800 at 20–24px tabular purple, primary download), or the alert and "request again" button.

### Navigation
The header opens with the Waves mark, a hairline and the calendar's name in Thmanyah Bold, as one link home; between 768 and 1023px only the mark shows, to leave the stages room.

Header: white, 1px rule; the wordmark in purple, then the journey as the only navigation: four numbered stages (occasions, calendar, studio, download), each a 24px square numeral and a label. The current stage is a solid purple square under a 3px bar on the header rule; a stage behind you shows a tick in a purple outline once the calendar holds an occasion; a stage ahead is a ruled square in muted ink. From 1024px a short rule joins them, purple once passed. «ابدأ» shows only before the first occasion is added. Mobile: the same four stages along the bottom, numeral over label. Footer: a white colophon with the Waves logo, a vertical rule, the service line, privacy and language.

### Admin Panel
Unchanged by this world: the incumbent system on `:root` (Mist sidebar, 8/12/16px radii, Readex headings, raised sign-in card). Shared primitives read `--r-ctl`, `--r-card`, `--r-tag`, `--r-panel`, `--font-label-face` and `--ctl-shadow`, whose `:root` values are the admin's.

### Email
Tables, inline styles and the literal palette constant; Waves logo, Readex heading, one purple `bgcolor` table-cell button, raw link under a rule. Unchanged by this world.

### Calendar Document (print)
The photo template, in Waves' own colours, is the only one offered (modern and official stay in the code); out-of-month days quiet, cell line budgets measured in millimetres, never-clipped «+N» lines, grids sized to the month's weeks.

The photo template's cover is the supplied artwork (`public/calendar/photos/full/cover-2027.jpg`): plum cloth, the year woven with the ribbon; the calligraphy is drawn over it (`public/brand/alhay-yuhayik.svg`). Nothing of the customer's is added to it, only (when the calendar does not start in January) the range under the calligraphy, and the signature at the foot. For any other year `cover-blank.webp` carries the ribbon and that year.

The photo template's pictures are 2828×4000, 342 dots an inch on A4. The supplied ones were 1414×2000: landscapes had their fine detail restored, and photographs with people in them (February, June, September) and the writing on the flag were only enlarged, never redrawn. Logos in one colour are outlines.

The photo template prints every occasion of the month: the list takes the first of a fixed set of sizes (11pt down to 6pt) that holds it whole. A bilingual list sets the dates down the middle, the English titles from the left edge and the Arabic from the right, with a hairline between dates. In the modern and official ones, a month of more than eight occasions lists its titles alone, in three or four columns.

The signature closes every page: at the right edge of the foot «تصميم وإعداد» centred over the Waves logo (`WavesStamp`, 27mm wide in the photo template), and across from it, bottom left on the photo, Waves' accounts and site in one row with ringed icons (`WavesAccounts`, as linked from waves.sa and written as in its printed calendars). The photo darkens toward its foot so the row reads. On white footers the row stands beside the stamp.

### Component Conventions
**The Prop, Not Override Rule.** When a primitive needs a different look, add a prop (`variant`, `size`, `Container size="narrow"`), never a conflicting `className`.

**The Document Boundary Rule.** Site-wide element rules exclude `.rz-doc`.

## Motion

One authored moment: on the home hero the H1 clip-reveals upward, the lead, stats and actions rise 12px and fade in 80ms apart, and the printed sheet rises 24px (600–700ms, `cubic-bezier(0.16, 1, 0.3, 1)`), only under `prefers-reduced-motion: no-preference`. The live calendar's leaf falls into place over 520ms. Everything else is a 150ms colour transition. Reduced motion removes the entrance and makes transitions instant.

## Do's and Don'ts

### Do:
- **Do** drench whole regions in Waves Purple and keep working surfaces white with rules.
- **Do** set display type and numerals in Thmanyah Light at display scale.
- **Do** use `inverse` buttons and Waves Blue focus rings on purple.
- **Do** put new site tokens under `.rz-poster` or under new names.
- **Do** show the real calendar, straight, as paper.
- **Do** keep counts, ranks, dates and scores tabular.
- **Do** build email with tables, inline styles and the literal palette constant.

### Don't:
- **Don't** change a `:root` value for the site; the admin and email read it.
- **Don't** put a shadow on in-flow content; paper and floating bars only.
- **Don't** set text in Waves Blue.
- **Don't** add eyebrow labels above headings, gradient text, glass, or side-stripe borders.
- **Don't** draw outlined numerals with a bare text-stroke (overlap seams show).
- **Don't** let site rules reach inside `.rz-doc`, or apply the site palette to the calendar document.
- **Don't** mention or imply unbuilt outputs (ICS, Excel, social images, desk calendar).
