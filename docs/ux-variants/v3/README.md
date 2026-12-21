# النسخة الثالثة: «لوحة السنة» · Version 3: The Year Planner

## بالعربية

**الفكرة.** السنة كلها في لمحة هي الواجهة نفسها. بدل صفحة رئيسية تعرض شهرًا واحدًا وبطاقات اقتراحات مرتّبة بالدرجة بلا إحساس بالزمن، تصبح «لوحة السنة» الحائطية ذات الأشهر الاثني عشر هي البطل، والعمود الفقري للتنقل، وشكل النتائج.

**القرارات الأساسية**
- **الشاشة الأولى:** العنوان «عامك بتوقيعك» بخط Rubik كبير، والسطر التعريفي، والأرقام الحقيقية من قاعدة البيانات، وزر «خطّط تقويمك»، وبجانبه «إهداء من ويفز» مع شعار ويفز كتوقيع لا كعنوان فرعي فوق العنوان. وعلى الطرف الآخر صفحتان حقيقيتان من التقويم المطبوع (الغلاف وشهر). وتحتها مباشرةً، داخل الشاشة الأولى على الحاسوب: **لوحة السنة**، اثنا عشر عمودًا بالخزامي، لكل شهر اسمه والأشهر الهجرية التي يمتد عليها، ثم المناسبات بنقاط بألوانها، ثم حقل صغير من نقاط الأيام. البيانات حقيقية: المناسبات الوطنية والدينية للفترة، أو تقويم الزائر نفسه بعد أن يضيف إليه. على الجوال: شبكة 3×4 من الأشهر المصغّرة، والضغط على شهر يعرض مناسباته.
- **التوقيع: «شريط السنة».** كبسولة من 12 جزءًا، في كل شهر كومة نقاط (ممتلئة = في تقويمك، مفرّغة = مقترحة). في نتائج الاقتراحات يقفز إلى مجموعة الشهر، وفي صفحة التقويم هو شريط الأشهر نفسه ويبدّل الشهر.
- **النتائج مجمّعة حسب الشهر** على امتداد السنة، مع إبقاء الدرجة في كل بطاقة، وزر «أضف كل الملاءمة العالية» و«عرض المزيد» كما هما.
- **التاريخ المزدوج هو نظام الخط:** كل تاريخ رقم ميلادي وتحته اليوم الهجري (أم القرى) بأرقام أصغر مجدولة. والتاريخ التقديري يظهر بنقطة مفرّغة.
- **العالم البصري:** أرضية بيضاء ومساحات خزامى (#F4EEF9)، بنفسجي ويفز للأفعال والعلامات، أزرق ويفز لـ«اليوم» فقط (تعبئة لا نص)، كبسولات دائرية للأزرار والرقاقات والمفاتيح، ألواح بزوايا 16px، خطوط 1px، ولا ظلال إلا للشريط العائم والنوافذ والورق.
- **الحركة:** النقاط «تُحبَّر» على امتداد السنة عند وصول النتائج (تأخير 20ms لكل نقطة)، وتبديل الشهر ينزلق 16px باتجاه القراءة. لا حركة مع «تقليل الحركة».
- **لوحة الإدارة لم تتغير:** كل القيم الجديدة تحت الصنف `.yp` على `<body>` الموقع فقط، والمكوّنات المشتركة تقرأ الزوايا من متغيرات قيمها الاحتياطية هي قيم الإدارة.

**ما الذي تغيّر:** الرأس والتذييل وشريط التنقل السفلي، الرئيسية (البطل، لوحة السنة، منشئ الخطة بعمودين، النتائج حسب الشهر، بطاقات الاقتراح، الشريط العائم مع كبسولة أشهر السنة، «كيف يعمل» كخط زمني)، التقويم (شريط السنة، تسمية الأشهر الهجرية، خلايا بتاريخ مزدوج، اليوم بالأزرق، القائمة، نافذة اليوم، نموذج المناسبة الخاصة، الحالة الفارغة)، الاستوديو، نافذة التحميل، صفحة التحميل، ومكوّنات الواجهة الأساسية. خط Rubik مضاف عبر `@fontsource/rubik`. استعلام قراءة جديد `listCatalogueEventViews` (وطني + ديني) دون أي تغيير على قاعدة البيانات.

## English

**Idea.** The whole year at a glance is the interface. Instead of a single-month mock-up hero and a flat grid of suggestions sorted by score with no sense of time, a twelve-month wall planner is the hero, the navigation spine and the shape of the results.

**Key decisions**
- **First viewport:** the Rubik h1, lead, real DB counts and the «Plan your calendar» action, with «A gift from Waves» and the Waves logo set beside the action as a signature (not a kicker above the heading); the real printed cover and month page, compact, on the end side. Directly below, still inside the desktop first viewport: the **Year Planner** — twelve lavender month columns, each with its name, the Hijri months it spans, its occasions as own-colour dots with dual dates, and a field of day points. Real data: the span's national and religious occasions, or the visitor's own plan once it holds anything. On phones, a 3×4 grid of mini months; tap one to read its occasions.
- **Signature: the Year Ribbon.** A 12-segment capsule; each month shows its occasions as a dot stack (filled = in your calendar, hollow = suggested). On the plan results it jumps to that month's group (revealing it past the current page if needed); on the calendar it is the month strip and switches the month (or scrolls the list view).
- **Results grouped by month** along the year; the score stays on every card; add-all-high and show-more behave as before.
- **Dual-date typography is the type system:** every date is a Gregorian numeral with its Umm al-Qura day beneath in smaller muted tabular figures; estimated Hijri dates use a hollow dot.
- **World:** white ground with lavender planes (#F4EEF9), Waves Purple for marks and actions, Waves Blue only as the fill for "today" and the plan bar's year capsule, pill capsules for controls, 16px panels, 1px lines, shadows only on floating bars, dialogs and paper. Rubik display, IBM Plex Sans Arabic body.
- **Motion:** dots ink in along the year when results arrive (20ms stagger, 300ms ease-out); month switches slide 16px in reading direction. Nothing moves under reduced motion.
- **Admin untouched:** every new value lives under `.yp` on the site `<body>`; shared primitives read their radii from variables whose fallbacks are the admin's values.

**What changed:** header, footer, mobile bottom nav; home (hero, Year Planner, two-column plan builder, month-grouped results, recommendation cards, floating plan bar with a year capsule, How it works as a timeline); calendar (Year Ribbon, Hijri month labels, dual-date cells, blue today, list view, day panel, custom occasion form, empty state); studio; download dialog; download page; ui primitives. Rubik added via `@fontsource/rubik`. A new read query `listCatalogueEventViews` (national + religious) in `src/lib/draft.ts`; no schema change.

## Screenshots
`screenshots/`: `home-desktop.png` / `home-mobile.png` (a filled plan: planner shows the visitor's year, results grouped by month), `home-first-viewport-desktop.png` (fresh visitor), `home-english-desktop.png`, `calendar-desktop.png` / `calendar-mobile.png` (March 2027), `calendar-list-desktop.png`, `calendar-empty-desktop.png`, `day-panel-desktop.png`, `studio-desktop.png` / `studio-mobile.png`, `download-dialog-desktop.png` / `download-dialog-mobile.png`, `download-dialog-errors.png`, `download-success-desktop.png`, `download-page-preparing.png`. All captured from the dev server with reduced motion, Arabic unless named English. Mobile full-page captures show the fixed bottom nav and plan bar mid-page (a full-page capture artefact).
