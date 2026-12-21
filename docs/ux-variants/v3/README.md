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

**جولة التصحيح بعد المراجعة المستقلة**
- النتائج: كل شهر فيه اقتراحات له قسمه، ورقم القسم يساوي عدد نقاط الشهر في شريط السنة. الترقيم يبقى بالدرجة (12 ثم 12)، والاقتراحات المخفية في شهر تظهر كسطر «اعرض N أخرى في هذا الشهر» داخل القسم نفسه، و«عرض المزيد» ينقل العرض إلى أول اقتراح جديد.
- الاقتراحات صارت صفوفًا في قائمة الشهر (لا شبكة بطاقات): التاريخ مرة واحدة بالتدوين المزدوج، النوع مرة واحدة، والدرجة رقمًا فقط.
- لوحة السنة: حقل أيام الشهر تحت عنوانه مباشرة، وثلاث مناسبات على الأكثر لكل عمود، وكل الأعمدة تنتهي فوق حدّ الشاشة الأولى (1440×900). مفتاح اللوحة بنقاط محايدة يشرح الممتلئ والمفرّغ فقط.
- لا نص عربي أصغر من 13px (الأرقام المجدولة وحدها 12px).
- عنوان «مناسبات مقترحة لم تُضف بعد» في نافذة اليوم يظهر فقط عند وجود اقتراحات.
- الروابط بالبنفسجي؛ الأزرق للتعبئة فقط.
- شريط صفحات المعاينة في الاستوديو صار كبسولة من 13 جزءًا بنقاط الأيام، بلغة شريط السنة نفسها.
- لم يتغيّر: التقويم ما زال يفتح على أول شهر في الفترة (تغييره يتطلب تعديل اختبار e2e).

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

**Fix round after the independent review**
- Results: every month with suggestions has its section, and its count equals the month's ribbon count. Paging stays in score order (12, then 12 more); a month's unrevealed suggestions show as a «Show N more this month» row inside its own section, and «Show more» scrolls the first newly revealed row into view.
- Suggestions are rows of their month's list, not a card grid: the date once in dual-date notation, the kind once, the score as a number only.
- Year Planner: the month's day field sits directly under its header, at most three occasions per column, all twelve columns end above the 1440×900 fold; the legend uses neutral dots to explain filled against hollow only.
- No Arabic text below 13px (only tabular figures at 12px).
- The day panel's «suggested, not yet added» heading appears only when there are suggestions.
- Links are purple; blue is fill-only.
- The studio's page pager is now a 13-segment capsule with day dots, in the Year Ribbon's vocabulary.
- Unchanged: the calendar still opens on the span's first month (changing it would mean editing an e2e test).

## Screenshots
`screenshots/` (Arabic unless named English; desktop 1440, mobile 390; reduced motion; from a production build `next start`, except the two email-dependent captures noted below):
`home-desktop.png` / `home-mobile.png` (a filled plan: the planner shows the visitor's year, results as month sections), `home-first-viewport-desktop.png` (fresh visitor, 1440×900), `home-english-desktop.png`, `calendar-desktop.png` / `calendar-mobile.png` (March 2027), `calendar-list-desktop.png`, `calendar-empty-desktop.png`, `day-panel-desktop.png`, `custom-form-errors.png`, `studio-desktop.png` / `studio-mobile.png`, `download-dialog-desktop.png` / `download-dialog-mobile.png`, `download-dialog-errors.png` (validation), `download-dialog-server-error.png` (production build without an email driver), `privacy-desktop.png`.
`download-success-desktop.png` and `download-page-preparing.png` need the in-memory email outbox, which production refuses, so they come from `next dev` with the dev indicator hidden. Mobile full-page captures show the fixed bottom nav and plan bar mid-page (a full-page capture artefact).

## المراجعة النهائية / Final review

**بالعربية.** راجع مراجعٌ مستقلٌّ هذه النسخة مرتين (مراجعة كاملة ثم جولة تصحيح واحدة، وهي الحدّ في عمل غير مُشرَف عليه). الحكم الأخير: «تصحيح». حُلّت معظم الإصلاحات (أقسام الأشهر تطابق شريط السنة، اللوحة كاملة فوق الطيّة، لا نص عربي أصغر من 13px، الروابط بنفسجية، شريط صفحات الاستوديو). ما زال مفتوحًا:
- على الجوال (390px) صفّ الاقتراح يضغط عمود العنوان فتلتف الكلمات كلمةً في كل سطر؛ يلزم نقل الدرجة والزر تحت العنوان دون `sm`.
- بعض أقسام الأشهر (أغسطس، أكتوبر–ديسمبر) تظهر بعنوان وزرّ توسيع بلا أي مناسبة ظاهرة، ويوجد زرّا «عرض المزيد» للأمر نفسه.
- التقويم يفتح على شهر يناير الفارغ (أُجّل لأنه يتطلب تعديل اختبار e2e).
- ملاحظة: PRODUCT.md يسجّل أن ويفز اختارت سابقًا موقعًا تقليديًا بلا فكرة بصرية؛ هذه النسخة استكشاف مقصود طُلب الآن.

**English.** An independent finish reviewer reviewed this version twice (a full review, then one correction round, the limit for an unattended run). Final disposition: **fix**. Most fixes are resolved: month sections match the ribbon, the whole planner sits above the fold, no Arabic text is below 13px, links are purple, and the studio pager is a ribbon. Still open:
- At 390px a suggestion row crushes its title column, wrapping one word per line. Below `sm` the score and button should stack under the title.
- Some month sections (August, October–December) show a heading and an expander with no visible occasion, and two "show more" controls do the same job.
- The calendar opens on an empty January (deferred: it means editing an existing e2e test).
- Note: PRODUCT.md records that Waves previously chose a conventional, no-concept site; this variant is a deliberate concept exploration requested now.

Gates on this branch: typecheck ✓, unit tests 189/189 ✓, build ✓, e2e (home, plan, site-shell, shell, calendar, studio, studio-look) 44/44 ✓, download + journey 4/4 ✓ (run on their own).
