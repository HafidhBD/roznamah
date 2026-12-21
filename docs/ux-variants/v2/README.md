# النسخة 2: «هلال» / Version 2: "Hilal, two calendars"

Branch: `claude/ux-frontend-design-v2` · Made with Anthropic's `frontend-design` skill.

## العربية

### الفكرة
وعد رَزنامة الأهم أن كل تاريخ صحيح في التقويمين: الميلادي وأم القرى، مع وسم التقديري حتى يُعلَن. هذه النسخة تجعل التقويمين **مرئيين معًا** أينما ظهر تاريخ. الواجهة ليل بنفسجي عميق من بنفسجي ويفز، والهجري بلون قمري شاحب، وخط رفيع بتدرج شعار ويفز (أزرق إلى بنفسجي). العناوين بخط كوفي هندسي (Noto Kufi Arabic) يشبه السطر العربي الهندسي في شعار ويفز، والأشكال ناعمة مستديرة.

### القرارات الأساسية
- **عنصر واحد جريء: «شريط العام».** أشهر الزائر الاثنا عشر بعرض عدد أيامها الحقيقي، وتحتها أشهر أم القرى تنزاح عنها كما يحدث فعلًا، ونقطة لكل مناسبة في موضعها (ممتلئة إن كانت مؤكدة ومضافة، وحلقة إن كانت تقديرية أو مقترحة فقط). يظهر في ثلاثة مواضع بوظيفة حقيقية في كل منها:
  - في الواجهة: صورة عامك بالتقويمين، مع حركة واحدة فقط عند التحميل (تصعد النقاط إلى الخط بترتيب التاريخ، وتتوقف مع «تقليل الحركة»).
  - فوق الاقتراحات: أين تقع اقتراحاتك من العام، وتمتلئ النقطة عند إضافتها.
  - في التقويم: **هو نفسه أداة التنقل بين الأشهر** (أزرار `strip-YYYY-MM`)، مع عدد المناسبات وإبراز الشهر الحالي على الخط.
- **التاريخان معًا:** كل بطاقة اقتراح تعرض سطرًا ميلاديًا (رمز شمس) وسطرًا هجريًا (رمز هلال). عنوان الشهر في التقويم يتبعه مدى الأشهر الهجرية («شعبان – رمضان 1448»)، واليوم الأول من كل شهر هجري يُعلَّم بهلال واسم الشهر داخل الشبكة.
- **لحظة الإهداء:** نافذة التحميل برأس ليلي، والعنوان «الحي يحيّيك، وويفز تهديك» بالأبيض والسطر الفرعي بلون القمر.
- **الاستوديو:** المعاينة على مسرح ليلي حتى تبرز الورقة البيضاء وألوان العميل، وأزرار الصفحات بلون القمر.
- **شريط الخطة** كبسولة ليلية عائمة، وزر «عرض التقويم» بلون القمر.
- **الشكل والخط:** زوايا 12/18/26px وكبسولات للأزرار والوسوم. Noto Kufi Arabic للعناوين (حتى 72px)، وIBM Plex Sans Arabic للنص.
- **لوحة الإدارة لم تتغير:** الرموز الجديدة محصورة في `[data-site]`.

### ما الذي تغيّر
مكوّن جديد `src/components/calendar/YearBand.tsx`. تعديلات على `globals.css` (رموز محصورة بالموقع، خط التدرج، حركة الصعود)، أدوات `ui` (الزوايا عبر رموز)، الترويسة والتذييل والتنقل السفلي، الواجهة (بطل بعرض الصفحة) و`HowItWorks`، `PlanBuilder` و`RecommendationCard`، التقويم (شريط العام بدل شريط الأشهر، الشبكة، القائمة، لوحة اليوم، النافذة بنمط ليلي اختياري)، الاستوديو والمعاينة، نافذة التحميل، صفحة التحميل. مفاتيح ترجمة جديدة `hilal.*`. لم يتغير السلوك ولا البيانات ولا معرّفات الاختبار.

## English

### The idea
Roznamah's core promise is that every date is right in both calendars, Gregorian and Umm al-Qura, with estimated dates labelled until announced. This version makes the two calendars **visible together** wherever a date appears. The hero is a deep night in Waves purple, Hijri marks are a pale moon colour, and a thin line carries the Waves logo gradient (blue into purple). Headings are geometric Kufi (Noto Kufi Arabic), echoing the geometric Arabic line in the Waves logo; shapes are soft and round.

### Key decisions
- **One bold element: the year band.** The visitor's twelve months at their real day counts, the Umm al-Qura months drifting beneath them as they really do, and a dot for each occasion where it falls (filled when confirmed and in the plan, a ring when estimated or only suggested). It appears in three places, each with a real job:
  - Hero: your year in both calendars, with the page's one orchestrated motion (the dots rise onto the line in date order; off under reduced motion).
  - Above the suggestions: where they fall across the year; a dot fills when you add it.
  - Calendar: **it is the month navigation** (`strip-YYYY-MM` buttons), with counts and the current month highlighted on the track.
- **Both dates, always:** each suggestion shows a Gregorian line (sun mark) and a Hijri line (crescent). The calendar's month title carries its Hijri span ("Sha'ban – Ramadan 1448"), and the first day of each Hijri month is marked in the grid with a crescent and the month name.
- **The gift moment:** the download dialog gets a night header, its greeting in white and the subtitle in moon.
- **Studio:** the preview sits on a night stage so the white sheet and the customer's colours stand out; page chips turn moon when active.
- **Plan bar:** a floating night capsule with a moon "Open calendar" button.
- **Shape and type:** 12/18/26px corners, pill buttons and tags. Noto Kufi Arabic for headings (up to 72px), IBM Plex Sans Arabic for text.
- **Admin unchanged:** new tokens are scoped to `[data-site]`.

### What changed
New `src/components/calendar/YearBand.tsx`. Changes to `globals.css` (site-scoped tokens, the gradient line, the rise motion), `ui` primitives (radii via tokens), header, footer, bottom nav, home (full-bleed hero) and `HowItWorks`, `PlanBuilder`, `RecommendationCard`, calendar (year band replaces the month strip, grid, list, day panel, modal with an optional night tone), studio + preview, download dialog, download page. New `hilal.*` strings in Arabic and English. No behaviour, data flow or test id changed.

### Verification
`npm run typecheck`, `npm test` (189 unit tests) and `npm run build` pass. E2E specs for home, shell, plan, calendar, studio, download and journey pass against a local PostgreSQL (the one 360px-overflow failure found on the first run was fixed and re-checked).

## Screenshots (Arabic)
| | Desktop 1440 | Mobile 390 |
|---|---|---|
| Home | ![](screenshots/home-desktop.png) | ![](screenshots/home-mobile.png) |
| Calendar | ![](screenshots/calendar-desktop.png) | ![](screenshots/calendar-mobile.png) |
| Studio | ![](screenshots/studio-desktop.png) | ![](screenshots/studio-mobile.png) |
| Download dialog | ![](screenshots/download-dialog-desktop.png) | ![](screenshots/download-dialog-mobile.png) |

Also: `plan-desktop-full.png` (plan builder, year band and suggestions), `calendar-day-desktop.png`, `calendar-empty-mobile.png`, `download-page-desktop.png`.
