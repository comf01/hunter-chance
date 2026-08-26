-- Hunter Chance — catalog seed (P0)
--
-- Canonical copy of the curated catalog: skills, interest tags, opportunities and their
-- skill/tag/source links. GENERATED — do not edit by hand.
-- Regenerate with: psql "$DATABASE_URL" -tAX -f supabase/dump_catalog.sql > supabase/seed.sql
-- See docs/decisions.md D10.
--
-- Contains catalog data only. No user rows (profiles, profile_maps, profile_skills,
-- profile_interests, opportunity_states, plans, plan_steps) are ever seeded.
--
-- Apply after the migrations:
--   supabase db push
--   psql "$DATABASE_URL" -f supabase/seed.sql
-- Re-runnable: every statement is ON CONFLICT DO NOTHING, so it never duplicates or
-- overwrites. To pick up edits made in the dashboard, regenerate this file instead.
--
-- Dictionary and opportunity ids are pinned so they stay stable across environments;
-- link rows resolve their parents by slug, so they stay readable in diffs.

begin;

-- ---------- skills (34) ----------
insert into public.skills (id, slug, name_ar, name_en, category) values
  ('88d7cd3f-4e66-4506-a591-1c238aa4ecfe', 'accounting', 'محاسبة', 'Accounting', 'finance'),
  ('08c5d978-a3dd-4f4e-849a-565a3722cdeb', 'ai_prompting', 'بناء تطبيقات وأوامر AI', 'AI prompting & LLM apps', 'tech'),
  ('4553c081-b69c-4c21-8647-85166cb9b831', 'arabic_writing', 'كتابة عربية متقنة', 'Arabic writing', 'language'),
  ('bd01eccb-8977-4129-a751-bf041e59c88f', 'automation', 'أتمتة (Zapier/Make/سكربتات)', 'Workflow automation', 'tech'),
  ('a4958018-7c13-427a-8bd8-de7f6a8990f3', 'backend_dev', 'تطوير Backend وقواعد بيانات', 'Backend development', 'tech'),
  ('15a82799-7501-4fe6-9d74-d42ecbe8fceb', 'community_building', 'بناء مجتمعات', 'Community building', 'marketing'),
  ('afca6ae0-552e-4c50-8897-c5d69feb15c8', 'content_writing', 'كتابة محتوى', 'Content writing', 'content'),
  ('83330904-f0a0-42b4-bafb-5bf03e95e23b', 'copywriting', 'كتابة إعلانية', 'Copywriting', 'marketing'),
  ('4faeecc7-e9c0-47a1-a219-98361fafd02b', 'crafts', 'حرف يدوية وتصنيع صغير', 'Crafts & small manufacturing', 'domain'),
  ('1494c5b7-b3c8-4e76-96f9-3210c70b6943', 'customer_support', 'دعم عملاء', 'Customer support', 'ops'),
  ('ba2dc96e-5905-414a-b53f-9201bc2cce2e', 'data_analysis', 'تحليل بيانات وتقارير', 'Data analysis', 'tech'),
  ('fb960314-8399-4749-bbb9-38c0ff1a4fe8', 'english_fluency', 'إنجليزية طليقة', 'English fluency', 'language'),
  ('4f55e581-20ee-4fc8-956b-801c1fa6af50', 'financial_modeling', 'نمذجة مالية', 'Financial modeling', 'finance'),
  ('5dc2d278-088b-42a9-9f7c-3c50bf1c05d8', 'graphic_design', 'تصميم جرافيك', 'Graphic design', 'design'),
  ('148636d6-8ba4-4223-bdb1-b5abd2badd81', 'industry_expertise', 'خبرة قطاعية متخصصة', 'Domain / industry expertise', 'domain'),
  ('6e2ae3ab-8d2c-4bcf-bec7-de79239de1ed', 'local_network', 'شبكة علاقات محلية', 'Local business network', 'network'),
  ('948fe322-03fd-46c7-9983-6da39cb56093', 'logistics', 'لوجستيات وشحن', 'Logistics', 'ops'),
  ('bf86460a-f6f7-491c-944b-118eab74bdbf', 'mobile_dev', 'تطوير تطبيقات جوال', 'Mobile development', 'tech'),
  ('713e270f-4462-4a75-9931-638a67c701de', 'negotiation', 'تفاوض', 'Negotiation', 'sales'),
  ('b391374e-7d22-4d51-80d3-a8598970562c', 'no_code', 'أدوات no-code', 'No-code tools', 'tech'),
  ('2f8358ac-c708-45d6-9d2a-65ab98b136f8', 'paid_ads', 'إعلانات مدفوعة', 'Paid ads', 'marketing'),
  ('40546217-a68d-4f92-96fc-27fb14eae7e7', 'photography', 'تصوير', 'Photography', 'content'),
  ('a289e3b5-daab-4648-9d64-1dd9876daa84', 'project_management', 'إدارة مشاريع', 'Project management', 'ops'),
  ('bb892e41-52b8-40e8-afec-72f55c419bb2', 'public_speaking', 'التحدث أمام جمهور/كاميرا', 'On-camera presence', 'content'),
  ('75ef93c7-4ed2-4d88-9d31-78af37a84da8', 'research', 'بحث وتحليل سوق', 'Market research', 'domain'),
  ('4c05688c-be61-4200-a90e-90326f3ae7d0', 'sales', 'مبيعات وإقناع', 'Sales', 'sales'),
  ('158a15da-b9a9-4f86-be30-1091575001bb', 'seo', 'تحسين محركات البحث', 'SEO', 'marketing'),
  ('f2167176-a51d-4533-b063-54f8e71ecf81', 'social_media', 'إدارة سوشيال ميديا', 'Social media', 'marketing'),
  ('a6186707-330c-41e4-b13b-438436935798', 'sourcing', 'توريد وشراء منتجات', 'Product sourcing', 'ops'),
  ('431d2dc5-1174-4e5d-abf0-e10592f0fefa', 'teaching', 'تدريس وشرح', 'Teaching', 'domain'),
  ('af44c526-6bc9-4cc4-9bbb-25401bb8faf9', 'translation', 'ترجمة', 'Translation', 'language'),
  ('8d10c413-8a02-427e-abf4-f568cc5da6f3', 'ui_design', 'تصميم واجهات', 'UI design', 'design'),
  ('633aade1-596d-4449-9ac1-5f2b80396d52', 'video_editing', 'مونتاج فيديو', 'Video editing', 'content'),
  ('c302e95a-4dad-479e-aad2-dbf162f5930a', 'web_dev', 'تطوير ويب', 'Web development', 'tech')
on conflict do nothing;

-- ---------- interest_tags (20) ----------
insert into public.interest_tags (id, slug, name_ar, name_en) values
  ('a970894e-956f-46e0-8b68-570aee9b0a75', 'ai', 'ذكاء اصطناعي', 'AI'),
  ('ffafd739-94bc-4b2d-b0b0-5b48f4f5414c', 'automation', 'أتمتة', 'Automation'),
  ('f96b61f0-10b4-4573-9362-69a597429085', 'b2b', 'أعمال B2B', 'B2B'),
  ('c181b9b5-9a30-46b0-8cb8-289e12b58f69', 'creator_economy', 'صناعة المحتوى', 'Creator economy'),
  ('77db60f9-715c-4962-bdab-435237d52657', 'design', 'تصميم', 'Design'),
  ('e11252d0-bc76-4e16-963b-22674d071d7d', 'ecommerce', 'تجارة إلكترونية', 'E-commerce'),
  ('ba3eddb4-7dc6-4b45-88a5-7f329017f6d2', 'education', 'تعليم', 'Education'),
  ('38852661-e2ac-493a-a00e-16a2b5b82eab', 'fashion', 'أزياء', 'Fashion'),
  ('545d4293-f300-48e9-a78b-3b362326d617', 'finance_investing', 'مال واستثمار', 'Finance & investing'),
  ('d1ee4df7-ac41-42a5-9f9a-70dbafef7d3c', 'food', 'طعام', 'Food'),
  ('c760f5e3-ca0a-48b5-a9e6-92ded2bece2d', 'gaming', 'ألعاب', 'Gaming'),
  ('c4c69af5-75b6-4120-96cb-ec534c1d6218', 'health_fitness', 'صحة ولياقة', 'Health & fitness'),
  ('2dd11dc6-2e44-4761-a916-61fddbaa471c', 'local_services', 'خدمات محلية', 'Local services'),
  ('32f98d40-2266-4561-9ebc-429bf46bd21c', 'marketing', 'تسويق', 'Marketing'),
  ('f89ec424-a4fd-4ffa-bdb7-47717d1d9bae', 'parenting', 'أسرة وأطفال', 'Parenting'),
  ('420d98a4-61e8-4b14-be49-a9f1cce89d88', 'productivity', 'إنتاجية', 'Productivity'),
  ('8fdcf29d-6cdf-49f3-b8bc-0c2732333e96', 'real_estate', 'عقارات', 'Real estate'),
  ('cdcd1c97-aa73-4ab5-a502-7b3a006db5ad', 'saas', 'برمجيات كخدمة', 'SaaS'),
  ('f3b7f09c-30d0-4033-a658-360c89604091', 'sustainability', 'استدامة', 'Sustainability'),
  ('0690e6e6-8814-4bc3-93fe-a2d3a52fe07e', 'travel', 'سفر', 'Travel')
on conflict do nothing;

-- ---------- opportunities (26) ----------
insert into public.opportunities (
  id, slug, title_ar, title_en, summary_ar, summary_en, revenue_model_ar, revenue_model_en,
  category, capital_band, time_to_first_revenue_days, min_hours_per_week, difficulty,
  risk_level, market_scope, is_active
) values
  ('a8d00bbe-afa0-42aa-8c62-7d3b3281ddad', 'ai_content_ops_agency', 'إدارة محتوى تسويقي بمساعدة AI للشركات الصغيرة', 'AI-assisted content operations for SMB marketing', 'تخطيط وإنتاج محتوى شهري (مقالات، بريد، سوشيال) بسرعة عالية بفضل AI مع مراجعة بشرية تضمن الجودة والصوت.', 'Planning and producing monthly content (articles, email, social) at high speed with AI plus human review that guarantees quality and voice.', 'اشتراك شهري بحزمة محتوى', 'Monthly retainer per content package', 'ai_enabled_services', 'none', 14, 12, 2, 'medium', 'regional', 't'),
  ('2ef6383f-c60f-41e2-add7-a6f50020f5f0', 'ai_lead_qualification_assistants', 'مساعدات AI لتأهيل العملاء المحتملين للشركات الصغيرة', 'AI assistants for SMB lead qualification', 'بناء مساعد محادثة يرد على الاستفسارات ويؤهل العملاء على الموقع/واتساب لعيادات ووكالات ومعارض. يُباع كإعداد + اشتراك.', 'Building a chat assistant that answers inquiries and qualifies leads on web/WhatsApp for clinics, agencies and showrooms. Sold as setup + subscription.', 'رسوم إعداد + اشتراك شهري', 'Setup fee + monthly subscription', 'ai_enabled_services', 'micro', 30, 12, 3, 'medium', 'regional', 't'),
  ('e252aaf4-6dd0-4246-b009-d933fdc497ea', 'ar_en_localization_service', 'تعريب وتوطين عربي/إنجليزي بمساعدة AI', 'AR/EN localization with AI in the loop', 'توطين واجهات ومحتوى SaaS ومتاجر بين العربية والإنجليزية بجودة بشرية وسرعة AI. عميل واحد متكرر يكفي لبدء الدخل.', 'Localizing SaaS interfaces and store content between Arabic and English with human quality at AI speed. One recurring client is enough to start revenue.', 'أجر لكل كلمة/مشروع + عقود متكررة', 'Per-word/per-project + recurring contracts', 'ai_enabled_services', 'none', 14, 8, 2, 'medium', 'global', 't'),
  ('9dbaf12c-105d-49f6-a44d-5080af02d836', 'arabic_copywriting_service', 'كتابة إعلانية عربية لصفحات المتاجر', 'Arabic copywriting for e-commerce stores', 'كتابة صفحات هبوط ووصف منتجات ورسائل بريد للمتاجر العربية. طلب مستمر ومنافسة ضعيفة في الجودة العالية.', 'Landing pages, product descriptions and email copy for Arabic e-commerce stores. Steady demand and weak competition at the high-quality end.', 'أجر لكل صفحة/حزمة', 'Per-page or package fees', 'services', 'none', 7, 8, 2, 'low', 'regional', 't'),
  ('b8c17a95-277a-4f7c-a04b-21b9bc4bdbc1', 'arabic_smb_backoffice_saas', 'أداة SaaS عربية لقطاع صغير محدد', 'Arabic-first micro-SaaS for one SMB vertical', 'أداة بسيطة (حجوزات، فواتير، متابعة عملاء) مصممة لقطاع واحد في السوق العربي حيث الأدوات العالمية غير معرّبة أو معقدة.', 'A simple tool (bookings, invoicing, client follow-up) built for one vertical in the Arabic market where global tools are not localized or are too complex.', 'اشتراك شهري + رسوم إعداد', 'Monthly subscription + setup fee', 'micro_saas', 'small', 90, 20, 4, 'medium', 'regional', 't'),
  ('75974039-4bfb-4dfd-a6eb-4e76b6174fb0', 'arabic_youtube_niche_channel', 'قناة يوتيوب عربية في مجال غير مخدوم', 'Arabic YouTube channel in an under-served niche', 'محتوى عربي عميق في مجال قليل التغطية (تقني/مهني/مالي). الدخل من الرعايات والعمولات قبل عائد الإعلانات.', 'Deep Arabic content in a low-coverage niche (technical/professional/financial). Revenue from sponsorships and affiliates before ad revenue.', 'رعايات + عمولات + إعلانات لاحقًا', 'Sponsorships + affiliates + ads later', 'content_audience', 'micro', 90, 10, 3, 'medium', 'regional', 't'),
  ('bee5eaa5-60ce-45ad-b6d3-ccee0bc9f2f1', 'automation_agency_smb', 'أتمتة سير العمل للشركات الصغيرة (خدمة)', 'Done-for-you workflow automation for SMBs', 'ربط أدوات الشركة (نماذج، CRM، فواتير، واتساب) بأتمتة جاهزة توفر ساعات أسبوعية. تُباع كحزمة إعداد ثم صيانة شهرية.', 'Connecting a company''s tools (forms, CRM, invoicing, WhatsApp) with automations that save weekly hours. Sold as a setup package plus monthly maintenance.', 'رسوم إعداد + اشتراك صيانة شهري', 'Setup fee + monthly retainer', 'services', 'none', 14, 10, 2, 'low', 'regional', 't'),
  ('5aa779c8-0fdc-4814-97af-4052cb605e53', 'booking_systems_local_businesses', 'إعداد أنظمة حجز ومتابعة للعيادات والصالونات', 'Booking & follow-up systems for local service businesses', 'تركيب نظام حجز وتذكير وتقييمات لعيادات وصالونات ونوادٍ باستخدام أدوات جاهزة. يُباع بالزيارة المباشرة والإحالة.', 'Installing booking, reminders and reviews systems for clinics, salons and gyms using off-the-shelf tools. Sold via direct visits and referrals.', 'رسوم إعداد + اشتراك شهري', 'Setup fee + monthly subscription', 'local_digitization', 'none', 14, 10, 2, 'low', 'local', 't'),
  ('dc2e02cd-c1f5-43a7-8b8a-94bf0308bd48', 'chrome_extension_utility', 'إضافة متصفح تحل ألمًا ضيقًا في سير عمل معين', 'Chrome extension for one narrow workflow pain', 'إضافة متصفح مدفوعة أو freemium تحل مشكلة واحدة محددة لفئة مهنية (مثل تصدير بيانات، اختصارات، تنظيف واجهة). التوزيع عبر متجر الإضافات والبحث.', 'Paid or freemium browser extension solving one specific problem for a professional niche. Distribution via the extension store and search.', 'اشتراك شهري صغير أو دفعة واحدة', 'Small monthly subscription or one-time purchase', 'micro_saas', 'micro', 45, 10, 3, 'medium', 'global', 't'),
  ('120f9758-6047-4e06-932a-b4a9c4a60739', 'cohort_course_professional_skill', 'دورة جماعية مدفوعة لمهارة مهنية بالعربية', 'Paid cohort course for a professional skill in Arabic', 'دورة مباشرة لمجموعة صغيرة تُدرّس مهارة يطلبها سوق العمل، تُباع قبل التسجيل لتأكيد الطلب. التكرار كل شهرين.', 'Live course for a small group teaching a skill the job market demands, sold before recording to validate demand. Repeated every two months.', 'رسوم لكل مقعد في كل دفعة', 'Per-seat fee per cohort', 'education_products', 'micro', 30, 10, 3, 'medium', 'regional', 't'),
  ('66d2ca77-d93d-4a59-b861-0f53916a57c0', 'dashboard_reporting_service', 'إعداد لوحات تقارير للشركات الصغيرة', 'Dashboard & reporting setup for SMBs', 'بناء لوحات (Looker Studio/Sheets/Metabase) تجمع المبيعات والتسويق في مكان واحد. مشاريع قصيرة قابلة للتكرار.', 'Building dashboards (Looker Studio/Sheets/Metabase) that unify sales and marketing data. Short, repeatable projects.', 'مشروع بسعر ثابت + تحديث شهري', 'Fixed-price project + monthly refresh', 'services', 'none', 14, 8, 2, 'low', 'global', 't'),
  ('202f88c0-da05-42dd-aa8c-9e244c0afa91', 'digital_templates_for_profession', 'قوالب رقمية لمهنة محددة', 'Digital templates for one profession', 'قوالب Notion/Canva/جداول تحل مهمة مهنية متكررة تُباع مرة وتُسلّم تلقائيًا. تحتاج معرفة بالمهنة أكثر من التقنية.', 'Notion/Canva/spreadsheet templates solving a recurring professional task, sold once and delivered automatically. Needs profession knowledge more than tech.', 'بيع رقمي لمرة واحدة', 'One-time digital sales', 'niche_commerce', 'none', 14, 6, 2, 'low', 'global', 't'),
  ('c38f90ec-6464-4415-bddf-71b5e63c9748', 'faceless_short_video_affiliate', 'حسابات فيديو قصير بلا ظهور + عمولات', 'Faceless short-video accounts + affiliate revenue', 'محتوى قصير متكرر الإنتاج حول منتجات أو أدوات، يحول المشاهدات إلى عمولات وروابط. اعتماد كبير على خوارزميات المنصات.', 'High-volume short content around products or tools, converting views into affiliate commissions. Heavy dependence on platform algorithms.', 'عمولات تسويق بالعمولة', 'Affiliate commissions', 'content_audience', 'micro', 45, 8, 2, 'high', 'global', 't'),
  ('f9f38ddb-2c9a-4c68-af53-14acb56273bb', 'freelance_dev_niche', 'تطوير مستقل متخصص في منصة واحدة', 'Niche freelance development on one platform', 'تخصص ضيق (Shopify، Webflow، WordPress، تكاملات API) يُباع عبر منصات العمل الحر ثم بالإحالات. التخصص يرفع السعر ويقصر البيع.', 'Narrow specialization (Shopify, Webflow, WordPress, API integrations) sold via freelance marketplaces then referrals. Specialization raises rates and shortens sales.', 'أجر لكل مشروع أو بالساعة', 'Per-project or hourly fees', 'services', 'none', 14, 15, 2, 'low', 'global', 't'),
  ('e8fae3d2-5464-47cf-8038-0ed71a97fcd6', 'handmade_products_online', 'منتجات يدوية عبر Etsy/إنستغرام', 'Handmade products via Etsy/Instagram', 'منتجات حرفية بهوية واضحة تُصوَّر جيدًا وتُباع مباشرة. الطلب يُختبر بدفعة صغيرة قبل التوسع.', 'Craft products with a clear identity, well photographed and sold direct. Demand is tested with a small batch before scaling.', 'هامش لكل قطعة', 'Margin per item', 'niche_commerce', 'micro', 21, 10, 2, 'low', 'global', 't'),
  ('5a00de36-f244-4993-8fa4-2ddf84d712df', 'kdp_arabic_nonfiction', 'كتب عربية غير روائية عبر Amazon KDP', 'Arabic non-fiction & workbooks via Amazon KDP', 'كتب عملية ودفاتر تمارين عربية في مجالات قليلة المنافسة تُنشر عند الطلب. الدخل تراكمي بطيء لكن بلا تكلفة مسبقة.', 'Practical Arabic books and workbooks in low-competition niches published on demand. Slow compounding income with no upfront cost.', 'حقوق لكل نسخة مباعة', 'Royalty per copy sold', 'marketplace_arbitrage', 'none', 45, 6, 2, 'medium', 'global', 't'),
  ('2cdf796e-6599-4235-88eb-b4d157217020', 'local_niche_store_salla_zid', 'متجر متخصص على سلة/زد بمورّد محلي', 'Niche store on Salla/Zid with a local supplier', 'متجر يركز على فئة منتج واحدة مع مورد محلي وشحن سريع. الميزة السرعة والثقة مقابل المتاجر العامة.', 'Store focused on one product category with a local supplier and fast shipping. Edge is speed and trust versus generic stores.', 'هامش تجاري لكل طلب', 'Retail margin per order', 'niche_commerce', 'small', 30, 12, 3, 'medium', 'local', 't'),
  ('29dc2e6f-0560-42d3-a969-1c2f775869b7', 'local_seo_google_business_profile', 'تحسين الظهور المحلي وملفات Google Business', 'Local SEO & Google Business Profile management', 'تحسين ظهور المحلات في خرائط جوجل (صور، تقييمات، بيانات) مقابل اشتراك صغير. بداية سريعة بلا تقنية معقدة.', 'Improving local shops'' visibility on Google Maps (photos, reviews, data) for a small subscription. Fast start with no complex tech.', 'اشتراك شهري صغير لكل فرع', 'Small monthly subscription per location', 'local_digitization', 'none', 14, 6, 1, 'low', 'local', 't'),
  ('b310b50c-31e0-4e43-8292-94904657ba25', 'niche_b2b_newsletter', 'نشرة بريدية متخصصة B2B', 'Niche B2B newsletter', 'نشرة أسبوعية تلخص تطورات قطاع ضيق لجمهور مهني. تُموَّل برعايات ثم اشتراك مدفوع عند تجاوز حد القراء.', 'Weekly newsletter summarizing a narrow sector for a professional audience. Funded by sponsorships, then paid tier past a reader threshold.', 'رعايات + اشتراك مدفوع', 'Sponsorships + paid tier', 'content_audience', 'none', 60, 6, 3, 'medium', 'global', 't'),
  ('cd4257ac-a8c9-4f1f-87e1-c16c6d767820', 'paid_ads_management_local', 'إدارة إعلانات مدفوعة للأعمال المحلية', 'Paid ads management for local businesses', 'إدارة حملات إعلانات لعيادات ومطاعم ومحلات محلية مقابل رسوم شهرية. القيمة تُقاس بالحجوزات والمكالمات لا بالانطباعات.', 'Running ad campaigns for clinics, restaurants and local shops for a monthly fee. Value is measured in bookings and calls, not impressions.', 'رسوم إدارة شهرية + نسبة من الإنفاق', 'Monthly management fee + % of ad spend', 'services', 'none', 21, 12, 3, 'medium', 'local', 't'),
  ('fc30a491-0ff7-4c79-9eb8-b5994393f9da', 'paid_niche_community', 'مجتمع مدفوع حول اهتمام متخصص', 'Paid community around a niche interest', 'مجتمع مغلق (Skool/Discord) يقدم متابعة وشبكة وموارد لمهتمين بمجال ضيق. الدخل اشتراك شهري يعتمد على الاحتفاظ.', 'Closed community (Skool/Discord) offering accountability, network and resources for a narrow interest. Monthly subscription revenue driven by retention.', 'اشتراك شهري', 'Monthly membership', 'education_products', 'none', 30, 8, 3, 'medium', 'global', 't'),
  ('68a309c7-f010-44a8-98b0-e94b32333472', 'print_on_demand_arabic_designs', 'طباعة عند الطلب بتصاميم عربية', 'Print-on-demand with Arabic/cultural designs', 'تصاميم خط عربي وثقافية على منتجات تُطبع وتُشحن عند الطلب بلا مخزون. الربح في التصميم والتسويق لا التصنيع.', 'Arabic calligraphy and cultural designs on products printed and shipped on demand with no inventory. Margin lives in design and marketing, not manufacturing.', 'هامش لكل قطعة مباعة', 'Margin per item sold', 'niche_commerce', 'micro', 30, 8, 2, 'low', 'global', 't'),
  ('5bc06764-480d-4aa9-a4bd-5b127b0cd4a6', 'regional_sourcing_agent', 'وسيط توريد بين تجار المنطقة والموردين', 'Sourcing agent between regional retailers and suppliers', 'تمثيل تجار صغار في البحث عن موردين والتفاوض ومتابعة الشحن مقابل عمولة. رأس المال هو الشبكة والمصداقية.', 'Representing small retailers in finding suppliers, negotiating and tracking shipments for a commission. The capital is the network and credibility.', 'عمولة على كل صفقة', 'Commission per deal', 'marketplace_arbitrage', 'none', 30, 10, 3, 'medium', 'regional', 't'),
  ('fb96d032-824d-48c6-b223-9d2c60be05d4', 'shopify_app_niche', 'تطبيق Shopify لحاجة تاجر متخصصة', 'Shopify app for a niche merchant need', 'تطبيق لمتاجر Shopify يحل حاجة تشغيلية ضيقة (مخزون، شحن، تخصيص منتج) في قطاع محدد. سوق التطبيقات يوفر التوزيع.', 'App for Shopify stores solving a narrow operational need (inventory, shipping, product customization) in a specific vertical. The app store provides distribution.', 'اشتراك شهري لكل متجر', 'Monthly subscription per store', 'micro_saas', 'micro', 90, 15, 4, 'medium', 'global', 't'),
  ('5be37fc5-b51f-495c-b11e-817876216029', 'short_video_editing_service', 'مونتاج فيديوهات قصيرة لصناع المحتوى والعلامات', 'Short-form video editing for creators and brands', 'خدمة مونتاج للمقاطع القصيرة (Reels/Shorts/TikTok) بحزم شهرية. الطلب يتجدد لأن المحتوى يُنتج أسبوعيًا.', 'Editing service for short-form clips (Reels/Shorts/TikTok) sold as monthly packages. Demand recurs because content ships weekly.', 'حزم شهرية بعدد مقاطع', 'Monthly packages by clip count', 'services', 'micro', 10, 10, 2, 'low', 'global', 't'),
  ('8053b4ed-f433-49c5-94a2-de0485a64482', 'vertical_ai_document_tool', 'أداة AI رأسية لمهمة مستندات متكررة في مهنة واحدة', 'Vertical AI tool for one profession''s repetitive document task', 'أداة ويب تستخدم نماذج اللغة لإنجاز مهمة مستندات محددة (عقود، تقارير، عروض) لمهنة واحدة، مع قوالب وخبرة قطاعية تصعب تقليدها.', 'Web tool using LLMs for one specific document task (contracts, reports, proposals) for a single profession, defensible through templates and domain expertise.', 'اشتراك شهري أو دفع لكل استخدام', 'Monthly subscription or pay-per-use', 'ai_enabled_services', 'micro', 30, 12, 3, 'high', 'global', 't')
on conflict do nothing;

-- ---------- opportunity_skills (101) ----------
-- Parents resolved by slug so the rows stay readable; weight 1..3, is_required = blocker if missing.
insert into public.opportunity_skills (opportunity_id, skill_id, weight, is_required)
select o.id, s.id, v.weight::smallint, v.is_required::boolean
from (values
  ('ai_content_ops_agency', 'ai_prompting', 2, 't'),
  ('ai_content_ops_agency', 'arabic_writing', 1, 'f'),
  ('ai_content_ops_agency', 'content_writing', 2, 't'),
  ('ai_content_ops_agency', 'sales', 1, 'f'),
  ('ai_content_ops_agency', 'seo', 2, 'f'),
  ('ai_lead_qualification_assistants', 'ai_prompting', 3, 't'),
  ('ai_lead_qualification_assistants', 'backend_dev', 2, 'f'),
  ('ai_lead_qualification_assistants', 'customer_support', 1, 'f'),
  ('ai_lead_qualification_assistants', 'sales', 2, 'f'),
  ('ar_en_localization_service', 'ai_prompting', 1, 'f'),
  ('ar_en_localization_service', 'arabic_writing', 2, 'f'),
  ('ar_en_localization_service', 'english_fluency', 3, 't'),
  ('ar_en_localization_service', 'translation', 3, 't'),
  ('arabic_copywriting_service', 'arabic_writing', 3, 't'),
  ('arabic_copywriting_service', 'copywriting', 3, 't'),
  ('arabic_copywriting_service', 'sales', 1, 'f'),
  ('arabic_smb_backoffice_saas', 'arabic_writing', 1, 'f'),
  ('arabic_smb_backoffice_saas', 'backend_dev', 2, 't'),
  ('arabic_smb_backoffice_saas', 'customer_support', 1, 'f'),
  ('arabic_smb_backoffice_saas', 'sales', 2, 'f'),
  ('arabic_smb_backoffice_saas', 'web_dev', 3, 't'),
  ('arabic_youtube_niche_channel', 'arabic_writing', 1, 'f'),
  ('arabic_youtube_niche_channel', 'public_speaking', 2, 't'),
  ('arabic_youtube_niche_channel', 'research', 2, 'f'),
  ('arabic_youtube_niche_channel', 'video_editing', 2, 'f'),
  ('automation_agency_smb', 'automation', 3, 't'),
  ('automation_agency_smb', 'no_code', 2, 'f'),
  ('automation_agency_smb', 'project_management', 1, 'f'),
  ('automation_agency_smb', 'sales', 2, 'f'),
  ('booking_systems_local_businesses', 'customer_support', 1, 'f'),
  ('booking_systems_local_businesses', 'local_network', 2, 'f'),
  ('booking_systems_local_businesses', 'no_code', 2, 't'),
  ('booking_systems_local_businesses', 'sales', 2, 't'),
  ('chrome_extension_utility', 'copywriting', 1, 'f'),
  ('chrome_extension_utility', 'seo', 1, 'f'),
  ('chrome_extension_utility', 'ui_design', 1, 'f'),
  ('chrome_extension_utility', 'web_dev', 3, 't'),
  ('cohort_course_professional_skill', 'community_building', 1, 'f'),
  ('cohort_course_professional_skill', 'industry_expertise', 2, 't'),
  ('cohort_course_professional_skill', 'public_speaking', 2, 'f'),
  ('cohort_course_professional_skill', 'teaching', 3, 't'),
  ('dashboard_reporting_service', 'automation', 1, 'f'),
  ('dashboard_reporting_service', 'data_analysis', 3, 't'),
  ('dashboard_reporting_service', 'sales', 1, 'f'),
  ('digital_templates_for_profession', 'copywriting', 1, 'f'),
  ('digital_templates_for_profession', 'graphic_design', 1, 'f'),
  ('digital_templates_for_profession', 'industry_expertise', 2, 't'),
  ('digital_templates_for_profession', 'no_code', 2, 'f'),
  ('faceless_short_video_affiliate', 'ai_prompting', 1, 'f'),
  ('faceless_short_video_affiliate', 'copywriting', 2, 'f'),
  ('faceless_short_video_affiliate', 'social_media', 2, 't'),
  ('faceless_short_video_affiliate', 'video_editing', 2, 'f'),
  ('freelance_dev_niche', 'english_fluency', 2, 'f'),
  ('freelance_dev_niche', 'project_management', 1, 'f'),
  ('freelance_dev_niche', 'sales', 1, 'f'),
  ('freelance_dev_niche', 'web_dev', 3, 't'),
  ('handmade_products_online', 'crafts', 3, 't'),
  ('handmade_products_online', 'photography', 2, 'f'),
  ('handmade_products_online', 'social_media', 1, 'f'),
  ('kdp_arabic_nonfiction', 'ai_prompting', 1, 'f'),
  ('kdp_arabic_nonfiction', 'arabic_writing', 2, 't'),
  ('kdp_arabic_nonfiction', 'graphic_design', 1, 'f'),
  ('kdp_arabic_nonfiction', 'research', 1, 'f'),
  ('local_niche_store_salla_zid', 'arabic_writing', 1, 'f'),
  ('local_niche_store_salla_zid', 'customer_support', 1, 'f'),
  ('local_niche_store_salla_zid', 'logistics', 1, 'f'),
  ('local_niche_store_salla_zid', 'paid_ads', 2, 'f'),
  ('local_niche_store_salla_zid', 'sourcing', 2, 't'),
  ('local_seo_google_business_profile', 'local_network', 1, 'f'),
  ('local_seo_google_business_profile', 'photography', 1, 'f'),
  ('local_seo_google_business_profile', 'sales', 2, 'f'),
  ('local_seo_google_business_profile', 'seo', 2, 't'),
  ('niche_b2b_newsletter', 'content_writing', 3, 't'),
  ('niche_b2b_newsletter', 'copywriting', 1, 'f'),
  ('niche_b2b_newsletter', 'english_fluency', 2, 'f'),
  ('niche_b2b_newsletter', 'research', 2, 'f'),
  ('paid_ads_management_local', 'data_analysis', 1, 'f'),
  ('paid_ads_management_local', 'local_network', 2, 'f'),
  ('paid_ads_management_local', 'paid_ads', 3, 't'),
  ('paid_ads_management_local', 'sales', 2, 'f'),
  ('paid_niche_community', 'community_building', 3, 't'),
  ('paid_niche_community', 'content_writing', 1, 'f'),
  ('paid_niche_community', 'industry_expertise', 2, 'f'),
  ('print_on_demand_arabic_designs', 'copywriting', 1, 'f'),
  ('print_on_demand_arabic_designs', 'graphic_design', 3, 't'),
  ('print_on_demand_arabic_designs', 'paid_ads', 1, 'f'),
  ('regional_sourcing_agent', 'local_network', 2, 'f'),
  ('regional_sourcing_agent', 'logistics', 2, 'f'),
  ('regional_sourcing_agent', 'negotiation', 2, 't'),
  ('regional_sourcing_agent', 'sourcing', 3, 't'),
  ('shopify_app_niche', 'backend_dev', 2, 't'),
  ('shopify_app_niche', 'customer_support', 1, 'f'),
  ('shopify_app_niche', 'english_fluency', 1, 'f'),
  ('shopify_app_niche', 'web_dev', 3, 't'),
  ('short_video_editing_service', 'english_fluency', 1, 'f'),
  ('short_video_editing_service', 'social_media', 1, 'f'),
  ('short_video_editing_service', 'video_editing', 3, 't'),
  ('vertical_ai_document_tool', 'ai_prompting', 3, 't'),
  ('vertical_ai_document_tool', 'copywriting', 1, 'f'),
  ('vertical_ai_document_tool', 'industry_expertise', 2, 'f'),
  ('vertical_ai_document_tool', 'web_dev', 2, 't')
) as v(opportunity_slug, skill_slug, weight, is_required)
join public.opportunities o on o.slug = v.opportunity_slug
join public.skills s on s.slug = v.skill_slug
on conflict do nothing;

-- ---------- opportunity_tags (58) ----------
insert into public.opportunity_tags (opportunity_id, tag_id)
select o.id, t.id
from (values
  ('ai_content_ops_agency', 'ai'),
  ('ai_content_ops_agency', 'b2b'),
  ('ai_content_ops_agency', 'marketing'),
  ('ai_lead_qualification_assistants', 'ai'),
  ('ai_lead_qualification_assistants', 'b2b'),
  ('ai_lead_qualification_assistants', 'local_services'),
  ('ar_en_localization_service', 'b2b'),
  ('ar_en_localization_service', 'ecommerce'),
  ('arabic_copywriting_service', 'ecommerce'),
  ('arabic_copywriting_service', 'marketing'),
  ('arabic_smb_backoffice_saas', 'b2b'),
  ('arabic_smb_backoffice_saas', 'local_services'),
  ('arabic_smb_backoffice_saas', 'saas'),
  ('arabic_youtube_niche_channel', 'creator_economy'),
  ('arabic_youtube_niche_channel', 'education'),
  ('automation_agency_smb', 'automation'),
  ('automation_agency_smb', 'b2b'),
  ('automation_agency_smb', 'productivity'),
  ('booking_systems_local_businesses', 'b2b'),
  ('booking_systems_local_businesses', 'health_fitness'),
  ('booking_systems_local_businesses', 'local_services'),
  ('chrome_extension_utility', 'productivity'),
  ('chrome_extension_utility', 'saas'),
  ('cohort_course_professional_skill', 'education'),
  ('dashboard_reporting_service', 'b2b'),
  ('dashboard_reporting_service', 'productivity'),
  ('digital_templates_for_profession', 'design'),
  ('digital_templates_for_profession', 'productivity'),
  ('faceless_short_video_affiliate', 'creator_economy'),
  ('faceless_short_video_affiliate', 'marketing'),
  ('freelance_dev_niche', 'ecommerce'),
  ('freelance_dev_niche', 'saas'),
  ('handmade_products_online', 'design'),
  ('handmade_products_online', 'ecommerce'),
  ('kdp_arabic_nonfiction', 'creator_economy'),
  ('kdp_arabic_nonfiction', 'education'),
  ('local_niche_store_salla_zid', 'ecommerce'),
  ('local_niche_store_salla_zid', 'local_services'),
  ('local_seo_google_business_profile', 'local_services'),
  ('local_seo_google_business_profile', 'marketing'),
  ('niche_b2b_newsletter', 'b2b'),
  ('niche_b2b_newsletter', 'creator_economy'),
  ('paid_ads_management_local', 'local_services'),
  ('paid_ads_management_local', 'marketing'),
  ('paid_niche_community', 'creator_economy'),
  ('paid_niche_community', 'education'),
  ('print_on_demand_arabic_designs', 'design'),
  ('print_on_demand_arabic_designs', 'ecommerce'),
  ('print_on_demand_arabic_designs', 'fashion'),
  ('regional_sourcing_agent', 'b2b'),
  ('regional_sourcing_agent', 'ecommerce'),
  ('shopify_app_niche', 'ecommerce'),
  ('shopify_app_niche', 'saas'),
  ('short_video_editing_service', 'creator_economy'),
  ('short_video_editing_service', 'marketing'),
  ('vertical_ai_document_tool', 'ai'),
  ('vertical_ai_document_tool', 'b2b'),
  ('vertical_ai_document_tool', 'saas')
) as v(opportunity_slug, tag_slug)
join public.opportunities o on o.slug = v.opportunity_slug
join public.interest_tags t on t.slug = v.tag_slug
on conflict do nothing;

-- ---------- opportunity_sources (40) ----------
-- Evidence links shown on the opportunity page.
insert into public.opportunity_sources (opportunity_id, title, url, source_type, published_on)
select o.id, v.title, v.url, v.source_type::public.source_type, v.published_on::date
from (values
  ('ai_content_ops_agency', 'Ahrefs Blog', 'https://ahrefs.com/blog', 'article', NULL),
  ('ai_lead_qualification_assistants', 'Product Hunt launches', 'https://www.producthunt.com', 'launch', NULL),
  ('ar_en_localization_service', 'مستقل', 'https://mostaql.com', 'marketplace', NULL),
  ('ar_en_localization_service', 'Upwork', 'https://www.upwork.com', 'marketplace', NULL),
  ('arabic_copywriting_service', 'خمسات', 'https://khamsat.com', 'marketplace', NULL),
  ('arabic_copywriting_service', 'مستقل', 'https://mostaql.com', 'marketplace', NULL),
  ('arabic_smb_backoffice_saas', 'منصة سلة', 'https://salla.sa', 'marketplace', NULL),
  ('arabic_smb_backoffice_saas', 'منصة زد', 'https://zid.sa', 'marketplace', NULL),
  ('arabic_youtube_niche_channel', 'YouTube Creators', 'https://www.youtube.com/creators', 'community', NULL),
  ('automation_agency_smb', 'Make', 'https://www.make.com', 'marketplace', NULL),
  ('automation_agency_smb', 'Zapier', 'https://zapier.com', 'marketplace', NULL),
  ('booking_systems_local_businesses', 'Calendly', 'https://calendly.com', 'marketplace', NULL),
  ('chrome_extension_utility', 'Chrome Web Store', 'https://chromewebstore.google.com', 'marketplace', NULL),
  ('chrome_extension_utility', 'Product Hunt launches', 'https://www.producthunt.com', 'launch', NULL),
  ('cohort_course_professional_skill', 'Skool', 'https://www.skool.com', 'marketplace', NULL),
  ('cohort_course_professional_skill', 'Udemy', 'https://www.udemy.com', 'marketplace', NULL),
  ('dashboard_reporting_service', 'Upwork', 'https://www.upwork.com', 'marketplace', NULL),
  ('digital_templates_for_profession', 'Gumroad', 'https://gumroad.com', 'marketplace', NULL),
  ('digital_templates_for_profession', 'Notion Template Gallery', 'https://www.notion.so/templates', 'marketplace', NULL),
  ('faceless_short_video_affiliate', 'Google Trends', 'https://trends.google.com/trends/', 'dataset', NULL),
  ('freelance_dev_niche', 'مستقل', 'https://mostaql.com', 'marketplace', NULL),
  ('freelance_dev_niche', 'Upwork', 'https://www.upwork.com', 'marketplace', NULL),
  ('handmade_products_online', 'Etsy Seller Handbook', 'https://www.etsy.com/seller-handbook', 'article', NULL),
  ('kdp_arabic_nonfiction', 'Amazon KDP', 'https://kdp.amazon.com', 'marketplace', NULL),
  ('local_niche_store_salla_zid', 'منصة سلة', 'https://salla.sa', 'marketplace', NULL),
  ('local_niche_store_salla_zid', 'منصة زد', 'https://zid.sa', 'marketplace', NULL),
  ('local_seo_google_business_profile', 'Google Business Profile', 'https://business.google.com', 'marketplace', NULL),
  ('niche_b2b_newsletter', 'Substack', 'https://substack.com', 'marketplace', NULL),
  ('niche_b2b_newsletter', 'Indie Hackers', 'https://www.indiehackers.com', 'community', NULL),
  ('paid_ads_management_local', 'Google Ads', 'https://ads.google.com', 'marketplace', NULL),
  ('paid_niche_community', 'Skool', 'https://www.skool.com', 'marketplace', NULL),
  ('print_on_demand_arabic_designs', 'Etsy Seller Handbook', 'https://www.etsy.com/seller-handbook', 'article', NULL),
  ('print_on_demand_arabic_designs', 'Printful', 'https://www.printful.com', 'marketplace', NULL),
  ('regional_sourcing_agent', 'Alibaba', 'https://www.alibaba.com', 'marketplace', NULL),
  ('shopify_app_niche', 'Shopify App Store', 'https://apps.shopify.com', 'marketplace', NULL),
  ('shopify_app_niche', 'Indie Hackers', 'https://www.indiehackers.com', 'community', NULL),
  ('short_video_editing_service', 'Fiverr', 'https://www.fiverr.com', 'marketplace', NULL),
  ('short_video_editing_service', 'TikTok for Business', 'https://www.tiktok.com/business/en', 'article', NULL),
  ('vertical_ai_document_tool', 'Product Hunt launches', 'https://www.producthunt.com', 'launch', NULL),
  ('vertical_ai_document_tool', 'Y Combinator — Requests for Startups', 'https://www.ycombinator.com/rfs', 'report', NULL)
) as v(opportunity_slug, title, url, source_type, published_on)
join public.opportunities o on o.slug = v.opportunity_slug
on conflict do nothing;

commit;

-- Expected after a successful run:
--   skills 34 · interest_tags 20 · opportunities 26
--   opportunity_skills 101 (35 required) · opportunity_tags 58 · opportunity_sources 40
