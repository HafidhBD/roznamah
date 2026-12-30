-- Wording review and the public relations, marketing and media fields, for calendars already in use: the seed
-- only inserts what is missing. A text is changed only while it still reads as we first wrote it, so an edit
-- made in the admin panel stays.
UPDATE taxonomy_terms SET label_en = 'HR & labor' WHERE "group" = 'field' AND key = 'hr' AND label_en = 'HR & labour';
--> statement-breakpoint
INSERT INTO taxonomy_terms ("group", key, label_ar, label_en, sort) VALUES ('field', 'pr', 'العلاقات العامة', 'Public relations', 14) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO taxonomy_terms ("group", key, label_ar, label_en, sort) VALUES ('field', 'marketing', 'التسويق', 'Marketing', 15) ON CONFLICT DO NOTHING;
--> statement-breakpoint
INSERT INTO taxonomy_terms ("group", key, label_ar, label_en, sort) VALUES ('field', 'media', 'الإعلام', 'Media', 16) ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE taxonomy_terms SET label_ar = 'العملاء والمستهلكون' WHERE "group" = 'audience' AND key = 'customers' AND label_ar = 'العملاء/المستهلكون';
--> statement-breakpoint
UPDATE taxonomy_terms SET label_en = 'Customers and consumers' WHERE "group" = 'audience' AND key = 'customers' AND label_en = 'Customers / consumers';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'انشروا قصة مصورة تربط تاريخ مؤسستكم بمسيرة التأسيس، وزيّنوا مقرّكم بالهوية البصرية للمناسبة.', updated_at = now() WHERE slug = 'founding-day' AND content_idea_ar = 'انشروا قصة مصورة تربط تاريخ جهتكم بمسيرة التأسيس، وزيّنوا مقرّكم بالهوية البصرية للمناسبة.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Publish a visual story linking your organization’s history to the founding journey and decorate your premises with the occasion’s identity.', updated_at = now() WHERE slug = 'founding-day' AND content_idea_en = 'Publish a visual story linking your organisation’s history to the founding journey and decorate your premises with the occasion’s identity.';
--> statement-breakpoint
UPDATE events SET description_en = 'An annual occasion, set by royal decision, honoring the Saudi flag and what it stands for.', updated_at = now() WHERE slug = 'flag-day' AND description_en = 'An annual occasion, set by royal decision, honouring the Saudi flag and what it stands for.';
--> statement-breakpoint
UPDATE events SET description_ar = 'ذكرى الإعلان عن رؤية المملكة 2030 عام 2016م، وفرصة لعرض إسهام مؤسستك في مستهدفاتها.', updated_at = now() WHERE slug = 'vision-2030-anniversary' AND description_ar = 'ذكرى الإعلان عن رؤية المملكة 2030 عام 2016م، وفرصة لعرض إسهام الجهة في مستهدفاتها.';
--> statement-breakpoint
UPDATE events SET description_en = 'Anniversary of the announcement of Saudi Vision 2030 in 2016; a chance to show your organization’s contribution to its goals.', updated_at = now() WHERE slug = 'vision-2030-anniversary' AND description_en = 'Anniversary of the announcement of Saudi Vision 2030 in 2016; a chance to show your organisation’s contribution to its goals.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'اعرضوا في منشور أو تقرير موجز أبرز ما حققته مؤسستكم من مستهدفات الرؤية خلال العام.', updated_at = now() WHERE slug = 'vision-2030-anniversary' AND content_idea_ar = 'اعرضوا في منشور أو تقرير موجز أبرز ما حققته جهتكم من مستهدفات الرؤية خلال العام.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Share a short post or report on what your organization achieved against Vision targets this year.', updated_at = now() WHERE slug = 'vision-2030-anniversary' AND content_idea_en = 'Share a short post or report on what your organisation achieved against Vision targets this year.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'أصدروا تهنئة رسمية بالعام الهجري الجديد مع بطاقة تحمل هوية المؤسسة.', updated_at = now() WHERE slug = 'hijri-new-year' AND content_idea_ar = 'أصدروا تهنئة رسمية بالعام الهجري الجديد مع بطاقة تحمل هوية الجهة.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'أبرزوا برنامجًا تعليميًا أو منحة تدريبية تقدمها مؤسستكم مع قصة نجاح لأحد المستفيدين.', updated_at = now() WHERE slug = 'education-day' AND content_idea_ar = 'أبرزوا برنامجًا تعليميًا أو منحة تدريبية تقدمها جهتكم مع قصة نجاح لأحد المستفيدين.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Highlight a training program or scholarship your organization offers, with a beneficiary’s success story.', updated_at = now() WHERE slug = 'education-day' AND content_idea_en = 'Highlight a training programme or scholarship your organisation offers, with a beneficiary’s success story.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'سلّطوا الضوء على إنجازات الموظفات وبرامج التمكين في مؤسستكم بمحتوى مرئي وشهادات حقيقية.', updated_at = now() WHERE slug = 'women-day' AND content_idea_ar = 'سلّطوا الضوء على إنجازات الموظفات وبرامج التمكين في جهتكم بمحتوى مرئي وشهادات حقيقية.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Spotlight your female colleagues’ achievements and empowerment programs with visuals and real testimonials.', updated_at = now() WHERE slug = 'women-day' AND content_idea_en = 'Spotlight your female colleagues’ achievements and empowerment programmes with visuals and real testimonials.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Organize a small gesture for staff, such as a shared meal or a fun hour, and share the moments.', updated_at = now() WHERE slug = 'happiness-day' AND content_idea_en = 'Organise a small gesture for staff, such as a shared meal or a fun hour, and share the moments.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'شاركوا أرقام ترشيد المياه في مؤسستكم وأطلقوا تحديًا لخفض الاستهلاك.', updated_at = now() WHERE slug = 'water-day' AND content_idea_ar = 'شاركوا أرقام ترشيد المياه في جهتكم وأطلقوا تحديًا لخفض الاستهلاك.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Organize a group walk or friendly tournament for staff and share photos of the event.', updated_at = now() WHERE slug = 'sport-day' AND content_idea_en = 'Organise a group walk or friendly tournament for staff and share photos of the event.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم العالمي للصحة والسلامة في مكان العمل', updated_at = now() WHERE slug = 'safety-work-day' AND title_ar = 'اليوم العالمي للسلامة والصحة المهنية';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'شاركوا مؤشرات التحول الرقمي في مؤسستكم أو قدّموا ورشة عن الأمن السيبراني للموظفين.', updated_at = now() WHERE slug = 'telecom-day' AND content_idea_ar = 'شاركوا مؤشرات التحول الرقمي في جهتكم أو قدّموا ورشة عن الأمن السيبراني للموظفين.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'نظّموا زيارة جماعية لمتحف محلي أو شاركوا صورًا ومقتنيات تعبّر عن تاريخ مؤسستكم.', updated_at = now() WHERE slug = 'museum-day' AND content_idea_ar = 'نظّموا زيارة جماعية لمتحف محلي أو شاركوا صورًا ومقتنيات تعبّر عن تاريخ جهتكم.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Arrange a group visit to a local museum or share objects and photos from your organization’s history.', updated_at = now() WHERE slug = 'museum-day' AND content_idea_en = 'Arrange a group visit to a local museum or share objects and photos from your organisation’s history.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم العالمي للبيئة', updated_at = now() WHERE slug = 'environment-day' AND title_ar = 'يوم البيئة العالمي';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم العالمي للمتبرّعين بالدم', updated_at = now() WHERE slug = 'blood-donor-day' AND title_ar = 'اليوم العالمي للتبرع بالدم';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي للتحويلات المالية العائلية', updated_at = now() WHERE slug = 'remittances-day' AND title_ar = 'اليوم الدولي للتحويلات الأسرية';
--> statement-breakpoint
UPDATE events SET description_en = 'A day recognizing how migrant workers support their families and their home economies.', updated_at = now() WHERE slug = 'remittances-day' AND description_en = 'A day recognising how migrant workers support their families and their home economies.';
--> statement-breakpoint
UPDATE events SET description_en = 'A day honoring public servants and their contribution to serving society.', updated_at = now() WHERE slug = 'public-service-day' AND description_en = 'A day honouring public servants and their contribution to serving society.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Recognize frontline staff and highlight service achievements for beneficiaries over the year.', updated_at = now() WHERE slug = 'public-service-day' AND content_idea_en = 'Recognise frontline staff and highlight service achievements for beneficiaries over the year.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي للبحارة', updated_at = now() WHERE slug = 'seafarer-day' AND title_ar = 'يوم البحّار';
--> statement-breakpoint
UPDATE events SET description_en = 'A day set by the International Maritime Organization to honor those working in maritime transport.', updated_at = now() WHERE slug = 'seafarer-day' AND description_en = 'A day set by the International Maritime Organization to honour those working in maritime transport.';
--> statement-breakpoint
UPDATE events SET title_ar = 'يوم المؤسسات المتناهية الصغر والصغيرة والمتوسطة', updated_at = now() WHERE slug = 'msme-day' AND title_ar = 'يوم المشاريع متناهية الصغر والصغيرة والمتوسطة';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Announce a support or financing program for entrepreneurs, or feature a start-up success story.', updated_at = now() WHERE slug = 'msme-day' AND content_idea_en = 'Announce a support or financing programme for entrepreneurs, or feature a start-up success story.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Announce a co-op training program or summer internships for young people.', updated_at = now() WHERE slug = 'youth-skills-day' AND content_idea_en = 'Announce a co-op training programme or summer internships for young people.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'عرّفوا بالمرافق الداعمة للأمهات في مؤسستكم، وانشروا نصائح من مختصين.', updated_at = now() WHERE slug = 'breastfeeding-week' AND content_idea_ar = 'عرّفوا بالمرافق الداعمة للأمهات في جهتكم، وانشروا نصائح من مختصين.';
--> statement-breakpoint
UPDATE events SET title_ar = 'يوم الشباب الدولي', updated_at = now() WHERE slug = 'youth-day' AND title_ar = 'اليوم الدولي للشباب';
--> statement-breakpoint
UPDATE events SET description_en = 'A day honoring humanitarian workers and supporting those affected around the world.', updated_at = now() WHERE slug = 'humanitarian-day' AND description_en = 'A day honouring humanitarian workers and supporting those affected around the world.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي للمسنين', updated_at = now() WHERE slug = 'older-persons-day' AND title_ar = 'اليوم الدولي لكبار السن';
--> statement-breakpoint
UPDATE events SET description_en = 'A day honoring older persons and raising awareness of their rights and needs.', updated_at = now() WHERE slug = 'older-persons-day' AND description_en = 'A day honouring older persons and raising awareness of their rights and needs.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم العالمي للمعلمين', updated_at = now() WHERE slug = 'teachers-day' AND title_ar = 'اليوم العالمي للمعلم';
--> statement-breakpoint
UPDATE events SET description_en = 'A day recognizing teachers and their role in shaping generations.', updated_at = now() WHERE slug = 'teachers-day' AND description_en = 'A day recognising teachers and their role in shaping generations.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي للطفلة', updated_at = now() WHERE slug = 'girl-child-day' AND title_ar = 'اليوم الدولي للفتاة';
--> statement-breakpoint
UPDATE events SET title_ar = 'يوم الأغذية العالمي', updated_at = now() WHERE slug = 'world-food-day' AND title_ar = 'اليوم العالمي للأغذية';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم العالمي لمرضى السكري', updated_at = now() WHERE slug = 'diabetes-day' AND title_ar = 'اليوم العالمي للسكري';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي للمتطوعين من أجل التنمية الاقتصادية والاجتماعية', updated_at = now() WHERE slug = 'volunteer-day' AND title_ar = 'اليوم الدولي للتطوع';
--> statement-breakpoint
UPDATE events SET title_en = 'International Volunteer Day for Economic and Social Development', updated_at = now() WHERE slug = 'volunteer-day' AND title_en = 'International Volunteer Day';
--> statement-breakpoint
UPDATE events SET description_en = 'A day recognizing volunteers and encouraging volunteering.', updated_at = now() WHERE slug = 'volunteer-day' AND description_en = 'A day recognising volunteers and encouraging volunteering.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Recognize staff volunteers and announce next year’s volunteering opportunities.', updated_at = now() WHERE slug = 'volunteer-day' AND content_idea_en = 'Recognise staff volunteers and announce next year’s volunteering opportunities.';
--> statement-breakpoint
UPDATE events SET title_ar = 'يوم الطيران المدني الدولي', updated_at = now() WHERE slug = 'civil-aviation-day' AND title_ar = 'اليوم العالمي للطيران المدني';
--> statement-breakpoint
UPDATE events SET description_ar = 'أول أيام السنة الميلادية، وبداية الخطط والميزانيات والحملات السنوية لدى أغلب المؤسسات.', updated_at = now() WHERE slug = 'gregorian-new-year' AND description_ar = 'أول أيام السنة الميلادية، وبداية الخطط والميزانيات والحملات السنوية لدى أغلب الجهات.';
--> statement-breakpoint
UPDATE events SET description_en = 'The first day of the Gregorian year, when most organizations start their annual plans, budgets and campaigns.', updated_at = now() WHERE slug = 'gregorian-new-year' AND description_en = 'The first day of the Gregorian year, when most organisations start their annual plans, budgets and campaigns.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Offer family deals and activities during the break, or a volunteering program for students.', updated_at = now() WHERE slug = 'school-midyear-break' AND content_idea_en = 'Offer family deals and activities during the break, or a volunteering programme for students.';
--> statement-breakpoint
UPDATE events SET description_en = 'An annual forum in Riyadh bringing media organizations and content creators together on the future of media.', updated_at = now() WHERE slug = 'saudi-media-forum' AND description_en = 'An annual forum in Riyadh bringing media organisations and content creators together on the future of media.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'شاركوا في جلسات المنتدى أو انشروا رؤية مؤسستكم في الإعلام والاتصال.', updated_at = now() WHERE slug = 'saudi-media-forum' AND content_idea_ar = 'شاركوا في جلسات المنتدى أو انشروا رؤية جهتكم في الإعلام والاتصال.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Take part in the sessions or publish your organization’s view on media and communication.', updated_at = now() WHERE slug = 'saudi-media-forum' AND content_idea_en = 'Take part in the sessions or publish your organisation’s view on media and communication.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'استضيفوا متحدثًا من مؤسستكم في برنامج إذاعي، أو أطلقوا حلقة صوتية قصيرة.', updated_at = now() WHERE slug = 'radio-day' AND content_idea_ar = 'استضيفوا متحدثًا من جهتكم في برنامج إذاعي، أو أطلقوا حلقة صوتية قصيرة.';
--> statement-breakpoint
UPDATE events SET description_en = 'A day honoring mothers across much of the Arab world, and one of the busiest seasons for gifts and greetings.', updated_at = now() WHERE slug = 'mothers-day' AND description_en = 'A day honouring mothers across much of the Arab world, and one of the busiest seasons for gifts and greetings.';
--> statement-breakpoint
UPDATE events SET description_ar = 'يوم يحتفي بفن الحكاية وروايتها، وفرصة لسرد قصة مؤسستك وإنجازاتها.', updated_at = now() WHERE slug = 'storytelling-day' AND description_ar = 'يوم يحتفي بفن الحكاية وروايتها، وفرصة لسرد قصة الجهة وإنجازاتها.';
--> statement-breakpoint
UPDATE events SET description_en = 'A day celebrating the art of telling stories, and a chance to tell your organization’s story.', updated_at = now() WHERE slug = 'storytelling-day' AND description_en = 'A day celebrating the art of telling stories, and a chance to tell your organisation’s story.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'اروُوا قصة نشأة مؤسستكم أو قصة عميل في محتوى قصير بأسلوب قصصي.', updated_at = now() WHERE slug = 'storytelling-day' AND content_idea_ar = 'اروُوا قصة نشأة جهتكم أو قصة عميل في محتوى قصير بأسلوب قصصي.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Tell how your organization began, or a customer’s story, in a short narrative piece.', updated_at = now() WHERE slug = 'storytelling-day' AND content_idea_en = 'Tell how your organisation began, or a customer’s story, in a short narrative piece.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Recognize an innovative idea from staff, or launch an ideas challenge.', updated_at = now() WHERE slug = 'creativity-innovation-day' AND content_idea_en = 'Recognise an innovative idea from staff, or launch an ideas challenge.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'اعرضوا كواليس تصميم منتج أو هوية مؤسستكم، أو كرّموا فريق التصميم.', updated_at = now() WHERE slug = 'world-design-day' AND content_idea_ar = 'اعرضوا كواليس تصميم منتج أو هوية جهتكم، أو كرّموا فريق التصميم.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Show behind-the-scenes of a product or brand design, or recognize your design team.', updated_at = now() WHERE slug = 'world-design-day' AND content_idea_en = 'Show behind-the-scenes of a product or brand design, or recognise your design team.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Organize a staff walk or a step challenge with small prizes.', updated_at = now() WHERE slug = 'saudi-walking-day' AND content_idea_en = 'Organise a staff walk or a step challenge with small prizes.';
--> statement-breakpoint
UPDATE events SET description_en = 'A worldwide day honoring workers and their contribution, and highlighting their rights and decent work.', updated_at = now() WHERE slug = 'labour-day' AND description_en = 'A worldwide day honouring workers and their contribution, and highlighting their rights and decent work.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Thank the journalists who cover your sector, or refresh your media center.', updated_at = now() WHERE slug = 'press-freedom-day' AND content_idea_en = 'Thank the journalists who cover your sector, or refresh your media centre.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Share your standout campaign of the year and its lessons, or recognize your marketing team.', updated_at = now() WHERE slug = 'marketing-day' AND content_idea_en = 'Share your standout campaign of the year and its lessons, or recognise your marketing team.';
--> statement-breakpoint
UPDATE events SET description_en = 'Recognizes parents’ role and sacrifices in raising children and caring for the family.', updated_at = now() WHERE slug = 'parents-day' AND description_en = 'Recognises parents’ role and sacrifices in raising children and caring for the family.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Post a message honoring parents, or give staff a flexible hour with their families.', updated_at = now() WHERE slug = 'parents-day' AND content_idea_en = 'Post a message honouring parents, or give staff a flexible hour with their families.';
--> statement-breakpoint
UPDATE events SET description_en = 'A day honoring fathers, and a season for gifts and greetings.', updated_at = now() WHERE slug = 'fathers-day' AND description_en = 'A day honouring fathers, and a season for gifts and greetings.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي لمكافحة إساءة استعمال المخدرات والاتجار غير المشروع بها', updated_at = now() WHERE slug = 'anti-drug-day' AND title_ar = 'اليوم الدولي لمكافحة المخدرات';
--> statement-breakpoint
UPDATE events SET title_en = 'International Day against Drug Abuse and Illicit Trafficking', updated_at = now() WHERE slug = 'anti-drug-day' AND title_en = 'International Day against Drug Abuse';
--> statement-breakpoint
UPDATE events SET description_ar = 'يوم يحتفي بوسائل التواصل الاجتماعي ودورها في تواصل المؤسسات مع جمهورها.', updated_at = now() WHERE slug = 'social-media-day' AND description_ar = 'يوم يحتفي بوسائل التواصل الاجتماعي ودورها في تواصل الجهات مع جمهورها.';
--> statement-breakpoint
UPDATE events SET description_en = 'A day celebrating social media and its role in how organizations talk with their audiences.', updated_at = now() WHERE slug = 'social-media-day' AND description_en = 'A day celebrating social media and its role in how organisations talk with their audiences.';
--> statement-breakpoint
UPDATE events SET description_ar = 'يوم يحتفي بمهنة العلاقات العامة ودورها في بناء سمعة المؤسسات وثقة الجمهور.', updated_at = now() WHERE slug = 'pr-day' AND description_ar = 'يوم يحتفي بمهنة العلاقات العامة ودورها في بناء سمعة الجهات وثقة الجمهور.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'كرّموا فريق الاتصال، وشاركوا أبرز ما حققه في بناء صورة المؤسسة.', updated_at = now() WHERE slug = 'pr-day' AND content_idea_ar = 'كرّموا فريق الاتصال، وشاركوا أبرز ما حققه في بناء صورة الجهة.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Recognize your communications team and share what it achieved for your reputation.', updated_at = now() WHERE slug = 'pr-day' AND content_idea_en = 'Recognise your communications team and share what it achieved for your reputation.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي للترجمة', updated_at = now() WHERE slug = 'translation-day' AND title_ar = 'اليوم العالمي للترجمة';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Recognize translators on your team, or launch your content in another language.', updated_at = now() WHERE slug = 'translation-day' AND content_idea_en = 'Recognise translators on your team, or launch your content in another language.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي للبُنّ', updated_at = now() WHERE slug = 'coffee-day' AND title_ar = 'اليوم العالمي للقهوة';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Surprise customers with a thank-you, recognize service teams and share what you improved from their feedback.', updated_at = now() WHERE slug = 'cx-day' AND content_idea_en = 'Surprise customers with a thank-you, recognise service teams and share what you improved from their feedback.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Share your quality indicators, or recognize a team that raised service standards.', updated_at = now() WHERE slug = 'quality-day' AND content_idea_en = 'Share your quality indicators, or recognise a team that raised service standards.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'أطلقوا فيديو قصيرًا عن مؤسستكم، أو شاركوا أبرز ظهور إعلامي لكم هذا العام.', updated_at = now() WHERE slug = 'television-day' AND content_idea_ar = 'أطلقوا فيديو قصيرًا عن جهتكم، أو شاركوا أبرز ظهور إعلامي لكم هذا العام.';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Release a short video about your organization, or share your top media appearance of the year.', updated_at = now() WHERE slug = 'television-day' AND content_idea_en = 'Release a short video about your organisation, or share your top media appearance of the year.';
--> statement-breakpoint
UPDATE events SET content_idea_ar = 'أبرزوا ما تقدّمه مؤسستكم لحماية حقوق الموظفين والعملاء، أو شاركوا في مبادرة مجتمعية.', updated_at = now() WHERE slug = 'human-rights-day' AND content_idea_ar = 'أبرزوا ما تقدّمه جهتكم لحماية حقوق الموظفين والعملاء، أو شاركوا في مبادرة مجتمعية.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم العالمي للأحياء البرية', updated_at = now() WHERE slug = 'wildlife-day' AND title_ar = 'اليوم العالمي للحياة البرية';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم العالمي للامتناع عن تعاطي التبغ', updated_at = now() WHERE slug = 'no-tobacco-day' AND title_ar = 'اليوم العالمي للامتناع عن التدخين';
--> statement-breakpoint
UPDATE events SET title_en = 'World No-Tobacco Day', updated_at = now() WHERE slug = 'no-tobacco-day' AND title_en = 'World No Tobacco Day';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Support staff who want to quit with a cessation program and share awareness messages.', updated_at = now() WHERE slug = 'no-tobacco-day' AND content_idea_en = 'Support staff who want to quit with a cessation programme and share awareness messages.';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم العالمي للدراجة الهوائية', updated_at = now() WHERE slug = 'bicycle-day' AND title_ar = 'اليوم العالمي للدراجات الهوائية';
--> statement-breakpoint
UPDATE events SET content_idea_en = 'Organize a staff bike ride, or add bike parking at your premises.', updated_at = now() WHERE slug = 'bicycle-day' AND content_idea_en = 'Organise a staff bike ride, or add bike parking at your premises.';
--> statement-breakpoint
UPDATE events SET title_en = 'World Day to Combat Desertification and Drought', updated_at = now() WHERE slug = 'desertification-day' AND title_en = 'Desertification and Drought Day';
--> statement-breakpoint
UPDATE events SET title_ar = 'اليوم الدولي لنقاوة الهواء من أجل سماء زرقاء', updated_at = now() WHERE slug = 'clean-air-day' AND title_ar = 'اليوم الدولي لنقاء الهواء من أجل سماء زرقاء';
--> statement-breakpoint
INSERT INTO event_tags (event_id, term_id, weight)
SELECT e.id, t.id, v.weight
FROM (VALUES
  ('founding-day', 'pr', 3),
  ('founding-day', 'marketing', 2),
  ('founding-day', 'media', 3),
  ('flag-day', 'pr', 2),
  ('flag-day', 'media', 2),
  ('national-day', 'pr', 3),
  ('national-day', 'marketing', 3),
  ('national-day', 'media', 3),
  ('vision-2030-anniversary', 'pr', 3),
  ('vision-2030-anniversary', 'media', 2),
  ('ramadan-start', 'pr', 3),
  ('ramadan-start', 'marketing', 3),
  ('eid-al-fitr', 'pr', 3),
  ('eid-al-fitr', 'marketing', 3),
  ('eid-al-adha', 'pr', 3),
  ('eid-al-adha', 'marketing', 3),
  ('mother-language-day', 'media', 2),
  ('women-day', 'marketing', 2),
  ('consumer-rights-day', 'pr', 2),
  ('consumer-rights-day', 'marketing', 2),
  ('happiness-day', 'pr', 2),
  ('happiness-day', 'marketing', 2),
  ('heritage-day', 'media', 1),
  ('book-day', 'marketing', 1),
  ('book-day', 'media', 2),
  ('telecom-day', 'media', 2),
  ('public-service-day', 'pr', 2),
  ('msme-day', 'marketing', 1),
  ('humanitarian-day', 'pr', 2),
  ('charity-day', 'pr', 2),
  ('literacy-day', 'media', 2),
  ('tourism-day', 'marketing', 2),
  ('volunteer-day', 'pr', 2),
  ('anti-corruption-day', 'media', 1),
  ('arabic-language-day', 'media', 3),
  ('year-end', 'pr', 3),
  ('year-end', 'marketing', 2),
  ('white-friday', 'marketing', 3),
  ('back-to-school', 'marketing', 3),
  ('riyadh-season', 'marketing', 3),
  ('riyadh-season', 'media', 2),
  ('summer-vacation-start', 'marketing', 2),
  ('gregorian-new-year', 'pr', 2),
  ('gregorian-new-year', 'marketing', 2),
  ('ces', 'marketing', 1),
  ('billion-followers-summit', 'pr', 2),
  ('billion-followers-summit', 'marketing', 3),
  ('billion-followers-summit', 'media', 3),
  ('data-privacy-day', 'marketing', 1),
  ('data-privacy-day', 'media', 2),
  ('saudi-media-forum', 'pr', 3),
  ('saudi-media-forum', 'marketing', 2),
  ('saudi-media-forum', 'media', 3),
  ('radio-day', 'pr', 2),
  ('radio-day', 'marketing', 1),
  ('radio-day', 'media', 3),
  ('school-eid-al-fitr-break', 'marketing', 2),
  ('mothers-day', 'marketing', 3),
  ('storytelling-day', 'marketing', 3),
  ('storytelling-day', 'media', 3),
  ('social-responsibility-day', 'pr', 3),
  ('leap', 'pr', 2),
  ('leap', 'marketing', 2),
  ('world-art-day', 'marketing', 2),
  ('world-art-day', 'media', 2),
  ('creativity-innovation-day', 'marketing', 3),
  ('creativity-innovation-day', 'media', 2),
  ('ip-day', 'marketing', 2),
  ('ip-day', 'media', 2),
  ('athr-festival', 'pr', 2),
  ('athr-festival', 'marketing', 3),
  ('athr-festival', 'media', 2),
  ('world-design-day', 'marketing', 3),
  ('world-design-day', 'media', 2),
  ('press-freedom-day', 'pr', 3),
  ('press-freedom-day', 'media', 3),
  ('school-eid-al-adha-break', 'marketing', 2),
  ('marketing-day', 'marketing', 3),
  ('marketing-day', 'media', 2),
  ('fathers-day', 'marketing', 3),
  ('social-media-day', 'pr', 3),
  ('social-media-day', 'marketing', 3),
  ('social-media-day', 'media', 3),
  ('chocolate-day', 'marketing', 2),
  ('pr-day', 'pr', 3),
  ('pr-day', 'marketing', 2),
  ('pr-day', 'media', 3),
  ('esports-world-cup', 'marketing', 2),
  ('esports-world-cup', 'media', 2),
  ('emoji-day', 'pr', 1),
  ('emoji-day', 'marketing', 2),
  ('emoji-day', 'media', 2),
  ('friendship-day', 'pr', 2),
  ('sisters-day', 'marketing', 2),
  ('photography-day', 'marketing', 2),
  ('photography-day', 'media', 3),
  ('entrepreneurs-day', 'marketing', 2),
  ('bayah-anniversary', 'pr', 2),
  ('sign-languages-day', 'media', 2),
  ('translation-day', 'pr', 1),
  ('translation-day', 'media', 3),
  ('coffee-day', 'marketing', 2),
  ('cx-day', 'pr', 2),
  ('cx-day', 'marketing', 3),
  ('fii', 'pr', 2),
  ('tolerance-day', 'pr', 2),
  ('television-day', 'pr', 2),
  ('television-day', 'marketing', 2),
  ('television-day', 'media', 3),
  ('riyadh-lions', 'pr', 2),
  ('riyadh-lions', 'marketing', 3),
  ('riyadh-lions', 'media', 2),
  ('human-rights-day', 'pr', 1),
  ('human-rights-day', 'media', 1)
) AS v (slug, field, weight)
JOIN events e ON e.slug = v.slug
JOIN taxonomy_terms t ON t."group" = 'field' AND t.key = v.field
ON CONFLICT DO NOTHING;
