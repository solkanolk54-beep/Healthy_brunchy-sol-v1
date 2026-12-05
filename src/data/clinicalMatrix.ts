import {
  BrunchyRecipe,
  ClinicalDataset,
  DrugNutrientInteraction,
  HealthCondition,
  Medication,
  ProgressLogEntry,
  SmartSubstitute,
  V1DataBundle,
} from '../types/clinical';

export const HERO_BRUNCHY_IMAGE =
  '/src/assets/images/hero_brunchy_table_1796429456634.jpg';

export const HEALTH_CONDITIONS: HealthCondition[] = [
  {
    id: 'cond_t2dm',
    slug: 'type-2-diabetes',
    nameAr: 'السكري من النوع الثاني ومقاومة الإنسولين',
    nameEn: 'Type 2 Diabetes & Insulin Resistance',
    groupAr: 'الأيض والغدد',
    clinicalSummaryAr:
      'ضبط استجابة السكر والدم عبر وجبات متوازنة الألياف والبروتين والدهون الصحية وتجنب ارتفاعات السكر المفاجئة.',
    keyDietaryFocusAr: [
      'دمج الألياف والبروتين مع كل حصة نشويات لتخفيف الذروة السكرية',
      'اعتماد مصادر كربوهيدرات كاملة ومعتدلة الكمية',
      'تجنب السكريات الحرة والعصائر والمشروبات المحلاة',
    ],
    commonRestrictionsAr: [
      'السكريات المضافة والمخبوزات البيضاء المكررة',
      'الوجبات المقلية بالزيوت المهدرجة أو المشبعة بكثرة',
    ],
    restrictedTags: ['refined_sugar', 'white_flour', 'high_gi_syrup'],
  },
  {
    id: 'cond_celiac',
    slug: 'celiac-disease',
    nameAr: 'الداء البطني (السيلياك وحساسية القمح)',
    nameEn: 'Celiac Disease',
    groupAr: 'المناعة والهضم',
    clinicalSummaryAr:
      'التزام صارم بخلو الطعام من الغلوتين ومنع التلوث المتقاطع لحماية الغشاء المخاطي للأمعاء الدقيقة.',
    keyDietaryFocusAr: [
      'استبعاد القمح والشعير والجاودار وكل مشتقاتهما بشكل كامل',
      'التحقق من شهادة الخلو من الغلوتين لأي شوفان أو بهارات مخلوطة',
      'منع التلوث المتقاطع في ألواح التقطيع والأواني والزيوت',
    ],
    commonRestrictionsAr: [
      'الخبز والمعجنات والدقيق غير المعتمد كخالٍ من الغلوتين',
      'الصلصات أو التوابل المجهولة المصدر المحتوية على غلوتين',
    ],
    restrictedTags: ['gluten', 'wheat', 'barley', 'rye'],
  },
  {
    id: 'cond_pcos',
    slug: 'polycystic-ovary-syndrome',
    nameAr: 'تكيس المبايض والغدة الدرقية',
    nameEn: 'PCOS & Thyroid Disorders',
    groupAr: 'الهرمونات والخصوبة',
    clinicalSummaryAr:
      'دعم الحساسية للأنسولين وتقليل الالتهاب المزمن عبر وجبات غنية بالألياف والبروتين والدهون المفيدة، مع ضبط توقيت أدوية الغدة.',
    keyDietaryFocusAr: [
      'تثبيت مستوى الطاقة والسكر عبر برنش متوازن البروتين والألياف',
      'إدراج أوميغا-3 والدهون الصحية غير المشبعة',
      'فصل القهوة والكالسيوم والصويا زمنياً عن دواء الغدة',
    ],
    commonRestrictionsAr: [
      'السكريات المضافة والحلويات الصناعية',
      'الدقيق الأبيض والدهون المهدرجة',
    ],
    restrictedTags: ['refined_sugar', 'excess_soy_near_meds'],
  },
  {
    id: 'cond_ckd_htn',
    slug: 'kidney-and-hypertension-care',
    nameAr: 'دعم الكلى والكبد وضبط الضغط',
    nameEn: 'Renal, Liver & Hypertension Care',
    groupAr: 'الكبد والكلى والضغط',
    clinicalSummaryAr:
      'موازنة الصوديوم والبوتاسيوم والفوسفور وجودة البروتين حسب المرحلة السريرية والتحاليل المخبرية، مع حماية الأوعية الدموية.',
    keyDietaryFocusAr: [
      'تقليل الملح المضاف والصلصات عالية الصوديوم',
      'مراقبة حصص البروتين والمعادن وفق توجيه الطبيب والتحاليل',
      'الاعتماد على النكهات الطبيعية والأعشاب الآمنة بدلاً من الملح الزائد',
    ],
    commonRestrictionsAr: [
      'المخللات واللحوم المصنعة والمعلبات عالية الملح',
      'بدائل الملح المحتوية على بوتاسيوم دون استشارة طبية في حالات الكلى',
    ],
    restrictedTags: ['high_sodium', 'starfruit', 'excess_potassium', 'licorice'],
  },
  {
    id: 'cond_oncology',
    slug: 'oncology-support',
    nameAr: 'دعم مرضى الأورام',
    nameEn: 'Oncology Supportive Nutrition',
    groupAr: 'الرعاية السريرية المتقدمة',
    clinicalSummaryAr:
      'رفع كثافة البروتين والطاقة بوجبات لطيفة على الغشاء المخاطي وسهلة البلع، مع الحذر الشديد من تداخل الأعشاب المركزة مع العلاج الكيماوي.',
    keyDietaryFocusAr: [
      'بروتين عالي الامتصاص لدعم الكتلة العضلية والتعافي',
      'سلامة ميكروبيولوجية صارمة في غسل وتحضير الأغذية',
      'تجنب الجريب فروت ومكملات الأعشاب المركزة أثناء العلاج',
    ],
    commonRestrictionsAr: [
      'الجريب فروت ونبتة سانت جون والمكملات العشبية غير المعتمدة',
      'الأطعمة النيئة غير المبسترة خلال فترات انخفاض المناعة',
    ],
    restrictedTags: ['grapefruit', 'st_johns_wort', 'high_dose_turmeric_supplement', 'raw_unpasteurized'],
  },
  {
    id: 'cond_autoimmune',
    slug: 'autoimmune-anti-inflammatory',
    nameAr: 'أمراض المناعة الذاتية',
    nameEn: 'Autoimmune Conditions',
    groupAr: 'المناعة والالتهابات',
    clinicalSummaryAr:
      'بروتوكول مضاد للالتهابات يعتمد على أوميغا-3 البحرية، زيت الزيتون البكر، البوليفينولات الغذائية، وتقليل المحفزات المعوية.',
    keyDietaryFocusAr: [
      'مضادات التهاب طبيعية من المصادر الغذائية الكاملة',
      'دعم توازن الميكروبيوم بالألياف اللطيفة والمخمرات المناسبة',
      'الاعتماد على زيت الزيتون البكر الممتاز كمصدر دهون رئيسي',
    ],
    commonRestrictionsAr: [
      'الزيوت النباتية المكررة والأطعمة فائقة المعالجة',
      'السكريات المكررة والمواد الحافظة الصناعية',
    ],
    restrictedTags: ['refined_seed_oils', 'ultra_processed', 'refined_sugar'],
  },
  {
    id: 'cond_ibs_ibd',
    slug: 'ibs-and-ibd',
    nameAr: 'القولون العصبي وIBD',
    nameEn: 'IBS & Inflammatory Bowel Disease',
    groupAr: 'الجهاز الهضمي',
    clinicalSummaryAr:
      'تعديل الفودماب (Low-FODMAP) خلال نوبات التهيج، وتفكيك الألياف غير القابلة للذوبان عبر النقع والطهي الهادئ لتقليل الانتفاخ.',
    keyDietaryFocusAr: [
      'تخفيف الفودماب خلال النوبات وإعادة الإدخال التدريجي',
      'نقع الحبوب والبقوليات جيداً قبل الطهي الهادئ',
      'خيارات خالية من اللاكتوز عند وجود عدم تحمل',
    ],
    commonRestrictionsAr: [
      'البقوليات غير المنقوعة ومنتجات الحليب عالية اللاكتوز وقت التهيج',
      'البصل والثوم المركز والمحليات الكحولية (إريثريتول/سوربيتول)',
    ],
    restrictedTags: ['high_fodmap_onion_garlic', 'lactose', 'whole_legumes_unsoaked'],
  },
  {
    id: 'cond_cardio_lipids',
    slug: 'cardiovascular-and-lipids',
    nameAr: 'أمراض القلب وارتفاع الكوليسترول',
    nameEn: 'Cardiovascular & Lipid Management',
    groupAr: 'القلب والأوعية الدموية',
    clinicalSummaryAr:
      'تطبيق مبادئ DASH المتوسطية عبر خفض الصوديوم والدهون المشبعة، وتعزيز الألياف الذائبة وأحماض أوميغا-3.',
    keyDietaryFocusAr: [
      'دهون أحادية غير مشبعة من زيت الزيتون والمكسرات النيئة',
      'ألياف بيتا-جلوكان الخافضة للكوليسترول الضار LDL',
      'ضبط الصوديوم ومراعاة تداخلات الستاتينات ومميعات الدم',
    ],
    commonRestrictionsAr: [
      'الدهون المتحولة واللحوم المصنعة',
      'الجريب فروت مع أدوية الستاتينات',
    ],
    restrictedTags: ['high_sodium', 'trans_fat', 'licorice', 'grapefruit'],
  },
  {
    id: 'cond_pediatric',
    slug: 'pediatric-therapeutic-nutrition',
    nameAr: 'التغذية العلاجية للأطفال',
    nameEn: 'Pediatric Therapeutic Nutrition',
    groupAr: 'صحة الأطفال',
    clinicalSummaryAr:
      'تأمين المغذيات الدقيقة الأساسية للنمو (الحديد، الكالسيوم، الزنك، الأوميغا) بأطباق مألوفة ومحببة للأطفال خالية من المنبهات والمحليات الصناعية.',
    keyDietaryFocusAr: [
      'كثافة مغذيات عالية في حصص صغيرة ومحببة للطفل',
      'نكهات طبيعية دافئة دون سكريات مكررة أو ملونات',
      'خلو تام من الكافيين والمحليات الصناعية',
    ],
    commonRestrictionsAr: [
      'الكافيين والمشروبات الغازية والمحليات الصناعية',
      'العسل للأطفال دون عمر السنة',
    ],
    restrictedTags: ['caffeine', 'artificial_sweeteners', 'honey_under_1yr'],
  },
];

export const MEDICATIONS: Medication[] = [
  {
    id: 'med_warfarin',
    nameAr: 'وارفارين (Warfarin)',
    genericName: 'Warfarin',
    drugClassAr: 'مميعات الدم (مضاد فيتامين K)',
    generalGuidanceAr:
      'يتطلب ثباتاً نسبياً في كمية فيتامين K اليومية وحذراً عالياً مع بعض الأعشاب والمكملات الغذائية.',
    commonForConditionIds: ['cond_cardio_lipids', 'cond_ckd_htn'],
  },
  {
    id: 'med_metformin',
    nameAr: 'ميتفورمين (Metformin)',
    genericName: 'Metformin',
    drugClassAr: 'منظم السكر ومقاومة الإنسولين',
    generalGuidanceAr:
      'يُفضل تناوله مع الوجبات أو بعدها لتقليل الانزعاج الهضمي، مع الانتباه لفيتامين B12 على المدى الطويل.',
    commonForConditionIds: ['cond_t2dm', 'cond_pcos'],
  },
  {
    id: 'med_levothyroxine',
    nameAr: 'ليفوثيروكسين (Levothyroxine)',
    genericName: 'Levothyroxine',
    drugClassAr: 'بديل هرمون الغدة الدرقية',
    generalGuidanceAr:
      'حساس جداً للتداخل مع امتصاص المعدة؛ يُفصل زمنياً عن القهوة، الكالسيوم، الحديد، وبعض الألياف.',
    commonForConditionIds: ['cond_pcos'],
  },
  {
    id: 'med_lisinopril',
    nameAr: 'ليسينوبريل / مثبطات ACE',
    genericName: 'Lisinopril',
    drugClassAr: 'أدوية ضغط الدم وحماية الكلى',
    generalGuidanceAr:
      'مراقبة بدائل الملح عالية البوتاسيوم والابتعاد عن عرق السوس لتجنب ارتفاع البوتاسيوم أو تذبذب الضغط.',
    commonForConditionIds: ['cond_ckd_htn', 'cond_cardio_lipids'],
  },
  {
    id: 'med_chemo_platins',
    nameAr: 'علاجات كيماوية / ميثوتريكسات',
    genericName: 'Chemotherapy & Methotrexate',
    drugClassAr: 'علاج الأورام والمناعة الذاتية',
    generalGuidanceAr:
      'الامتناع عن الجريب فروت والمكملات العشبية عالية التركيز دون موافقة صيدلي الأورام.',
    commonForConditionIds: ['cond_oncology', 'cond_autoimmune'],
  },
  {
    id: 'med_atorvastatin',
    nameAr: 'أتورفاستاتين (Atorvastatin)',
    genericName: 'Atorvastatin',
    drugClassAr: 'خافضات الكوليسترول (الستاتينات)',
    generalGuidanceAr:
      'تجنب الجريب فروت تماماً والالتزام بدهون صحية أحادية غير مشبعة.',
    commonForConditionIds: ['cond_cardio_lipids', 'cond_t2dm'],
  },
];

export const DRUG_NUTRIENT_INTERACTIONS: DrugNutrientInteraction[] = [
  {
    id: 'fdi_warfarin_01',
    medicationId: 'med_warfarin',
    foodOrHerbAr: 'التغير المفاجئ في الخضار الورقية (فيتامين K) أو مكملات الأعشاب عالية الجرعة (الكركم/الجينسنغ)',
    triggerType: 'herb',
    ingredientTag: 'high_dose_turmeric_supplement',
    severity: 'contraindicated',
    timingRuleAr: 'الحفاظ على ثبات الحصص الورقية وتجنب المكملات العشبية المركزة دون مراجعة الطبيب',
    mechanismAr:
      'فيتامين K يعاكس تأثير الوارفارين، وبعض الأعشاب المركزة (مثل الكركمين والزنجبيل والجينسنغ) تزيد خطر النزيف.',
    clinicalGuidanceAr:
      'استبدل جرعات الكركم المركزة بنكهات آمنة مثل القرفة السيلانية الخفيفة أو الهيل مع تثبيت كمية الورقيات اليومية.',
    scientificRef: 'مرجع تداخلات مضادات التخثر — NIH / Lexicomp (2025)',
    approvalStatus: 'published',
  },
  {
    id: 'fdi_warfarin_02',
    medicationId: 'med_warfarin',
    foodOrHerbAr: 'السبانخ والملفوف والبقدونس بكميات ثابتة يومياً',
    triggerType: 'food',
    ingredientTag: 'high_vitamin_k',
    severity: 'caution_timed',
    timingRuleAr: 'ثبات الكمية اليومية (نصف كوب مطهو) دون تقلبات مفاجئة + متابعة تحليل INR',
    mechanismAr:
      'التذبذب الحاد في مدخول فيتامين K يربك استقرار سيولة الدم، بينما الثبات اليومي يسمح بضبط الجرعة بأمان.',
    clinicalGuidanceAr:
      'لا تمنع الورقيات كلياً إذا كانت ضمن حصتك الثابتة المعتمدة، وركز على توازن الطبق.',
    scientificRef: 'NIH Office of Dietary Supplements — Vitamin K Clinical Guide',
    approvalStatus: 'published',
  },
  {
    id: 'fdi_levo_01',
    medicationId: 'med_levothyroxine',
    foodOrHerbAr: 'القهوة الصباحية، مكملات الحديد أو الكالسيوم، والأطعمة عالية الألياف فور تناول الجرعة',
    triggerType: 'food',
    ingredientTag: 'calcium_fiber_caffeine_near_thyroid',
    severity: 'caution_timed',
    timingRuleAr: 'فاصل زمني 30–60 دقيقة قبل القهوة والفطور، و4 ساعات عن الحديد والكالسيوم',
    mechanismAr:
      'القهوة والكالسيوم والألياف العالية تقلل امتصاص الدواء في الأمعاء وتخفض فعاليته العلاجية.',
    clinicalGuidanceAr:
      'تناول الدواء بالماء فقط عند الاستيقاظ، ثم استمتع بوجبة Brunchy الغنية بالشوفان أو اللوز بعد ساعة.',
    scientificRef: 'بروتوكول امتصاص هرمون الغدة الدرقية — ATA Guidelines',
    approvalStatus: 'published',
  },
  {
    id: 'fdi_metformin_01',
    medicationId: 'med_metformin',
    foodOrHerbAr: 'الإفراط في الكربوهيدرات البسيطة مع وجبات ثقيلة عالية الدهون المشبعة',
    triggerType: 'food',
    ingredientTag: 'heavy_saturated_fat',
    severity: 'caution_timed',
    timingRuleAr: 'تناول الدواء مع وجبة Brunchy متوازنة البروتين والألياف وتجنب الكحول كلياً',
    mechanismAr:
      'الوجبات الدهنية الثقيلة تزيد الانزعاج الهضمي، كما قد يخفض الميتفورمين امتصاص فيتامين B12 على المدى الطويل.',
    clinicalGuidanceAr:
      'اربط الجرعة بوجبة تحتوي على البيض أو السلمون لضمان B12 طبيعي وهضم مريح.',
    scientificRef: 'إرشادات دوائية قياسية للسكري — ADA Standards (2025)',
    approvalStatus: 'published',
  },
  {
    id: 'fdi_metformin_02',
    medicationId: 'med_metformin',
    foodOrHerbAr: 'الشوفان الكامل المنقوع وبذور الشيا',
    triggerType: 'food',
    ingredientTag: 'oats_chia_soluble_fiber',
    severity: 'safe',
    timingRuleAr: 'آمن تماماً ويدعم استقرار سكر الدم وحساسية الإنسولين',
    mechanismAr:
      'ألياف بيتا-جلوكان تبطئ امتصاص الجلوكوز وتكمل آلية عمل الميتفورمين دون تعارض دوائي.',
    clinicalGuidanceAr:
      'خيار مثالي في وجبات Brunchy الصباحية مع القرفة والجوز.',
    scientificRef: 'Journal of Nutrition & Metabolism — Soluble Fiber Review',
    approvalStatus: 'published',
  },
  {
    id: 'fdi_statin_01',
    medicationId: 'med_atorvastatin',
    foodOrHerbAr: 'الجريب فروت وعصير البرتقال المر',
    triggerType: 'food',
    ingredientTag: 'grapefruit',
    severity: 'contraindicated',
    timingRuleAr: 'تجنب تام طوال فترة العلاج بالأتورفاستاتين',
    mechanismAr:
      'مركبات الفورانوكومارين تثبط إنزيم CYP3A4 المعوي وترفع تركيز الدواء في الدم مما يزيد خطر اعتلال العضلات.',
    clinicalGuidanceAr:
      'استبدل الجريب فروت بالتوت الأزرق أو شرائح الليمون الطازج.',
    scientificRef: 'FDA Drug Safety Communication — Grapefruit & Statins',
    approvalStatus: 'published',
  },
  {
    id: 'fdi_chemo_01',
    medicationId: 'med_chemo_platins',
    foodOrHerbAr: 'الجريب فروت ونبتة سانت جون ومكملات الأعشاب غير المعتمدة',
    triggerType: 'supplement',
    ingredientTag: 'grapefruit',
    severity: 'contraindicated',
    timingRuleAr: 'تجنب تام خلال دورة العلاج الكيماوي والمناعي',
    mechanismAr:
      'تداخل مباشر مع إنزيمات الكبد CYP450 قد يرفع سمية العلاج أو يضعف فعاليته.',
    clinicalGuidanceAr:
      'الاعتماد على الأعشاب الغذائية المعتدلة في الطهي المنزلي واستشارة صيدلي الأورام قبل أي مكمل.',
    scientificRef: 'ESPEN Practical Guideline: Clinical Nutrition in Cancer',
    approvalStatus: 'published',
  },
  {
    id: 'fdi_lisinopril_01',
    medicationId: 'med_lisinopril',
    foodOrHerbAr: 'عرق السوس الطبيعي وبدائل الملح المحتوية على كلوريد البوتاسيوم',
    triggerType: 'food',
    ingredientTag: 'licorice',
    severity: 'contraindicated',
    timingRuleAr: 'تجنب تام لعرق السوس وبدائل الملح عالية البوتاسيوم',
    mechanismAr:
      'مثبطات ACE ترفع البوتاسيوم، وعرق السوس يرفع الضغط ويعاكس تأثير الدواء.',
    clinicalGuidanceAr:
      'استخدم الليمون والزعتر والسماق لتعزيز النكهة دون رفع الصوديوم أو البوتاسيوم.',
    scientificRef: 'ESC/ESH Hypertension Guidelines',
    approvalStatus: 'published',
  },
];

export const SMART_SUBSTITUTES: SmartSubstitute[] = [
  {
    id: 'sub_bread_01',
    originalIngredientAr: 'الخبز الأبيض / الدقيق المكرر',
    substituteNameAr: 'خبز الحنطة السوداء المخمّر أو خبز الشوفان المعتمد خالٍ من الغلوتين',
    category: 'flour_bread',
    categoryLabelAr: 'الخبز والدقيق',
    suitableConditionIds: ['cond_t2dm', 'cond_pcos', 'cond_celiac', 'cond_autoimmune', 'cond_ibs_ibd'],
    notSuitableConditionIds: [],
    cautionConditionIds: ['cond_ckd_htn'],
    safetyStatus: 'safe_with_conditions',
    whenSafeAr:
      'مناسب للسكري وتكيس المبايض عند اختيار حبوب كاملة متوازنة الحصة، ومناسب للسيلياك فقط إذا كان معتمداً خالياً من الغلوتين 100% (مثل الحنطة السوداء النقية).',
    whenCautionAr:
      'يُمنع أي خبز قمح أو شعير أو شوفان غير معتمد لمرضى السيلياك حتى لو كان كامل الحبة، ويُضبط حسب الصوديوم والفوسفور في مشاكل الكلى.',
    glycemicIndexLabel: 'GI منخفض (≈ 45)',
    usageRatioAr: 'شريحة واحدة (40 جم) بديلاً لرغيف أبيض صغير',
  },
  {
    id: 'sub_almond_flour',
    originalIngredientAr: 'دقيق القمح الأبيض في المخبوزات',
    substituteNameAr: 'دقيق اللوز المقشور الناعم',
    category: 'flour_bread',
    categoryLabelAr: 'الخبز والدقيق',
    suitableConditionIds: ['cond_celiac', 'cond_t2dm', 'cond_pcos', 'cond_autoimmune', 'cond_pediatric'],
    notSuitableConditionIds: [],
    cautionConditionIds: ['cond_ckd_htn', 'cond_ibs_ibd'],
    safetyStatus: 'safe_with_conditions',
    whenSafeAr:
      'مثالي لمرضى السكري والسيلياك وتكيس المبايض لخفضه الكربوهيدرات الصافية وغناه بالمغنيسيوم وفيتامين E.',
    whenCautionAr:
      'يُحذر من الإفراط لمرضى الكلى (أوكسالات وبوتاسيوم مرتفع) ولمن لديهم حساسية مكسرات أو نوبة قولون حادة (>24 جم قد يرفع الفودماب).',
    glycemicIndexLabel: 'GI منخفض جداً (< 15)',
    usageRatioAr: '1 كوب دقيق لوز + بيضة لربط القوام بديلاً عن 1 كوب دقيق قمح',
  },
  {
    id: 'sub_sugar_01',
    originalIngredientAr: 'السكر الأبيض والمحليات الصناعية العشوائية',
    substituteNameAr: 'مستخلص فاكهة الراهب النقي مع القرفة السيلانية أو مهروس التوت',
    category: 'sweeteners',
    categoryLabelAr: 'السكر والمحليات',
    suitableConditionIds: ['cond_t2dm', 'cond_pcos', 'cond_celiac', 'cond_ckd_htn', 'cond_oncology', 'cond_cardio_lipids'],
    notSuitableConditionIds: [],
    cautionConditionIds: ['cond_ibs_ibd'],
    safetyStatus: 'safe_with_conditions',
    whenSafeAr:
      'آمن عندما يقلل الحمل السكري ولا يرفع السكر أو الالتهاب، وتساعد القرفة السيلانية على تحسين استجابة الإنسولين.',
    whenCautionAr:
      'يجب الانتباه لحصة الكربوهيدرات الكلية في السكري، وتجنب الإضافات الكحولية (إريثريتول) في القولون العصبي.',
    glycemicIndexLabel: 'GI = 0 (نقي)',
    usageRatioAr: 'ملعقة صغيرة فاكهة راهب + رشة قرفة بديلاً لـ ملعقتي سكر',
  },
  {
    id: 'sub_salt_01',
    originalIngredientAr: 'ملح الطعام الزائد والصلصات المالحة ومكعبات المرق',
    substituteNameAr: 'أعشاب عطرية طبيعية (زعتر، سماق، ليمون) وبهارات نقية بدون ملح مضاف',
    category: 'herbs_spices',
    categoryLabelAr: 'الأعشاب والتوابل',
    suitableConditionIds: ['cond_t2dm', 'cond_celiac', 'cond_pcos', 'cond_ckd_htn', 'cond_cardio_lipids', 'cond_pediatric'],
    notSuitableConditionIds: [],
    cautionConditionIds: ['cond_ibs_ibd'],
    safetyStatus: 'safe',
    whenSafeAr:
      'خيار ممتاز لرفع النكهة دون إضافة صوديوم، ويدعم ضبط الضغط وصحة القلب والكلى مع التأكد من خلو التوابل من الغلوتين.',
    whenCautionAr:
      'يُراعى تجنب بدائل الملح القائمة على البوتاسيوم في مرضى الكلى، وتخفيف الحمضيات في ارتجاع المريء الحاد.',
    glycemicIndexLabel: 'خالي من الصوديوم المضاف',
    usageRatioAr: 'نصف ملعقة صغيرة سماق + زعتر بديلاً لملعقة ملح',
  },
  {
    id: 'sub_almond_milk',
    originalIngredientAr: 'حليب البقر الكامل والمكثف',
    substituteNameAr: 'حليب اللوز غير المحلى أو حليب الشوفان المعتمد خالياً من الغلوتين',
    category: 'dairy_milk',
    categoryLabelAr: 'الحليب والألبان',
    suitableConditionIds: ['cond_ibs_ibd', 'cond_celiac', 'cond_pcos', 'cond_autoimmune', 'cond_ckd_htn'],
    notSuitableConditionIds: [],
    cautionConditionIds: ['cond_t2dm'],
    safetyStatus: 'safe_with_conditions',
    whenSafeAr:
      'خالي تماماً من اللاكتوز ومناسب للقولون وتكيس المبايض؛ وحليب اللوز غير المحلى منخفض الفوسفور مقارنة بالحليب البقري.',
    whenCautionAr:
      'لمرضى السكري: يُفضّل حليب اللوز غير المحلى (1 جم كارب) على حليب الشوفان التجاري. ولمرضى الغدة: يُبعد عن قرص الليفوثيروكسين ساعة كاملة.',
    glycemicIndexLabel: 'GI = 25 (لوز غير محلى)',
    usageRatioAr: '1 كوب بديلاً لـ 1 كوب حليب بقري',
  },
  {
    id: 'sub_evoo',
    originalIngredientAr: 'زيوت الذرة والكانولا المكررة والسمن الصناعي',
    substituteNameAr: 'زيت الزيتون البكر الممتاز المعصور على البارد',
    category: 'oils_fats',
    categoryLabelAr: 'الزيوت والدهون',
    suitableConditionIds: [
      'cond_t2dm',
      'cond_celiac',
      'cond_pcos',
      'cond_ckd_htn',
      'cond_oncology',
      'cond_autoimmune',
      'cond_ibs_ibd',
      'cond_cardio_lipids',
      'cond_pediatric',
    ],
    notSuitableConditionIds: [],
    cautionConditionIds: [],
    safetyStatus: 'safe',
    whenSafeAr:
      'المرجع الذهبي للدهون العلاجية لجميع الحالات: يقاوم الالتهاب والأكسدة ويدعم صحة الشرايين.',
    whenCautionAr:
      'في التهاب البنكرياس الحاد أو استئصال المرارة الحديث: تُضبط الجرعة إلى ملعقة صغيرة موزعة.',
    glycemicIndexLabel: 'GI = 0',
    usageRatioAr: '1 ملعقة كبيرة على البارد أو طهي هادئ',
  },
];

export const BRUNCHY_RECIPES: BrunchyRecipe[] = [
  {
    id: 'brunch_pcos_t2dm_01',
    titleAr: 'برنش البيض والأفوكادو/الزيتون مع خبز الحنطة السوداء',
    subtitleAr: 'فطور علاجي مشبع منخفض المؤشر الجلايسيمي وخالي من الغلوتين',
    prepMinutes: 12,
    calories: 430,
    proteinG: 26,
    carbsG: 32,
    fiberG: 7,
    healthyFatG: 21,
    imageUrl: '/src/assets/images/recipe_buckwheat_bowl_1796429457528.jpg',
    cleanIngredientsAr: [
      'بيضتان أو بياض بيض + بيضة كاملة',
      'شريحة خبز حنطة سوداء معتمدة خالية من الغلوتين',
      '100 جم كوسا وخضار طازجة + بذور يقطين',
      '1 ملعقة صغيرة زيت زيتون بكر ممتاز',
    ],
    ingredientTags: ['buckwheat', 'eggs', 'zucchini', 'pumpkin_seeds', 'olive_oil'],
    suitableConditionIds: ['cond_t2dm', 'cond_pcos', 'cond_celiac', 'cond_autoimmune'],
    contraindicatedConditionIds: [],
    cautionConditionIds: ['cond_ckd_htn'],
    conditionCautionNotes: {
      cond_ckd_htn: 'تُقلل بذور اليقطين ويُستبدل الصفار ببياض بيضتين لضبط الفوسفور في الكلى المتقدمة.',
    },
    stepsAr: [
      'تحضير البيض والخضار بطريقة صحية منخفضة الدهون.',
      'تقديمه مع حصة نشويات محسوبة وألياف لدعم الشبع وثبات الطاقة.',
      'مراعاة فاصل التوقيت (60 دقيقة) إذا كان المستخدم يتناول دواء ليفوثيروكسين.',
    ],
    clinicalRationaleAr:
      'دمج البروتين والدهون الأحادية مع حبوب الحنطة السوداء يخفض الذروة الجلايسيمية ويثبت الطاقة حتى الظهر.',
    swapsNoteAr:
      'يمكن استبدال الخبز بحصة شوفان معتمد خالٍ من الغلوتين أو خضار إضافية لتقليل النشويات.',
    approvalStatus: 'published',
  },
  {
    id: 'brunch_renal_heart_01',
    titleAr: 'برنش خفيف منخفض الصوديوم بالأعشاب والسلمون والكينوا',
    subtitleAr: 'وجبة غداء متأخر مضادة للالتهابات غنية بـ EPA/DHA وفيتامين B12 بدون ملح مضاف',
    prepMinutes: 15,
    calories: 390,
    proteinG: 24,
    carbsG: 35,
    fiberG: 6,
    healthyFatG: 16,
    imageUrl: '/src/assets/images/recipe_salmon_herb_plate_1796429459218.jpg',
    cleanIngredientsAr: [
      '110 جم فيليه سلمون بري غير مملح مطهو بالبخار',
      'حصة كينوا مغسولة ومحسوبة بدون ملح مضاف',
      'هليون أو كوسا مطهوة على البخار',
      'أعشاب طبيعية وعصرة ليمون ورشة زيت زيتون بكر',
    ],
    ingredientTags: ['wild_salmon', 'quinoa', 'asparagus', 'lemon', 'olive_oil'],
    suitableConditionIds: ['cond_ckd_htn', 'cond_t2dm', 'cond_cardio_lipids', 'cond_autoimmune'],
    contraindicatedConditionIds: [],
    cautionConditionIds: ['cond_ibs_ibd'],
    conditionCautionNotes: {
      cond_ibs_ibd: 'يُستبدل الهليون بالكوسا أو الفاصولياء الخضراء لخفض الفودماب في نوبات القولون.',
    },
    stepsAr: [
      'طهي المكونات بالبخار دون إضافة ملح أو صوصات جاهزة عالية الصوديوم.',
      'إضافة النكهات الطبيعية (الليمون والشبت وزيت الزيتون) بعد الطهي للحفاظ على الطعم.',
      'ضبط كمية البروتين النهائية حسب مرحلة الكلى وتوصية الطبيب المختص.',
    ],
    clinicalRationaleAr:
      'يوفر أوميغا-3 وفيتامين B12 طبيعياً لمستخدمي الميتفورمين، ويحمي الأوعية الدموية دون تحميل صوديوم.',
    swapsNoteAr: 'تُعدل كمية البروتين والحصص حسب مرحلة الكلى وتوصية الطبيب المختص.',
    approvalStatus: 'published',
  },
  {
    id: 'rec_golden_oat_chia',
    titleAr: 'بارفيه الشوفان المنقوع والشيا بزبادي اللوز والتوت',
    subtitleAr: 'خيار صباحي بارد غني ببيتا-جلوكان وأوميغا-3 النباتية دون سكر مضاف',
    prepMinutes: 10,
    calories: 385,
    proteinG: 14,
    carbsG: 39,
    fiberG: 11,
    healthyFatG: 18,
    imageUrl: '/src/assets/images/recipe_oat_chia_parfait_1796429457873.jpg',
    cleanIngredientsAr: [
      '45 جم شوفان مقطوع معتمد خالياً من الغلوتين منقوع',
      '1 ملعقة كبيرة بذور شيا منقوعة',
      '120 جم زبادي لوز غير محلى',
      '60 جم توت أزرق طازج + 15 جم جوز مجروش + قرفة سيلانية',
    ],
    ingredientTags: ['oats_chia_soluble_fiber', 'almond_yogurt', 'blueberries', 'walnuts', 'calcium_fiber_caffeine_near_thyroid'],
    suitableConditionIds: ['cond_t2dm', 'cond_celiac', 'cond_pcos', 'cond_cardio_lipids'],
    contraindicatedConditionIds: [],
    cautionConditionIds: ['cond_ckd_htn', 'cond_oncology'],
    conditionCautionNotes: {
      cond_ckd_htn: 'يُخفض الجوز وتُستبدل الشيا ببذور كتان محدودة إذا كان البوتاسيوم مقيداً.',
      cond_oncology: 'في حالات نقص المناعة الشديد، يُغلى الشوفان جيداً ويُغسل التوت جيداً.',
    },
    stepsAr: [
      'يُنقع الشوفان والشيا مع القرفة في ماء دافئ أو حليب لوز لتفكيك حمض الفيتيك وتسهيل الهضم.',
      'تُصف طبقات زبادي اللوز غير المحلى فوق الشوفان المنقوع.',
      'يُزين بالتوت الأزرق والجوز المجروش قبل التقديم مباشرة.',
    ],
    clinicalRationaleAr:
      'نقع الشوفان يرفع توافر المعادن ويخفف العبء الهضمي، كما تخفض القرفة والتوت الإجهاد التأكسدي بعد الأكل.',
    approvalStatus: 'published',
  },
  {
    id: 'rec_lentil_shakshuka',
    titleAr: 'شكشوكة العدس الأحمر والأعشاب مع خبز الحنطة السوداء',
    subtitleAr: 'طبق Brunchy دافئ عالي البروتين والحديد النباتي بلمسة متوسطية',
    prepMinutes: 20,
    calories: 465,
    proteinG: 26,
    carbsG: 42,
    fiberG: 12,
    healthyFatG: 19,
    imageUrl: '/src/assets/images/recipe_lentil_shakshuka_1796429458052.jpg',
    cleanIngredientsAr: [
      '70 جم عدس أحمر منقوع ومسلوق جيداً',
      '2 بيضة عضوية',
      '150 جم طماطم مبشورة + بقدونس وكزبرة',
      '1 ملعقة كبيرة زيت زيتون بكر + شريحة خبز حنطة سوداء',
    ],
    ingredientTags: ['red_lentils', 'eggs', 'parsley', 'olive_oil', 'high_vitamin_k', 'whole_legumes_unsoaked'],
    suitableConditionIds: ['cond_t2dm', 'cond_celiac', 'cond_pcos', 'cond_autoimmune'],
    contraindicatedConditionIds: [],
    cautionConditionIds: ['cond_ibs_ibd', 'cond_ckd_htn'],
    conditionCautionNotes: {
      cond_ibs_ibd: 'يُنقع العدس 8 ساعات ويُشطف جيداً وتُقتصر الحصة على ملعقتين وقت النوبات.',
      cond_ckd_htn: 'العدس والطماطم غنيان بالبوتاسيوم؛ يُستعاض عنها بقرع مشوي وبياض بيض في الكلى المتقدمة.',
    },
    stepsAr: [
      'يُطهى العدس الأحمر المنقوع مع الطماطم المبشورة وزيت الزيتون على نار هادئة 10 دقائق.',
      'تُصنع فجوات في الصلصة ويُكسر البيض ليُطهى مغطىً 5 دقائق.',
      'يُرش البقدونس الطازج ويُقدم مع خبز الحنطة السوداء.',
    ],
    clinicalRationaleAr:
      'مزيج العدس والبيض يوفر طيف أحماض أمينية متكامل يدعم استقرار الطاقة والحديد.',
    approvalStatus: 'published',
  },
  {
    id: 'rec_tahini_herb_toast',
    titleAr: 'توست الحنطة السوداء باللبن المخمّر والزعتر وزيت الزيتون',
    subtitleAr: 'خيار سريع خلال 8 دقائق لطفل أو بالغ يبحث عن خفة هضمية وطعم أصيل',
    prepMinutes: 8,
    calories: 340,
    proteinG: 12,
    carbsG: 32,
    fiberG: 7,
    healthyFatG: 18,
    cleanIngredientsAr: [
      'شريحتان خبز حنطة سوداء محمصتان',
      '3 ملاعق كبيرة زبادي لوز مخمّر أو لبنة خالية من اللاكتوز',
      '1 ملعقة كبيرة زيت زيتون بكر + زعتر بلدي بدون ملح مضاف',
      'شرائح خيار مقشر + أوراق نعناع طازجة',
    ],
    ingredientTags: ['buckwheat', 'almond_yogurt', 'olive_oil', 'thyme', 'mint'],
    suitableConditionIds: ['cond_celiac', 'cond_ibs_ibd', 'cond_pediatric', 'cond_ckd_htn', 'cond_t2dm'],
    contraindicatedConditionIds: [],
    cautionConditionIds: [],
    conditionCautionNotes: {},
    stepsAr: [
      'يُحمّص خبز الحنطة السوداء خفيفاً.',
      'تُفرد طبقة من اللبن المخمر الخالي من اللاكتوز، ويُرش الزعتر البري وزيت الزيتون البكر.',
      'يُقدم مع الخيار والنعناع الطازج.',
    ],
    clinicalRationaleAr:
      'وصفة خفيفة خالية من الغلوتين واللاكتوز والسكريات المضافة، مناسبة للأطفال وللمصابين بالقولون والضغط.',
    approvalStatus: 'published',
  },
  {
    id: 'rec_turmeric_ginger_broth',
    titleAr: 'بيض مسلوق على بخار الأعشاب مع حساء القرع والكركم الذهبي',
    subtitleAr: 'وجبة دافئة ملطفة للأغشية الهضمية — تخضع لتنبيه مميعات الدم',
    prepMinutes: 16,
    calories: 360,
    proteinG: 19,
    carbsG: 28,
    fiberG: 6,
    healthyFatG: 19,
    cleanIngredientsAr: [
      '200 جم قرع عسلي مهروس مطهو على البخار',
      '2 بيضة مسلوقة طرية',
      'ملعقة صغيرة كركم وزنجبيل مركز للطهي العلاجي',
      '1 ملعقة كبيرة زيت زيتون بكر ممتاز',
    ],
    ingredientTags: ['pumpkin', 'eggs', 'high_dose_turmeric_supplement', 'olive_oil'],
    suitableConditionIds: ['cond_ibs_ibd', 'cond_autoimmune', 'cond_celiac'],
    contraindicatedConditionIds: [],
    cautionConditionIds: ['cond_oncology'],
    conditionCautionNotes: {
      cond_oncology: 'عند استخدام جرعات كركم أو زنجبيل مركزة، يجب مراجعة صيدلي الأورام أو الاكتفاء برشة طهي خفيفة.',
    },
    stepsAr: [
      'يُطهى القرع العسلي على البخار ويُهرس مع رشة فلفل أسود وزيت زيتون.',
      'يُضاف البيض المسلوق ويُقدم دافئاً لتهدئة المعدة.',
    ],
    clinicalRationaleAr:
      'لطيفة وسهلة البلع والهضم، لكنها تتطلب فحص التداخل الدوائي مع مميعات الدم (الوارفارين) لوجود الكركم والزنجبيل.',
    approvalStatus: 'published',
  },
];

export const DEFAULT_CLINICAL_DATASET: ClinicalDataset = {
  conditions: HEALTH_CONDITIONS,
  medications: MEDICATIONS,
  interactions: DRUG_NUTRIENT_INTERACTIONS,
  substitutes: SMART_SUBSTITUTES,
  recipes: BRUNCHY_RECIPES,
};

export const INITIAL_PROGRESS_LOGS: ProgressLogEntry[] = [
  {
    id: 'log-1',
    date: '2026-11-30',
    mealOrSubstituteAr: 'برنش البيض والأفوكادو + استبدال الخبز الأبيض',
    energyScore: 4,
    digestionScore: 4,
    fastingGlucose: 118,
    symptomNoteAr: 'ثبات واضح في الطاقة حتى الظهر دون خمول بعد الأكل.',
  },
  {
    id: 'log-2',
    date: '2026-12-01',
    mealOrSubstituteAr: 'بارفيه الشوفان المنقوع والشيا + حليب اللوز غير المحلى',
    energyScore: 4,
    digestionScore: 4,
    fastingGlucose: 114,
    symptomNoteAr: 'انتفاخ خفيف أقل من المعتاد بعد نقع الشوفان ليلاً.',
  },
  {
    id: 'log-3',
    date: '2026-12-02',
    mealOrSubstituteAr: 'برنش خفيف منخفض الصوديوم بالسلمون والكينوا',
    energyScore: 5,
    digestionScore: 5,
    fastingGlucose: 109,
    symptomNoteAr: 'شبع ممتاز وراحة هضمية كاملة.',
  },
  {
    id: 'log-4',
    date: '2026-12-03',
    mealOrSubstituteAr: 'توست الحنطة السوداء بالزعتر وزيت الزيتون البكر',
    energyScore: 4,
    digestionScore: 5,
    fastingGlucose: 106,
    symptomNoteAr: 'استجابة سكر صائم مستقرة مع التزام فاصل دواء الغدة.',
  },
];

export const V1_SEED_PACK_BUNDLE: V1DataBundle = {
  metadata: {
    version: '1.0',
    seed_batch: 'v1_initial_test_pack',
    project: 'healthy_brunchy_sol_plus',
    language: 'ar',
    review_status: 'clinical_reviewed',
    medical_disclaimer:
      'هذه البيانات إرشادية وتنظيمية لنسخة الاختبار الأولية ولا تُعد وصفة طبية أو بديلاً عن متابعة الطبيب المعالج أو الصيدلي.',
  },
  conditions: [
    {
      id: 'cond_t2dm',
      slug: 'type-2-diabetes',
      name_ar: 'السكري من النوع الثاني',
      category: 'metabolic_endocrine',
      summary_ar:
        'ضبط استجابة السكر والدم عبر وجبات متوازنة الألياف والبروتين والدهون الصحية وتجنب ارتفاعات السكر المفاجئة.',
      nutritional_principles_ar: [
        'دمج الألياف والبروتين مع كل حصة نشويات لتخفيف الذروة السكرية',
        'اعتماد مصادر كربوهيدرات كاملة ومعتدلة الكمية',
        'تجنب السكريات الحرة والعصائر والمشروبات المحلاة',
      ],
      common_restrictions_ar: [
        'السكريات المضافة والمخبوزات البيضاء المكررة',
        'الوجبات المقلية بالزيوت المهدرجة أو المشبعة بكثرة',
      ],
    },
    {
      id: 'cond_celiac',
      slug: 'celiac-disease',
      name_ar: 'الداء البطني (السيلياك)',
      category: 'gastrointestinal_autoimmune',
      summary_ar:
        'التزام صارم بخلو الطعام من الغلوتين ومنع التلوث المتقاطع لحماية الغشاء المخاطي للأمعاء الدقيقة.',
      nutritional_principles_ar: [
        'استبعاد القمح والشعير والجاودار وكل مشتقاتهما بشكل كامل',
        'التحقق من شهادة الخلو من الغلوتين لأي منتج أو شوفان أو بهارات مخلوطة',
        'منع التلوث المتقاطع في ألواح التقطيع والأواني والزيوت',
      ],
      common_restrictions_ar: [
        'الخبز والمعجنات والدقيق غير المعتمد كخالٍ من الغلوتين',
        'الصلصات أو التوابل المجهولة المصدر المحتوية على غلوتين',
      ],
    },
    {
      id: 'cond_pcos',
      slug: 'polycystic-ovary-syndrome',
      name_ar: 'تكيس المبايض (PCOS)',
      category: 'endocrine_metabolic',
      summary_ar:
        'دعم الحساسية للأنسولين وتقليل الالتهاب المزمن عبر وجبات غنية بالألياف والبروتين والدهون المفيدة.',
      nutritional_principles_ar: [
        'تثبيت مستوى الطاقة والسكر عبر برنش متوازن البروتين والألياف',
        'إدراج أوميغا-3 والدهون الصحية غير المشبعة',
        'تقليل السكريات المضافة والأطعمة فائقة المعالجة',
      ],
      common_restrictions_ar: [
        'السكريات المضافة والحلويات الصناعية',
        'الدقيق الأبيض والدهون المهدرجة',
      ],
    },
    {
      id: 'cond_ckd_htn',
      slug: 'kidney-and-hypertension-care',
      name_ar: 'دعم الكلى وضبط الضغط',
      category: 'renal_cardiovascular',
      summary_ar:
        'موازنة الصوديوم والبوتاسيوم والفوسفور وجودة البروتين حسب المرحلة السريرية والتحاليل المخبرية.',
      nutritional_principles_ar: [
        'تقليل الملح المضاف والصلصات عالية الصوديوم',
        'مراقبة حصص البروتين والمعادن وفق توجيه الطبيب والتحاليل',
        'الاعتماد على النكهات الطبيعية والأعشاب الآمنة بدلاً من الملح الزائد',
      ],
      common_restrictions_ar: [
        'المخللات واللحوم المصنعة والمعلبات عالية الملح',
        'بدائل الملح المحتوية على بوتاسيوم دون استشارة طبية في حالات الكلى',
      ],
    },
  ],
  medications: [
    {
      id: 'med_metformin',
      generic_name: 'Metformin',
      name_ar: 'ميتفورمين',
      drug_class: 'biguanide_antidiabetic',
      general_guidance_ar:
        'يُفضل تناوله مع الوجبات أو بعدها لتقليل الانزعاج الهضمي، مع الانتباه لفيتامين B12 على المدى الطويل.',
    },
    {
      id: 'med_warfarin',
      generic_name: 'Warfarin',
      name_ar: 'وارفارين',
      drug_class: 'vitamin_k_antagonist',
      general_guidance_ar:
        'يتطلب ثباتاً نسبياً في كمية فيتامين K وحذراً عالياً مع بعض الأعشاب والمكملات الغذائية.',
    },
    {
      id: 'med_levothyroxine',
      generic_name: 'Levothyroxine',
      name_ar: 'ليفوثيروكسين (الغدة الدرقية)',
      drug_class: 'thyroid_hormone',
      general_guidance_ar:
        'حساس جداً للتداخل مع امتصاص المعدة؛ يُفصل زمنياً عن القهوة، الكالسيوم، الحديد، وبعض الألياف.',
    },
  ],
  food_drug_interactions: [
    {
      id: 'fdi_metformin_01',
      medication_id: 'med_metformin',
      trigger_item_ar: 'الكحول أو الإفراط في الكربوهيدرات البسيطة مع وجبات ثقيلة دهنية',
      trigger_type: 'food',
      severity: 'caution_timing',
      mechanism_ar:
        'قد يزيد من اضطرابات الجهاز الهضمي أو يخل باستقرار سكر الدم والآثار الاستقلابية.',
      action_advice_ar: 'تناول الدواء مع وجبة متوازنة وتجنب الكحول كلياً.',
      evidence_note: 'إرشادات دوائية قياسية للسكري',
    },
    {
      id: 'fdi_warfarin_01',
      medication_id: 'med_warfarin',
      trigger_item_ar:
        'التغير المفاجئ في كمية الخضار الورقية الخضراء أو مكملات الأعشاب عالية الجرعة',
      trigger_type: 'herb',
      severity: 'avoid',
      mechanism_ar:
        'فيتامين K يعاكس تأثير الوارفارين، وبعض الأعشاب تزيد خطر النزيف.',
      action_advice_ar:
        'الحفاظ على ثبات الحصص وتجنب المكملات العشبية غير الموثقة دون مراجعة الطبيب.',
      evidence_note: 'مرجع تداخلات مضادات التخثر',
    },
    {
      id: 'fdi_levo_01',
      medication_id: 'med_levothyroxine',
      trigger_item_ar:
        'القهوة الصباحية، مكملات الحديد أو الكالسيوم، وبعض الأطعمة عالية الألياف فور تناول الجرعة',
      trigger_type: 'food',
      severity: 'caution_timing',
      mechanism_ar: 'تقلل امتصاص الدواء في الأمعاء وتخفض فعاليته العلاجية.',
      action_advice_ar:
        'الالتزام بفاصل زمني مناسب (عادة 30–60 دقيقة قبل الفطور/القهوة، و4 ساعات عن الحديد/الكالسيوم) حسب تعليمات الطبيب.',
      evidence_note: 'بروتوكول امتصاص هرمون الغدة الدرقية',
    },
  ],
  substitutes: [
    {
      id: 'sub_bread_01',
      target_ingredient_label: 'الخبز الأبيض / الدقيق المكرر',
      substitute_name_ar: 'خبز حبوب كاملة أو بديل معتمد خالٍ من الغلوتين حسب الحالة',
      suitable_for_condition_ids: ['cond_t2dm', 'cond_pcos', 'cond_celiac'],
      not_suitable_for_condition_ids: [],
      safety_status: 'safe_with_conditions',
      when_safe_ar:
        'مناسب للسكري وتكيس المبايض عند اختيار حبوب كاملة متوازنة الحصة، ومناسب للسيلياك فقط إذا كان معتمداً خالياً من الغلوتين 100%.',
      when_caution_or_avoid_ar:
        'يُمنع أي خبز قمح/شعير لمرضى السيلياك حتى لو كان كامل الحبة، ويُضبط حسب الصوديوم والبوتاسيوم في مشاكل الكلى.',
    },
    {
      id: 'sub_sugar_01',
      target_ingredient_label: 'السكر الأبيض والمحليات الصناعية العشوائية',
      substitute_name_ar:
        'تقليل التحلية تدريجياً مع الاعتماد على نكهات طبيعية أو بدائل مدروسة',
      suitable_for_condition_ids: ['cond_t2dm', 'cond_pcos', 'cond_celiac', 'cond_ckd_htn'],
      not_suitable_for_condition_ids: [],
      safety_status: 'safe_with_conditions',
      when_safe_ar:
        'آمن عندما يقلل الحمل السكري ولا يرفع السكر أو الالتهاب، ويُراعي الكمية الكلية.',
      when_caution_or_avoid_ar:
        'يجب الانتباه لحصة الكربوهيدرات الكلية في السكري وتجنب الإفراط في أي محليات غير مناسبة للحالة.',
    },
    {
      id: 'sub_salt_01',
      target_ingredient_label: 'ملح الطعام الزائد والصلصات المالحة',
      substitute_name_ar:
        'أعشاب عطرية طبيعية، ليمون، ثوم، وبهارات نقية بدون ملح مضاف',
      suitable_for_condition_ids: ['cond_t2dm', 'cond_celiac', 'cond_pcos', 'cond_ckd_htn'],
      not_suitable_for_condition_ids: [],
      safety_status: 'safe',
      when_safe_ar:
        'خيار ممتاز لرفع النكهة دون إضافة صوديوم، ويدعم ضبط الضغط وصحة القلب والكلى.',
      when_caution_or_avoid_ar:
        'يُراعى وجود بوتاسيوم أو أعشاب محددة إذا كان هناك تداخل دوائي أو قيود كلوية خاصة.',
    },
  ],
  brunch_recipes: [
    {
      id: 'brunch_pcos_t2dm_01',
      title_ar: 'برنش البيض والأفوكادو/الزيتون مع خبز مدروس',
      meal_type: 'brunch',
      suitable_condition_ids: ['cond_t2dm', 'cond_pcos', 'cond_celiac'],
      prep_time_minutes: 12,
      macros: {
        calories: 430,
        protein_g: 26,
        carbs_g: 32,
        fat_g: 21,
        fiber_g: 7,
      },
      key_ingredients_ar: [
        'بيضتان أو بياض بيض + بيضة كاملة',
        'شريحة خبز مناسبة للحالة (معتمدة خالية من الغلوتين للسيلياك)',
        'خضار طازجة + ملعقة صغيرة زيت زيتون بكر',
      ],
      preparation_steps_ar: [
        'تحضير البيض والخضار بطريقة صحية منخفضة الدهون.',
        'تقديمه مع حصة نشويات محسوبة وألياف لدعم الشبع وثبات الطاقة.',
        'مراعاة فاصل التوقيت إذا كان المستخدم يتناول دواءً مثل ليفوثيروكسين.',
      ],
      swaps_note_ar:
        'يمكن استبدال الخبز بحصة شوفان معتمد خالٍ من الغلوتين أو خضار إضافية لتقليل النشويات.',
    },
    {
      id: 'brunch_renal_heart_01',
      title_ar: 'برنش خفيف منخفض الصوديوم بالأعشاب والبروتين النظيف',
      meal_type: 'brunch',
      suitable_condition_ids: ['cond_ckd_htn', 'cond_t2dm'],
      prep_time_minutes: 15,
      macros: {
        calories: 390,
        protein_g: 24,
        carbs_g: 35,
        fat_g: 16,
        fiber_g: 6,
      },
      key_ingredients_ar: [
        'مصدر بروتين نظيف غير مملح مسبقاً',
        'حصة خبز أو نشويات محسوبة بدون ملح مضاف',
        'أعشاب طبيعية وعصرة ليمون ورشة زيت زيتون',
      ],
      preparation_steps_ar: [
        'طهي المكونات دون إضافة ملح أو صوصات جاهزة عالية الصوديوم.',
        'إضافة النكهات الطبيعية بعد الطهي للحفاظ على الطعم.',
        'ضبط الكمية النهائية حسب إرشادات الطبيب والتحاليل.',
      ],
      swaps_note_ar:
        'تُعدل كمية البروتين والحصص حسب مرحلة الكلى وتوصية الطبيب المختص.',
    },
  ],
};
