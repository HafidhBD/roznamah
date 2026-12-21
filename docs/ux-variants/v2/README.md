# النسخة 2 — «بروفة الطباعة» / v2 — The Press Proof

## بالعربية

### الفكرة
كل شاشة في الموقع بروفةُ طباعةٍ على طاولة الإضاءة: تقويم الزائر نفسه — مرسومًا بالمكوّن نفسه الذي يطبع ملف PDF — يُفرَض على ورقة طباعة بيضاء، حولها علامات القص، وتحتها سطر المواصفات (Slug)، ويُراجَع حيًّا أثناء البناء. بدل صورة عرضٍ ثابتة لا تتغيّر، وبدل شبكة بطاقات بجانب المنشئ.

### القرارات الأساسية
- **الأرضية:** طاولة إضاءة بنفسجية رمادية باردة (#EFEDF3، لا كريمي أبدًا). الأوراق بيضاء بزوايا 3px وظل الورق. أدوات التحكم ألواح بيضاء مسطّحة بخط شعري وزوايا 8px؛ فيعرف الزائر دائمًا ما هو «المُخرَج» وما هو «الأداة».
- **العلامات المطبعية محصورة في ثلاثة أماكن فقط:** علامات القص عند زوايا الورقة، وسطر المواصفات، وشريط الألوان بأحبار ويفز (بنفسجي #662D91، أزرق #3399D6، حبر #1A1523، لافندر #CDB8E0) مع علامة التسجيل.
- **الخطوط:** Noto Kufi Arabic 700 للعناوين (كوفي الطباعة السعودية)، وIBM Plex Sans Arabic للواجهة والنصوص، والأرقام جدولية.
- **الواجهة الأولى:** ورقة طباعة عريضة واحدة: في هامشها العلوي العنوان «عامك بتوقيعك» والسطر التمهيدي، وفي جسمها الغلاف وأول شهر مشغول متجاوران مع خط الطيّ، وفي هامشها السفلي الأرقام الحيّة وزر «خطّط تقويمك». تحت الورقة سطر المواصفات «إهداء من ويفز · A4 · 210×297 مم · نزف 3 مم · علامات قص» وشريط الألوان. على الجوال يُفرَض الشهر وحده.
- **التوقيع — البروفة الحيّة:** من عرض 1024px يعمل منشئ الخطة في عمودين: الخطوات والاقتراحات في العمود الرئيسي، وبروفة لاصقة لصفحة شهر واحدة في الجانب، مبنية بـ `assembleSnapshot` من تصميم الزائر ومسودته الحالية. عند إضافة مناسبة تنتقل البروفة إلى شهرها وتحطّ علامة تسجيل على يومها (600ms). على الجوال يحمل شريط الخطة العائم صورة مصغّرة للصفحة نفسها.
- **الحركة:** الورقة «تُوضَع على الطاولة»: تنزلق 12px ويكبر ظلها (400ms، تباطؤ أسّي)، والعلامات تُحبَّر. بلا ارتداد، وفورية مع تقليل الحركة.
- **الصفحات:** التقويم ورقةُ شهرٍ بعلامات قص وسطر مواصفات، والحالة الفارغة ورقة بروفة فارغة؛ الاستوديو يضع المعاينة على الطاولة بعلامات القص؛ نافذة التحميل «بطاقة إرسال للمطبعة» بشريط الألوان؛ صفحة التحميل «بطاقة طلب» بحالتها؛ الخصوصية على ورقة.
- **نطاق التغيير:** كل رموز العالم الجديد محصورة تحت `.rz-site` (على `<body>` الموقع فقط) أو بأسماء رموز جديدة؛ لوحة الإدارة والبريد بلا تغيير. لم يُمسّ مستند التقويم المطبوع.

## English

### Idea
Every screen is a printer's proof on a light table. The visitor's own calendar — drawn by the very component that prints the PDF — is imposed on a white press sheet with crop marks outside its corners and a slug line of real spec facts beneath, and it is proofed live while they build. It refuses the static hero mock-up and the card grid beside the builder.

### Key decisions
- **Ground:** a cool violet-grey light table (#EFEDF3, never cream). Paper is white with 3px corners and the Paper shadow. Controls are flat white panels with a hairline and 8px corners, so output and tool never blur.
- **Print marks rationed to three places:** crop marks at sheet corners, slug lines, and a colour bar in the Waves inks (purple, blue, ink, lavender) closed by a registration target.
- **Type:** Noto Kufi Arabic 700 for headings, IBM Plex Sans Arabic for UI and body, tabular numerals throughout.
- **First viewport:** one wide press sheet — H1 and lead in its head margin, the real cover and first busy month imposed side by side with a dashed fold, live counts and the CTA in its foot margin; slug «إهداء من ويفز · A4 · 210×297 مم · نزف 3 مم · علامات قص» and the colour bar under it. Phones impose the month alone. (The `hero-eyebrow` element lives in the slug, so it no longer reads as a kicker.)
- **Signature — the live proof:** from 1024px the plan builder runs in two columns with a sticky month-page proof at the end side, assembled client-side with `assembleSnapshot` from the visitor's design and current draft. Adding an occasion turns the proof to its month and lands a registration mark on its day (600ms). On phones the floating plan bar carries a proof thumbnail.
- **Motion grammar:** a sheet is laid on the table (12px slide + shadow growth, 400ms expo-out); marks ink in; no bounce; instant under reduced motion.
- **Surfaces:** calendar month on a marked sheet with a slug; an empty calendar is a blank proof sheet; the studio preview stands on the table with crop marks and a page slug; the download dialog is a press docket with the colour bar; the download page is a job ticket; privacy sits on a sheet.
- **Isolation:** all world tokens are scoped to `.rz-site` (site `<body>` only) or new token names, so the admin panel and email are unchanged. Calendar-document components were not modified.

### What changed
`src/app/globals.css` (scoped world tokens, browser surfaces, motion), `src/app/(site)/{layout,page,privacy/page}.tsx`, `src/components/site/press.tsx` (new: Sheet, CropMarks, Slug, ColorBar, RegMark), `src/components/plan-builder/LiveProof.tsx` (new), PlanBuilder, RecommendationCard, HeroPreview, HowItWorks, header/footer/nav, CalendarApp, MonthView, ListView, Modal, DayPanel, StudioPanel, StudioPreview, DownloadDialog, DownloadStatusView, `ui/Button` (new `lg` size), `ui/SegmentedControl` track, four new i18n keys per language, DESIGN.md and `.impeccable/design.json`.

### Screenshots (`screenshots/`)
Required: `home-desktop.png`, `home-mobile.png`, `calendar-desktop.png`, `calendar-mobile.png`, `studio-desktop.png`, `studio-mobile.png`, `download-dialog-desktop.png`, `download-dialog-mobile.png`. Extra: `home-desktop-en.png`, `live-proof-desktop.png`, `day-panel-desktop.png`, `calendar-empty-desktop.png`, `download-dialog-errors-mobile.png`, `download-page-notfound-mobile.png`, `privacy-desktop.png`. All captured from a production build (`next start`) with reduced motion, deviceScaleFactor 1; provenance: browser captures of this branch's own pages, no generated imagery.
