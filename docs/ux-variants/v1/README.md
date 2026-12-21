# النسخة v1 — «الملصق» / The Poster

## بالعربية

### الفكرة
عامُك ملصقٌ طباعي بلون ويفز البنفسجي. على طريقة الملصق العربي السويسري، يحمل كلَّ صفحة رقمٌ ضخم واسمُ شهر: «12» محدّدة خلف صفحة التقويم الحقيقية في الواجهة، وأرقام الخطوات 1–4 في أداة التخطيط، وأرقام الترتيب في قائمة المقترحات، واسم الشهر بحجم الملصق فوق شبكة التقويم. ترفض هذه النسخة قالب «نص على جهة وصورة على الأخرى ثم صف بطاقات متساوية» والمظهر البنفسجي الهادئ المعتاد الذي كان قبلها.

### القرارات الأساسية
- **لون ملتزم لا لمسات:** البنفسجي #662D91 يغطي مناطق كاملة من الحافة إلى الحافة: شريط الواجهة، الشريط الختامي «كيف يعمل»، شريط العنوان أعلى صفحات التقويم والاستوديو والخصوصية والتحميل، رأس كل نافذة حوار، وشريط الخطة العائم. أسطح العمل بيضاء تفصلها خطوط 1px بلون بنفسجي فاتح، بلا ظلال على المحتوى.
- **الخط:** Alexandria بوزن 800–900 للعناوين والأرقام بحجم الملصق (حتى 88px في الواجهة)، وAlexandria 500–600 للأزرار والتسميات، وIBM Plex Sans Arabic للنصوص (15px فأكثر، وتباعد أسطر سخي).
- **التوقيع:** أرقام الخطوات في أداة التخطيط أرقامٌ ضخمة محدّدة في عمود جانبي، تمتلئ بالبنفسجي حين تُجاب الخطوة، ومعها خطّ تقدّم أزرق رفيع يتقدّم 25% مع كل خطوة.
- **المقترحات فهرسُ ملصق:** صفوف مرتّبة (الرقم، النوع، الاسم، الأسباب، التاريخ الميلادي والهجري، شريط الملاءمة، زر الإضافة)، والصف المضاف يأخذ خلفية لافندر.
- **التقويم:** اسم الشهر بحجم 80px والسنة بالبنفسجي، شريط الأشهر خلية بنفسجية للشهر الحالي، شبكة بخطوط حادة، وحالة فارغة بصفر ضخم محدّد.
- **أزرق ويفز تعبئة فقط:** خط التقدم، شريط تجهيز الملفات، حلقة اليوم، وحلقة التركيز فوق البنفسجي. لا نص أزرق.
- **الحركة:** دخول واحد منسّق في الواجهة (العنوان يُكشف صعودًا، ثم بقية العناصر بفارق 80ms، والصفحة المطبوعة ترتفع 24px)، وتعبئة الأرقام في 220ms. يُلغى كل ذلك عند تفضيل تقليل الحركة.
- **لوحة الإدارة والبريد لم تتغيّر:** عالم الملصق محصور في الصنف `.rz-poster` على `<body>` الموقع فقط، وقيم `:root` بقيت كما هي.

### ما الذي تغيّر
الصفحة الرئيسية (الشريط البنفسجي، معاينة الصفحة المطبوعة المستقيمة مع «12»، أداة التخطيط بعمود الأرقام، فهرس المقترحات، الشريط الختامي)، التقويم (شريط العنوان، شريط الأشهر، اسم الشهر الضخم، الشبكة، القائمة، لوحة اليوم، نموذج المناسبة الخاصة، الحالة الفارغة)، الاستوديو (شريط العنوان، حالة الحفظ، اللوحات، إطار المعاينة)، نافذة التحميل، صفحة التحميل بحالاتها، صفحة الخصوصية، الترويسة والتذييل وشريط التنقل السفلي، وكل العناصر الأساسية (أزرار، رقائق، بطاقات اختيار، حقول، مفاتيح، تحكم مجزّأ، شارات، تنبيهات). أُضيفت مفاتيح ترجمة جديدة فقط (`plan.title`، `plan.progress`، `plan.hero.secondary`، `plan.results.rank`)، وخط Alexandria عبر `@fontsource/alexandria`.

## In English

### The idea
Your year as a typographic poster in Waves purple. Like an Arabic-Swiss poster, each page is carried by one huge numeral and a month name: an outlined «12» behind the real printed month page in the hero, the plan builder's 1–4 step numerals, the rank numerals of the suggestions index, and the month name set at poster scale over the calendar grid. It refuses the split-hero-plus-equal-cards template and the quiet purple-SaaS look it replaces.

### Key decisions
- **Committed colour, not accents:** Waves Purple #662D91 drenches whole regions edge to edge — the hero band, the closing "how it works" band, the title band on calendar, studio, privacy and download, every dialog head, and the floating plan bar. Working surfaces are white with hard 1px violet-tinted rules and no in-flow shadows.
- **Type:** Alexandria 800–900 for display and numerals at poster scale (up to 88px on the hero), Alexandria 500–600 for buttons and labels, IBM Plex Sans Arabic for reading text (15px and up, generous leading).
- **Signature:** the plan builder's step numerals are giant outlines in a start-side rail that fill solid purple once that step is answered, with a slim Waves Blue progress rule advancing 25% per step.
- **Suggestions as a poster index:** ranked rows (rank, kind, title, reasons, Gregorian + Hijri dates, fit bar, add toggle); an added row takes a lavender wash.
- **Calendar:** month name at 80px with the year in purple, a ruled month strip with the active month as a solid purple cell, a hard-ruled grid, and an empty state built on a giant outlined zero.
- **Waves Blue only as a fill:** progress rules, today's ring, focus ring on purple. Never text.
- **Motion:** one orchestrated hero entrance (headline clip-reveals upward, the rest follows 80ms apart, the printed sheet rises 24px) and 220ms numeral fills; all removed under reduced motion.
- **Admin and email untouched:** the world lives under `.rz-poster`, which only the site `<body>` carries; `:root` values are unchanged and the shared primitives read scoped shape/voice variables whose `:root` values are the admin's.

### What changed
Home, calendar (month, strip, list, day panel, custom form, empty state), studio, download dialog, download status page, privacy, header/footer/mobile nav, and every ui primitive. Only new i18n keys were added (ar + en). Alexandria comes from `@fontsource/alexandria`. `DESIGN.md` and `.impeccable/design.json` now describe this world.

### Screenshots
`screenshots/` — Arabic unless named `-en`; desktop 1440 wide, mobile 390 wide, deviceScaleFactor 1, reduced motion. Provenance: every PNG is a Playwright capture of this branch's dev server (port 3101) with seeded demo data (government sector + health, "add all high-fit"); nothing is generated or retouched. Full-page captures show the fixed mobile bottom bar and the Next.js dev indicator where the viewport sat.

Required: `home-desktop.png`, `home-mobile.png`, `calendar-desktop.png`, `calendar-mobile.png`, `studio-desktop.png`, `studio-mobile.png`, `download-dialog-desktop.png`, `download-dialog-mobile.png`.
Extra: `home-en-desktop.png`, `plan-desktop.png` / `plan-mobile.png` (filled plan, ranked index, plan bar), `calendar-empty-*.png`, `day-panel-*.png`, `dialog-errors-desktop.png`, `dialog-success-desktop.png`, `download-page-*.png` (preparing), `dl-notfound-desktop.png`, `privacy-desktop.png`.
