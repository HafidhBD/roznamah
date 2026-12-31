# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary (confirmed by Waves, 2026-12-09):** marketing agencies and designers who build annual occasions calendars for their client organizations. They judge the tool by the quality of what it produces and how much it would take to make the same thing by hand.
- **Also supported (product spec):** any Saudi organization (government, private, nonprofit, semi-government) building its own calendar, usually through someone in marketing or communications.
- **Internal:** the Waves team, in the admin panel. They manage occasions (dates, confirmed/estimated status), review leads and export them.

The job: get from "which occasions matter to this client this year" to a print-ready 12-month calendar in minutes, without registering first.

## Product Purpose

Roznamah (رَزنامة) is a free service from Waves (شركة ويفز للتسويق). Visitors pick a sector, fields, audiences and uses. Roznamah suggests ranked occasions (Saudi national, religious/Hijri, international, sector, commercial seasons) and explains why each one was suggested. The visitor edits them on a monthly calendar, checks it in the Preview (language, first day of the week, Hijri dates) and gets the files by email.

The business reason is lead generation for Waves. Every download goes through an email address, and every output file carries the "Designed by Waves" stamp. Success means a visitor gets from the homepage to a finished file in their inbox in under five minutes, and Waves collects a qualified lead.

## Positioning

Saudi content comes first. National and religious occasions use Umm al-Qura Hijri dates, and an estimated date is labeled as estimated until it is officially announced. The output is truly print-ready: correct Arabic shaping, exact paper sizes, 3mm bleed and crop marks. The tool is free and needs no sign-up.

## Operating Context

- Arabic-first (RTL) with full English. The visitor's UI language sets the calendar's default language.
- Must work very well on mobile. There is a bottom navigation bar on small screens.
- Flow: Home (plan builder) → Calendar (month/list, add custom occasions) → Studio, shown as «المعاينة» / Preview (calendar options + live preview) → download dialog (email) → email with a signed link valid for 7 days → download page that polls while files render.
- Outputs **available today**: a wall-calendar PDF (A4 or A3, optionally with 3mm bleed and crop marks for the printer).
- **Planned, not built yet:** desk calendar (A5 landscape), year-on-a-page (A3/A2), ICS, social images (1080×1080, 1080×1350, 1080×1920) and an Excel content plan. Never present these as available.

## Capabilities and Constraints

- Next.js 16 (App Router), Tailwind CSS 4, PostgreSQL/Drizzle, pg-boss worker. PDFs and PNGs are rendered by Chromium from `/print/[downloadId]`.
- Visitor work is a server-side draft tied to an httpOnly cookie. No visitor ever sees another visitor's data.
- The calendar documents (`src/components/calendar-document/`) carry **Waves'** identity, the same for everyone (decided by Waves, 2026-12-31): the photo template, its colours and font, and the signature with Waves' logo, accounts and site. The customer edits the occasions and how the calendar reads (`CUSTOMER_FIELDS` in `src/lib/design.ts`), and the server refuses anything else. The modern and official templates remain in the code but are not offered.
- Fonts bundled: IBM Plex Sans Arabic, Tajawal, Cairo, Readex Pro, Noto Kufi Arabic.
- Hosted on the Waves VPS (Hostinger, Docker Compose behind Traefik), which is shared with other Waves apps.
- Download email is sent through Microsoft Graph (or Resend), so the markup must be email-client safe.

## Brand Commitments

- The site must reflect **the Waves identity** (confirmed 2026-12-09). The only brand asset is the logo, `public/brand/waves.png`: a deep purple wordmark (about `#662D91`) with a blue-to-purple gradient (about `#3399D6` → purple) on the "W", rounded wave-like curves, and a geometric Arabic line «شركة ويفز للتسويق». There is no brand guide, secondary palette or official typeface.
- Product name: رَزنامة / Roznamah. Arabic tagline: «قوِّم عامك بمناسباتك».
- The "تصميم وإعداد ويفز / Designed by Waves" stamp appears on every output page and in the email.
- **Standing preference (Waves, 2026-12-13):** after seeing two concept directions, Waves chose the category-standard look, played straight: a clean, conventional product website with no themed concept. The quality bar is **Stripe, Canva and Linear**: their restraint, precision, finish and quality of interaction. "Luxurious" (فخم) means that level of craft, not ornament.

## Evidence on Hand

- Live counts from the database (total active occasions, national occasions) are shown on the homepage.
- There are no testimonials, client logos, case studies or usage numbers. Do not invent any.

## Product Principles

1. Show value before asking for anything. No forced sign-up and no long forms before the visitor sees their calendar.
2. Dates must be trustworthy. A Hijri date is never shown as certain unless it has been confirmed.
3. The output is the product. What gets printed must be good enough for a professional designer to hand to a client.
4. The calendar is Waves' gift and carries Waves' name. The customer makes it theirs through its occasions, not through branding.
5. Arabic is the primary language, not a translation.

## Accessibility & Inclusion

Full RTL/LTR parity, readable Arabic type sizes, and usable on mobile.
