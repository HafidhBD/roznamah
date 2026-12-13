# Public Site Redesign (Phase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Roznamah's public pages (shell, home, calendar, studio, download, privacy) on a small in-repo design system in the Waves identity, at the craft level of Stripe, Canva and Linear, with no change in behaviour.

**Architecture:** Waves tokens go in Tailwind 4 `@theme` in `src/app/globals.css`, and the shared primitives go in `src/components/ui/`. Each page is rebuilt on those primitives and keeps every `data-testid`, i18n key and handler. The home hero renders the real `CalendarDocument` (server component) from the visitor's draft. With no draft, it renders seeded national occasions.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript, Drizzle/PostgreSQL, Vitest, Playwright. Fonts come from the `@fontsource` packages already installed.

**Spec:** `docs/superpowers/specs/2026-12-13-public-site-redesign-design.md` (Arabic). Product context: `PRODUCT.md`.

## Global Constraints

- Brand `#662D91`. Accent `#3399D6` is used only as a fill or mark, never as text and never with white text on it. Text links use `accent-ink` ≈ `#1F6FA8` (≥4.5:1). Never put purple and blue in one gradient.
- Focus ring on every control: `brand`, 2px wide, 2px offset.
- Headings use Readex Pro 600/700 (`@fontsource/readex-pro`). Body/UI uses IBM Plex Sans Arabic 400/500/600. Do not touch fonts inside `src/components/calendar-document/`.
- Radii: 8px for small controls, 12px for cards, 16px for large surfaces. No `rounded-3xl`. Containers: `max-w-6xl`, with `max-w-7xl` for the studio.
- Transitions are 150–200ms, on colour and shadow only, and are off under `prefers-reduced-motion`. No entrance animations.
- No new UI dependencies. No dark mode.
- Every existing `data-testid`, i18n key, route, API call and behaviour stays. All existing unit and e2e tests pass **unmodified**. New tests may be added.
- RTL and LTR: logical properties only (`ms-/me-/ps-/pe-/start/end`). No horizontal overflow at 360px.
- Body text contrast is ≥4.5:1.
- No invented claims. The only output available today is a **wall-calendar PDF, A4 or A3**. Never mention ICS, images, Excel, desk or yearly formats.
- No emoji anywhere in the public site UI. Each occasion keeps its own stored `color`, shown as a dot or edge on a neutral ground. `defaultDesign.primary` stays `#6d3df5`.
- The Waves logo sits only in the footer and the page-level "من ويفز". Inside calendar previews, Waves appears only through the existing stamp.
- Before writing code, read the matching guide in `node_modules/next/dist/docs/01-app/` (`AGENTS.md`). At minimum read the pages on `usePathname`, `Link`, and Server vs Client Components.
- The admin panel inherits the new tokens (colour only) and must stay readable. Its tests keep passing.

## Review Focus

1. **Long text at 360px**: long Arabic occasion titles, long organisation names and the long sector "شبه حكومي / شركات مملوكة للدولة" must wrap, never overflow or get clipped. Owner: Task 2 (overflow test on every public page in both languages).
2. **English/LTR mirror**: chevrons, the floating bar and the footer must mirror correctly, with no physical `left/right` left in the changed files. Owner: Task 2 (the overflow test runs in `en` too) and Task 8 (screenshots).
3. **First visit with no draft**: the hero still shows a real calendar built from national occasions, and the calendar empty state still links home. Owner: Task 3 (fresh-context hero test).
4. **Keyboard focus is visible** on chips, option cards, segmented controls, toggles and buttons. Owner: Task 1 (unit test on the focus classes) and Task 4 (e2e tab-focus test).
5. **Hero with the visitor's real identity**: an uploaded logo and the visitor's own colours appear in the hero preview. Owner: Task 3 (e2e: upload a logo in the studio, then go home and the hero shows the `<img>`).

---

### Task 1: Tokens, fonts, UI primitives, direction contract

**Files:**
- Modify: `src/app/globals.css`, `src/app/(site)/layout.tsx` (font imports only), `vitest.config.ts` (`include` also takes `tests/unit/**/*.test.tsx`)
- Create: `src/components/ui/{Button,Chip,OptionCard,SegmentedControl,Field,Toggle,Badge,Alert,Card,Container,cx}.tsx` (`cx.ts` for the class joiner), `src/components/ui/index.ts`
- Create: `.impeccable/surfaces/…` via `impeccable surface-brief write`
- Test: `tests/unit/ui.test.tsx`

**Interfaces:**
- Produces (all named exports from `@/components/ui`):
  - `cx(...c: (string | false | null | undefined)[]): string`
  - `Button(props: ButtonHTMLAttributes & { variant?: 'primary' | 'secondary' | 'ghost'; size?: 'sm' | 'md'; loading?: boolean })`. Renders `<button type="button">` by default. With `loading`, it adds `aria-busy="true"` and `disabled`.
  - `buttonClass(variant, size): string`, so a `next/link` `<Link>` can look like a button.
  - `Chip({ label, selected, onToggle, testId })` and `OptionCard({ title, description?, selected, onSelect, testId, children? })`. Both render `<button type="button" aria-pressed>`.
  - `SegmentedControl<T extends string>({ label, value, options: {value: T; label: string; testId?: string}[], onChange })`. Renders `role="radiogroup"`, with each option `role="radio"` and `aria-checked`.
  - `Field({ label, hint?, error?, id, children })`. Renders the label, the hint and an error `<p id={id+'-error'} role="alert">`.
  - `inputClass: string`
  - `Toggle({ label, checked, onChange, testId? })`
  - `Badge({ tone: 'neutral' | 'brand' | 'success' | 'warning' | 'danger', children })`
  - `Alert({ tone: 'danger' | 'warning' | 'info', children, onDismiss?, testId? })`. Renders `role="alert"`.
  - `Card` and `Container({ size?: 'default' | 'wide' })`
  - Tailwind colour utilities: `brand`, `brand-strong`, `brand-soft`, `accent`, `accent-ink`, `ink`, `muted`, `line`, `bg`, `bg-subtle`, `success`, `warning`, `danger`. Font utilities: `font-display` (Readex Pro) and `font-sans` (IBM Plex Sans Arabic). Shadow utility: `shadow-raised` (layered, Stripe-like).

- [ ] **Step 1: Record the direction contract.** Run `.claude/skills/impeccable/scripts/impeccable surface-brief read "src/app/(site)/page.tsx"`. Then write a brief with the six blocks from `.claude/skills/impeccable/reference/new-work.md` §5:
  - THESIS: category standard played straight.
  - OWN-WORLD: the §7 tokens.
  - STORY.
  - FIRST VIEWPORT: spec §8.2.1.
  - FORM: `seed: none (pinned)` followed by the quote "التصميم المعتاد … Stripe, Canva, Linear".
  - FINISH: the verbatim line.

  Pass related targets: calendar, studio, download, privacy and layout.
- [ ] **Step 2: Write the failing tests** in `tests/unit/ui.test.tsx`, using `renderToStaticMarkup` from `react-dom/server`:
  - `Button loading sets aria-busy and disabled`.
  - `Chip exposes aria-pressed`: assert both `"true"` and `"false"`.
  - `SegmentedControl renders radiogroup with one aria-checked="true"`.
  - `Field links error to the control id`: assert `id="x-error"` and `role="alert"`.
  - `focus ring on every interactive primitive`: the markup of Button, Chip, OptionCard and the SegmentedControl options contains `focus-visible:outline-brand`.
- [ ] **Step 3: Run them.** Run `npx vitest run tests/unit/ui.test.tsx`. Expected: FAIL (module not found).
- [ ] **Step 4: Implement the tokens and primitives.**
  - In `globals.css`, replace `:root`/`@theme inline` with the roles above. Keep the `--brand`/`--line`/`--ink-muted` variable names working, because the admin uses `text-brand`, `border-line` and `text-muted`.
  - Set `font-feature-settings`/`tabular-nums` on `.tabular`.
  - Add the `prefers-reduced-motion` reset.
  - In the layout, import `@fontsource/readex-pro/600.css` and `700.css`, plus `@fontsource/ibm-plex-sans-arabic/500.css`.
- [ ] **Step 5: Run the tests again.** Run `npx vitest run tests/unit/ui.test.tsx && npm run typecheck`. Expected: PASS.
- [ ] **Step 6: Commit** with the message `feat(ui): Waves design tokens and shared primitives`.

### Task 2: Site shell (header, mobile nav, footer)

**Files:**
- Modify: `src/app/(site)/layout.tsx`, `src/i18n/ar.ts`, `src/i18n/en.ts`
- Create: `src/components/site/{SiteHeader,NavLinks,MobileNav,SiteFooter}.tsx` (`NavLinks`/`MobileNav` are `'use client'` and use `usePathname`)
- Test: `tests/e2e/site-shell.spec.ts`

**Interfaces:**
- Consumes: `buttonClass`, `Container`, `cx` (Task 1).
- Produces: `NAV` items keep `nav-${id}` / `bottom-nav-${id}` test ids. The active link gets `aria-current="page"`. The footer is `<footer data-testid="site-footer">` and contains `<img data-testid="footer-waves-logo">`, a link `footer-privacy`, and its own language button `footer-lang-toggle`. The header CTA is `header-start` (`href="/#plan"`).
- New i18n keys (ar / en):
  - `nav.start`: «ابدأ» / "Start"
  - `brand.byWaves`: «من ويفز» / "by Waves"
  - `footer.service`: «رَزنامة خدمة مجانية من ويفز» / "Roznamah is a free service by Waves"
  - `footer.privacy`: «سياسة الخصوصية» / "Privacy policy"

- [ ] **Step 1: Write the failing tests.**
  - `active nav item is marked` (`/` → `nav-home` has `aria-current="page"`; `/calendar` → `nav-calendar`).
  - `footer shows Waves logo and privacy link` (`footer-privacy` → `/privacy`).
  - `no horizontal overflow at 360px on every public page in ar and en`: loop over `['/', '/calendar', '/studio', '/privacy']` × both languages, set the language via `lang-toggle`, and assert `scrollWidth === 360`.
  - `brand text is exact` (still `رَزنامة`; «من ويفز» sits outside `[data-testid=brand]`).
- [ ] **Step 2: Run them.** Run `npm run test:e2e -- site-shell`. Expected: FAIL on `aria-current` and the footer.
- [ ] **Step 3: Implement.**
  - Sticky white header with a 1px bottom line.
  - Brand: Readex Pro wordmark, with «من ويفز» in `muted`.
  - Desktop links with an active state (ink text plus a 2px `brand` underline).
  - Language pill and the `header-start` button (sm, primary). Only the brand and the language pill show on mobile.
  - Mobile bottom nav: an inline stroke SVG icon above each label, and the active item in `brand`.
  - Footer per spec §8.1, on `bg-subtle`.
  - `<main>` is no longer a fixed container. Each page wraps itself in `Container`.
- [ ] **Step 4: Run the shell tests.** Run `npm run test:e2e -- site-shell shell`. Expected: PASS (the old `shell.spec.ts` unchanged too).
- [ ] **Step 5: Commit** with the message `feat(site): header with active state, mobile nav icons, Waves footer`.

### Task 3: Home hero with live calendar preview, and "how it works"

**Files:**
- Modify: `src/lib/draft.ts`, `src/app/(site)/page.tsx`, `src/i18n/{ar,en}.ts`
- Create: `src/components/home/{HeroPreview,HowItWorks}.tsx` (server components)
- Test: `tests/unit/draft.test.ts` (add a case), `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces:
  - `listNationalEventViews(startMonth: string, lang: 'ar' | 'en', primary: string): Promise<CalendarEventView[]>` in `src/lib/draft.ts`. It covers active `kind = 'national'` events, mapped exactly like the event branch of `listEventViews`. Extract that branch into a shared `eventView(...)` helper; it is not exported.
  - `HeroPreview({ snapshot: CalendarSnapshot, lang })`. Renders `data-testid="hero-preview"` with two pages: the cover (`pages={[0]}`) and the first month (`pages={[1]}`). Use `CalendarDocument mode="preview"` at `DEFAULT_FORMAT`, scaled with a fixed CSS `transform: scale(w / 793.7)`, where `w` is 300px at ≥1024px and 200px below. The month page overlaps the cover at a slight tilt (≤4°), with `shadow-raised`. It has `aria-hidden` plus a visually hidden caption.
- Home data:
  - `design = { ...newDraftDesign(lang), ...draft?.design }`.
  - `views =` the draft's events when there are any, else `listNationalEventViews(startMonth, lang, design.primary)`.
  - Logo: `logoUrlFor(ownLogoPath(draft.id, design.logoPath))` when present.
  - `assembleSnapshot(design, startMonth, views, logoUrl)`.
- New i18n keys (ar / en):
  - `plan.hero.cta`: «ابدأ بناء التقويم» / "Start building your calendar"
  - `plan.hero.previewCaption`: «معاينة تقويمك كما سيُطبع» / "Preview of your calendar as it will print"
  - `home.how.title`: «كيف يعمل» / "How it works"
  - `home.how.1.title`: «اختر» / "Choose"
  - `home.how.1.body`: «حدد قطاع الجهة ومجالها وجمهورها، ونقترح المناسبات الأنسب مع سبب كل اقتراح.» / "Pick the organization's sector, fields and audience, and we suggest the best-fitting occasions with the reason for each."
  - `home.how.2.title`: «عدّل» / "Refine"
  - `home.how.2.body`: «راجع المناسبات على التقويم الشهري، وأضف مناسبات خاصة، وطبّق الشعار والألوان في الاستوديو.» / "Review the occasions on the monthly calendar, add your own, and apply the logo and colours in the studio."
  - `home.how.3.title`: «حمّل» / "Download"
  - `home.how.3.body`: «يصلك رابط ملف PDF جاهز للطباعة بمقاس A4 أو A3 على بريدك.» / "Get a link to a print-ready PDF, A4 or A3, by email."

- [ ] **Step 1: Write the failing unit test** `listNationalEventViews returns only active national events with occurrences in the span`. Insert one active national, one inactive national and one international event. Assert the result has exactly the active national event, with its stored `color`, and `occurrences.length > 0` for `startMonth='2027-01-01'`.
- [ ] **Step 2: Run it.** Run `npx vitest run tests/unit/draft.test.ts`. Expected: FAIL (not exported).
- [ ] **Step 3: Implement** `listNationalEventViews` and the `eventView` extraction.
- [ ] **Step 4: Run the tests.** Run `npx vitest run tests/unit/draft.test.ts`. Expected: PASS, including the three existing `#6d3df5` assertions.
- [ ] **Step 5: Write the failing e2e tests.**
  - `fresh visitor sees a real calendar preview`: new context with no draft cookie. Assert `hero-preview` is visible and contains exactly one `[data-page="cover"]` and one `[data-page="month"]`. Assert the response did not set an `rz_draft` cookie, because visiting the home page must not create a draft.
  - `hero CTA scrolls to the plan builder` (`#plan` is in the viewport after the click).
  - `home makes no claims about unbuilt formats`: body text matches none of `/ICS|Excel|PNG|إكسل/`.
  - `uploaded logo appears in the hero`: upload `tests/fixtures/logo.png` in `/studio` (reuse the selector from `studio.spec.ts`), `goto('/')`, and `hero-preview img` is visible.
- [ ] **Step 6: Implement the hero.**
  - Hero grid: copy on the start side and `HeroPreview` on the end side. They stack on mobile, with the preview under the CTA.
  - `h1` in `font-display`, 40–56px, `text-wrap: balance`.
  - Subtitle in `muted`, 17–19px.
  - Stats as one quiet line, `tabular`, with «·» between items. Keep the existing `plan.stat.*` keys.
  - Primary `Link` `plan.hero.cta` to `#plan`.
  - The `PlanBuilder` wrapper gets `id="plan"`.
  - `HowItWorks`: three columns (stacked on mobile), each with a numeral in `brand`, the title in `font-display`, and the body in `muted`. It goes after the results section.
- [ ] **Step 7: Run the tests.** Run `npm run test:e2e -- home plan journey`. Expected: PASS.
- [ ] **Step 8: Commit** with the message `feat(home): live calendar preview hero and how-it-works`.

### Task 4: Plan builder, recommendation cards, floating plan bar

**Files:**
- Modify: `src/components/plan-builder/{PlanBuilder,ChoiceChip,RecommendationCard,DraftFailureAlert}.tsx`
- Test: `tests/e2e/home.spec.ts` (extend)

**Interfaces:**
- Consumes: `Chip`, `OptionCard`, `Button`, `Badge`, `Alert`, `Field`, `inputClass`, `Card` (Task 1).
- Produces:
  - `ChoiceChip` keeps its props and test ids, and delegates to `Chip`/`OptionCard`.
  - The rec card adds `data-testid="rec-kind"`: a dot in `rec.color ?? 'var(--brand)'` plus `t(lang, 'doc.kind.' + rec.kind)`.
  - The fit display adds `data-testid="rec-fit"`: a thin bar showing `rec.score`%.
  - The existing `rec-score` element keeps the number.

- [ ] **Step 1: Write the failing tests.**
  - `recommendation cards show kind, no emoji`: after recommending, the first `rec-card` has `rec-kind` text in {وطنية، دينية، عالمية، مهنية، تجارية}, and its `innerText` does not match `/\p{Extended_Pictographic}/u`.
  - `keyboard focus is visible on chips`: Tab until `chip-health` is focused, and computed `outline-style` is not `none`.
- [ ] **Step 2: Run them.** Run `npm run test:e2e -- home`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The builder is one `shadow-raised` surface (16px radius) with four numbered steps. Each step has a numeral badge, a `font-display` title, the hint in `muted`, and a 1px divider between steps.
  - Sector options use `OptionCard`, in two columns (one at <480px).
  - The footer row holds the start-month `Field` and the primary `Button` (`loading` while recommending, keeping the `plan.recommending` label).
  - Results: header with title and count, and a secondary `add-high` button. Cards are 12px radius with a 1px line and no shadow. Added cards get `bg-brand-soft` and no thick ring.
  - `rec-toggle` is a small button at the card's end: secondary when not added, ghost with «✓» when added.
  - The error uses `Alert`. `show-more` is a secondary button.
  - Floating bar: centred rounded pill (`shadow-raised`, max width 560px), 16px above the bottom on desktop and above the mobile nav on mobile. Keep the test ids.
- [ ] **Step 4: Run the tests.** Run `npm run test:e2e -- home plan journey`. Expected: PASS.
- [ ] **Step 5: Commit** with the message `feat(home): plan builder and recommendation cards on the design system`.

### Task 5: Calendar page

**Files:**
- Modify: `src/components/calendar/{CalendarApp,MonthView,ListView,DayPanel,Modal,CustomEventForm}.tsx`
- Test: `tests/e2e/calendar-look.spec.ts`

**Interfaces:**
- Consumes: Task 1 primitives.
- Keep unchanged: every test id, and the `month-grid` and `list-month h3` structure.
- Occasion pills: neutral `bg-subtle` ground, with a 3px inline-start edge in the occasion's `color`. Estimated occasions keep the dashed border. Today gets an `accent` mark. Weekend cells use `bg-subtle`.

- [ ] **Step 1: Write the failing tests.**
  - `calendar views show no emoji`: add national occasions via home `add-high`. Then on `/calendar`, the month grid, the day panel (open a day that has an occasion) and the list view `innerText` all do not match `/\p{Extended_Pictographic}/u`.
  - `view switch is a radiogroup`: the month/list control has `role="radiogroup"`.
- [ ] **Step 2: Run them.** Run `npm run test:e2e -- calendar-look`. Expected: FAIL.
- [ ] **Step 3: Implement** per spec §8.3:
  - Unified page header: `font-display` title, `tabular` count, primary `add-custom`.
  - `SegmentedControl` for the view.
  - Month strip: clean cells with the name and count. The active month in `brand`.
  - Grid with 1px `line`, the Gregorian day bold, the Hijri day small in `muted`.
  - Modal on `shadow-raised`, 16px radius.
  - Form on `Field`/`Button`.
  - List rows with a hanging date column.
- [ ] **Step 4: Run the tests.** Run `npm run test:e2e -- calendar calendar-look journey`. Expected: PASS.
- [ ] **Step 5: Commit** with the message `feat(calendar): calendar views on the design system`.

### Task 6: Studio and download dialog

**Files:**
- Modify: `src/components/studio/{StudioPanel,StudioPreview,DownloadDialog}.tsx`, `src/app/(site)/studio/page.tsx`
- Test: `tests/e2e/studio-look.spec.ts`

**Interfaces:**
- Consumes: Task 1 primitives (`SegmentedControl`, `Toggle`, `Field`, `OptionCard`, `Button`, `Alert`, `Container size="wide"`).
- Keep: every test id. Sizes stay three checkboxes (multi-select).

- [ ] **Step 1: Write the failing test** `preview column stays in view while settings scroll`: at 1440×900, scroll the settings 1200px, and the `preview` box's `getBoundingClientRect().top` is ≥0 and <900.
- [ ] **Step 2: Run it.** Run `npm run test:e2e -- studio-look`. Expected: FAIL.
- [ ] **Step 3: Implement** per spec §8.4:
  - Unified header with save state and the primary download button.
  - Settings aside 380px wide, with sections separated by 1px dividers and small `font-display` headings.
  - The preview column is `lg:sticky lg:top-[88px]` on a `bg-subtle` stage.
  - Page pills use `Chip` style.
  - Font and template pickers use `OptionCard`.
  - Download dialog on `Field`/`Button`/`Alert`, with the size cards as styled checkbox labels.
- [ ] **Step 4: Run the tests.** Run `npm run test:e2e -- studio studio-look download journey`. Expected: PASS.
- [ ] **Step 5: Commit** with the message `feat(studio): studio and download dialog on the design system`.

### Task 7: Download status page and privacy page

**Files:**
- Modify: `src/components/download/DownloadStatusView.tsx`, `src/app/(site)/download/[token]/page.tsx`, `src/app/(site)/privacy/page.tsx`
- Test: existing `tests/e2e/download.spec.ts`

- [ ] **Step 1: Implement.**
  - Download: one centred `shadow-raised` surface (max 560px).
    - Preparing: a quiet `accent` progress indicator, with motion off under reduced motion.
    - Ready: primary download buttons.
    - Expired/error: `Alert` plus a link home.
  - Privacy: a `max-w-[680px]` reading column, `font-display` headings, 17px body at 1.8 line height.
- [ ] **Step 2: Run the tests.** Run `npm run test:e2e -- download site-shell`. Expected: PASS.
- [ ] **Step 3: Commit** with the message `feat(site): download status and privacy pages on the design system`.

### Task 8: Verification, review, DESIGN.md

- [ ] **Step 1: Run the full suite.** Run `npm run typecheck && npm test && npm run test:e2e`. Expected: all PASS, with no existing test edited (`git diff --stat origin/main -- tests/` shows only new files and the added `draft.test.ts` case).
- [ ] **Step 2: Capture the pages.** Run `.claude/skills/impeccable/scripts/impeccable first-viewport http://localhost:3000/ --thesis '[data-testid=hero-preview]' --action '[data-testid=plan-bar-link], a[href="#plan"]' --capture .impeccable/review`. Then capture full-page `/calendar`, `/studio`, `/privacy` and the admin overview at 1440 and 390, in ar and en, into `.impeccable/review/`.
- [ ] **Step 3: Run the detector.** Run `.claude/skills/impeccable/scripts/impeccable detect --json src/app src/components/ui src/components/site src/components/home src/components/plan-builder src/components/calendar src/components/studio src/components/download`. Fix the mechanical findings.
- [ ] **Step 4: Finish review.** Spawn `impeccable-finish-reviewer` with:
  - the request,
  - the spec path,
  - the direction-contract brief,
  - the screenshots,
  - the detector findings,
  - `.claude/skills/impeccable/reference/craft-floor.md`,
  - the line "code-led, no image generation".

  Act on its disposition per `new-work.md` §7.
- [ ] **Step 5: Document the system.** Spawn `impeccable-documenter` to write `DESIGN.md` and `.impeccable/design.json` from the shipped build (no DESIGN.md exists, so there is no overwrite choice to make).
- [ ] **Step 6: Commit** with the message `docs: DESIGN.md for the Waves design system`, and push to `claude/magical-curie-2lagqq`.
