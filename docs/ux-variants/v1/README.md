# النسخة 1: «بروفة» / Version 1: "Press Proof"

Branch: `claude/ux-frontend-design-v1` · Made with Anthropic's `frontend-design` skill.

## العربية

### الفكرة
منتج رَزنامة هو ورقة مطبوعة: PDF جاهز للمطبعة بهوامش قص 3 مم وعلامات قص. لذلك يتعامل الموقع كله مع نفسه كطاولة بروفة في مطبعة: خلفية رمادية بنفسجية باردة تشبه سطح القص، والعمل نفسه على أوراق بيضاء تحيط بزواياها **علامات قص حقيقية**. الحبر بنفسجي داكن مشتق من بنفسجي ويفز، والأزرق (لون الشعار) هو لون «التسجيل» عند الطابع: اليوم الحالي، شريط التقدم، علامة الإهداء.

### القرارات الأساسية
- **عنصر واحد جريء:** علامات القص حول كل ورقة (الغلاف وصفحة الشهر في الواجهة، منشئ الخطة، شبكة التقويم، معاينة الاستوديو، صفحة التحميل). كل ما حولها هادئ ومنضبط.
- **الواجهة:** ورقتان مسطّحتان جنبًا إلى جنب (الغلاف وصفحة شهر) بدل الكومة المائلة، وتحت كل ورقة خط قياس «210 مم» كما في البروفات. حركة واحدة فقط عند التحميل: توضع الورقتان على الطاولة واحدة بعد الأخرى (وتتوقف مع «تقليل الحركة»).
- **منشئ الخطة كـ«بطاقة طلب»:** الخطوات الأربع على ورقة، وبجانبها على الشاشات الكبيرة ملخص ثابت لاختياراتك (القطاع، المجالات، الجمهور، الاستخدام) مع بداية التقويم وزر «اقترح المناسبات»، فلا يحتاج الزائر إلى التمرير للأسفل ليصل إلى الزر. القطاع يُرسم بعلامة اختيار دائرية لأنه اختيار واحد.
- **الاقتراحات قائمة بروفة:** صف لكل مناسبة يبدأ بالتاريخ كبيرًا (ما يبحث عنه المخطِّط أولًا)، ثم الاسم والسبب، ثم الملاءمة وزر الإضافة. المضاف يأخذ حدًا بنفسجيًا جانبيًا.
- **شريط الخطة** أسود بالحبر الداكن مثل شريط حالة طلب الطباعة.
- **التقويم:** شريط الأشهر الاثني عشر كـ«ورقة تلامس» بنقاط تمثل عدد المناسبات، والشهر الحالي معكوس بالحبر. الأيام الفارغة خارج الشهر مخططة بخطوط مائلة. المناسبة على اليوم بحد جانبي بلونها، والتقديرية بإطار متقطع. اليوم الحالي دائرة زرقاء.
- **الاستوديو:** المعاينة على الطاولة بعلامات قص، وتحتها **شريط ألوانك** (اللون الأساسي والثانوي بدرجاتها) كما يفحصه عامل المطبعة على حافة البروفة.
- **الشكل:** زوايا 3–4 مم فقط (ورق، لا بطاقات SaaS)، بلا ظلال رمادية متكررة. الخط: Readex Pro للعناوين (حتى 68px) وIBM Plex Sans Arabic للنص.
- **لوحة الإدارة لم تتغير:** رموز التصميم الجديدة محصورة في `[data-site]` على الموقع العام، وتبقى القيم الافتراضية للإدارة كما هي.

### ما الذي تغيّر
`globals.css` (رموز محصورة بالموقع، علامات القص، حركة الوضع)، أدوات `ui` (الزوايا عبر رموز)، الترويسة والتذييل والتنقل السفلي، الواجهة و`HeroPreview` و`HowItWorks`، `PlanBuilder` و`RecommendationCard` و`ChoiceChip`، صفحات التقويم (الشهري، القائمة، لوحة اليوم، النافذة)، الاستوديو والمعاينة، نافذة التحميل، صفحة التحميل. أضيفت مفاتيح ترجمة `proof.*` بالعربية والإنجليزية. لم يتغير السلوك ولا البيانات ولا معرّفات الاختبار.

## English

### The idea
Roznamah's product is a printed sheet: a print-ready PDF with 3mm bleed and crop marks. So the whole site behaves like a print shop's proofing table: a cool lilac-grey mat, and the work on white sheets framed by **real crop marks**. Ink is a purple-black drawn from the Waves purple; Waves blue is the printer's registration colour (today, progress, the gift mark).

### Key decisions
- **One bold element:** crop marks around every sheet (hero cover and month page, plan builder, calendar grid, studio preview, download page). Everything around them stays quiet.
- **Hero:** two flat sheets side by side instead of a tilted pile, each with a "210 mm" dimension line, as on a proof. One orchestrated motion on load (the sheets are laid down one after the other), switched off under reduced motion.
- **Plan builder as a job ticket:** the four steps on a sheet, and beside them on wide screens a sticky summary of your choices with the start month and the "Suggest occasions" button, so the visitor never scrolls back to find the button. The sector uses a radio mark because it is a single choice.
- **Suggestions as a proof list:** one row per occasion, the date set large at the start (what a planner scans for), then name and reasons, then fit and the add action. Added rows get a purple edge.
- **Plan bar** in dark ink, like a print-job status strip.
- **Calendar:** the 12-month strip is a contact sheet with dots for occasion counts and the current month reversed out in ink; days outside the month are hatched; an occasion pill carries its colour on the inline-start edge, estimated dates stay dashed; today is a blue disc.
- **Studio:** the preview lies on the mat with crop marks and, under it, **your colour bar** (primary and secondary in solid and tints), the strip a press operator checks on a proof.
- **Shape:** 3–4px corners (paper, not SaaS cards), no repeated grey card shadows. Type: Readex Pro for headings (up to 68px), IBM Plex Sans Arabic for text.
- **Admin unchanged:** the new tokens are scoped to `[data-site]` on the public site; the admin keeps the defaults.

### What changed
`globals.css` (site-scoped tokens, crop marks, the lay-down motion), `ui` primitives (radii via tokens), header, footer, bottom nav, home + `HeroPreview` + `HowItWorks`, `PlanBuilder`, `RecommendationCard`, `ChoiceChip`, calendar (month, list, day panel, modal), studio + preview, download dialog, download page. New `proof.*` strings in Arabic and English. No behaviour, data flow or test id changed.

### Verification
`npm run typecheck`, `npm test` (189 unit tests) and `npm run build` pass. E2E specs for home, shell, plan, calendar, studio, download and journey pass (51 tests) against a local PostgreSQL.

## Screenshots (Arabic)
| | Desktop 1440 | Mobile 390 |
|---|---|---|
| Home | ![](screenshots/home-desktop.png) | ![](screenshots/home-mobile.png) |
| Calendar | ![](screenshots/calendar-desktop.png) | ![](screenshots/calendar-mobile.png) |
| Studio | ![](screenshots/studio-desktop.png) | ![](screenshots/studio-mobile.png) |
| Download dialog | ![](screenshots/download-dialog-desktop.png) | ![](screenshots/download-dialog-mobile.png) |

Also: `plan-desktop-full.png` (plan builder and suggestions), `calendar-day-desktop.png`, `calendar-empty-mobile.png`, `download-page-desktop.png`.
