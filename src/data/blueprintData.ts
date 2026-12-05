import {
  RoadmapFeature,
  SchemaEntity,
  SprintWeekPlan,
  UserFlowSpec,
} from '../types/clinical';

export const POSTGRES_SCHEMA_DDL = `-- هيكلة قاعدة البيانات الرسمية (PostgreSQL Schema — v1)
-- 1. الحالات الصحية والمرضية
CREATE TABLE conditions (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name_ar TEXT NOT NULL,
    category TEXT NOT NULL,
    summary_ar TEXT NOT NULL,
    nutritional_principles_ar JSONB NOT NULL DEFAULT '[]'::jsonb,
    common_restrictions_ar JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. الأدوية
CREATE TABLE medications (
    id TEXT PRIMARY KEY,
    generic_name TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    drug_class TEXT NOT NULL,
    general_guidance_ar TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. التداخلات الغذائية - الدوائية
CREATE TABLE food_drug_interactions (
    id TEXT PRIMARY KEY,
    medication_id TEXT NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
    trigger_item_ar TEXT NOT NULL,
    trigger_type TEXT NOT NULL CHECK (trigger_type IN ('food', 'herb', 'supplement')),
    severity TEXT NOT NULL CHECK (severity IN ('safe', 'caution_timing', 'avoid')),
    mechanism_ar TEXT NOT NULL,
    action_advice_ar TEXT NOT NULL,
    evidence_note TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. مكتبة البدائل الفورية + قواعد الربط بالحالات
CREATE TABLE substitutes (
    id TEXT PRIMARY KEY,
    target_ingredient_label TEXT NOT NULL,
    substitute_name_ar TEXT NOT NULL,
    safety_status TEXT NOT NULL CHECK (safety_status IN ('safe', 'safe_with_conditions', 'caution')),
    when_safe_ar TEXT NOT NULL,
    when_caution_or_avoid_ar TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE substitute_condition_rules (
    substitute_id TEXT NOT NULL REFERENCES substitutes(id) ON DELETE CASCADE,
    condition_id TEXT NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
    relation_type TEXT NOT NULL CHECK (relation_type IN ('suitable', 'not_suitable', 'caution')),
    PRIMARY KEY (substitute_id, condition_id)
);

-- 5. وصفات Brunch الذكية والمحسوبة + جدول الربط بالحالات
CREATE TABLE brunch_recipes (
    id TEXT PRIMARY KEY,
    title_ar TEXT NOT NULL,
    meal_type TEXT NOT NULL DEFAULT 'brunch',
    prep_time_minutes INT NOT NULL,
    calories INT NOT NULL,
    protein_g NUMERIC(6,2) NOT NULL,
    carbs_g NUMERIC(6,2) NOT NULL,
    fat_g NUMERIC(6,2) NOT NULL,
    fiber_g NUMERIC(6,2) NOT NULL DEFAULT 0,
    key_ingredients_ar JSONB NOT NULL DEFAULT '[]'::jsonb,
    preparation_steps_ar JSONB NOT NULL DEFAULT '[]'::jsonb,
    swaps_note_ar TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE recipe_conditions (
    recipe_id TEXT NOT NULL REFERENCES brunch_recipes(id) ON DELETE CASCADE,
    condition_id TEXT NOT NULL REFERENCES conditions(id) ON DELETE CASCADE,
    PRIMARY KEY (recipe_id, condition_id)
);

-- 6. ملف المستخدم ونتائج التشخيص التمهيدي (Intake)
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT,
    goal_ar TEXT,
    primary_condition_id TEXT REFERENCES conditions(id),
    secondary_condition_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    medication_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. سجل متابعة التقدم والأعراض
CREATE TABLE symptom_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    logged_for_date DATE NOT NULL DEFAULT CURRENT_DATE,
    meal_or_substitute_note TEXT NOT NULL,
    energy_score INT CHECK (energy_score BETWEEN 1 AND 5),
    digestion_score INT CHECK (digestion_score BETWEEN 1 AND 5),
    symptoms_note TEXT,
    lab_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fdi_medication_id ON food_drug_interactions(medication_id);
CREATE INDEX idx_substitutes_target_label ON substitutes(target_ingredient_label);
CREATE INDEX idx_symptom_logs_user_date ON symptom_logs(user_id, logged_for_date DESC);`;

export const DATABASE_SCHEMA_ENTITIES: SchemaEntity[] = [
  {
    id: 'conditions',
    tableName: 'conditions',
    titleAr: 'الحالات الصحية والأمراض',
    layer: 'core_clinical',
    descriptionAr:
      'الكيان المرجعي للحالات المرضية في v1 (مثل cond_t2dm، cond_celiac، cond_pcos، cond_ckd_htn) مع مبادئ غذائية مهيكلة بصيغة JSONB.',
    fields: [
      { name: 'id', type: 'TEXT', constraint: 'PK', descriptionAr: 'المعرف الموحد للحالة (مثل cond_pcos)' },
      { name: 'slug', type: 'TEXT', constraint: 'UNIQUE NOT NULL', descriptionAr: 'الاسم المختصر للروابط والبحث' },
      { name: 'name_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'الاسم السريري بالعربية' },
      { name: 'category', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'التصنيف الطبي (metabolic_endocrine, renal_cardiovascular...)' },
      { name: 'nutritional_principles_ar', type: 'JSONB', constraint: 'NOT NULL', descriptionAr: 'المبادئ التغذوية الأساسية للحالة' },
      { name: 'common_restrictions_ar', type: 'JSONB', constraint: 'NOT NULL', descriptionAr: 'الموانع الغذائية الشائعة' },
    ],
    relationsAr: [
      'يرتبط N:M مع substitutes عبر جدول substitute_condition_rules',
      'يرتبط N:M مع brunch_recipes عبر جدول recipe_conditions',
    ],
  },
  {
    id: 'medications',
    tableName: 'medications',
    titleAr: 'الأدوية والمواد الفعالة',
    layer: 'core_clinical',
    descriptionAr:
      'قاعدة الأدوية الشائعة المصاحبة للحالات المزمنة (med_metformin، med_warfarin، med_levothyroxine) مع الإرشاد الدوائي العام.',
    fields: [
      { name: 'id', type: 'TEXT', constraint: 'PK', descriptionAr: 'المعرف الموحد للدواء (مثل med_warfarin)' },
      { name: 'generic_name', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'المادة الفعالة العلمية' },
      { name: 'name_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'الاسم بالعربية' },
      { name: 'drug_class', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'الفئة الدوائية (anticoagulant, thyroid_hormone...)' },
      { name: 'general_guidance_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'التوجيه الدوائي العام مع الغذاء' },
    ],
    relationsAr: [
      'يرتبط 1:N بجدول food_drug_interactions لفحص التداخلات',
    ],
  },
  {
    id: 'food_drug_interactions',
    tableName: 'food_drug_interactions',
    titleAr: 'التداخلات الغذائية–الدوائية',
    layer: 'core_clinical',
    descriptionAr:
      'يربط الدواء بالغذاء أو العشبة أو المكمل، ويصنف الخطورة إلى (safe | caution_timing | avoid) مع الآلية والنصيحة العملية والمرجع.',
    fields: [
      { name: 'id', type: 'TEXT', constraint: 'PK', descriptionAr: 'معرف التداخل (مثل fdi_warfarin_01)' },
      { name: 'medication_id', type: 'TEXT', constraint: 'FK -> medications.id', descriptionAr: 'الدواء المستهدف' },
      { name: 'trigger_item_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'العنصر الغذائي أو العشبي المتداخل' },
      { name: 'trigger_type', type: 'TEXT', constraint: 'food | herb | supplement', descriptionAr: 'تصنيف العنصر المتداخل' },
      { name: 'severity', type: 'TEXT', constraint: 'safe | caution_timing | avoid', descriptionAr: 'مستوى الخطورة الثلاثي' },
      { name: 'action_advice_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'التوجيه التوقيتي أو البديل العملي' },
      { name: 'evidence_note', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'المرجع العلمي المعتمد' },
    ],
    relationsAr: [
      'مفهرس بـ idx_fdi_medication_id ومخزن مؤقتاً في Redis للاسترجاع الفوري',
    ],
  },
  {
    id: 'substitutes',
    tableName: 'substitutes',
    titleAr: 'مكتبة البدائل الفورية وقواعدها',
    layer: 'nutrition_engine',
    descriptionAr:
      'تخزن بدائل المكونات اليومية وحالتها (safe | safe_with_conditions | caution) مع جدول ربط صريح يفصل المناسب عن غير المناسب.',
    fields: [
      { name: 'id', type: 'TEXT', constraint: 'PK', descriptionAr: 'معرف البديل (مثل sub_bread_01)' },
      { name: 'target_ingredient_label', type: 'TEXT', constraint: 'INDEX NOT NULL', descriptionAr: 'المكون التقليدي المستهدف للاستبدال' },
      { name: 'substitute_name_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'اسم البديل العملي' },
      { name: 'safety_status', type: 'TEXT', constraint: 'safe | safe_with_conditions | caution', descriptionAr: 'حالة الأمان' },
      { name: 'when_safe_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'متى يكون البديل آمناً' },
      { name: 'when_caution_or_avoid_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'متى يُحذر أو يُتجنب صراحةً' },
    ],
    relationsAr: [
      'يرتبط بالحالات عبر substitute_condition_rules (relation_type: suitable | not_suitable | caution)',
    ],
  },
  {
    id: 'brunch_recipes',
    tableName: 'brunch_recipes',
    titleAr: 'وصفات Brunch الذكية',
    layer: 'nutrition_engine',
    descriptionAr:
      'وصفات Brunch معايرة السعرات والبروتين والكربوهيدرات والدهون والألياف ومربوطة بالحالات عبر recipe_conditions.',
    fields: [
      { name: 'id', type: 'TEXT', constraint: 'PK', descriptionAr: 'معرف الوصفة (مثل brunch_pcos_t2dm_01)' },
      { name: 'title_ar', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'عنوان الوصفة' },
      { name: 'prep_time_minutes', type: 'INT', constraint: 'NOT NULL', descriptionAr: 'زمن التحضير بالدقائق' },
      { name: 'calories', type: 'INT', constraint: 'NOT NULL', descriptionAr: 'السعرات الحرارية للوجبة' },
      { name: 'protein_g / carbs_g / fat_g / fiber_g', type: 'NUMERIC(6,2)', constraint: 'NOT NULL', descriptionAr: 'الماكروز والألياف المحسوبة' },
      { name: 'key_ingredients_ar', type: 'JSONB', constraint: 'NOT NULL', descriptionAr: 'قائمة المكونات الأساسية النظيفة' },
    ],
    relationsAr: [
      'يرتبط N:M مع conditions عبر جدول recipe_conditions',
    ],
  },
  {
    id: 'user_profiles',
    tableName: 'user_profiles',
    titleAr: 'ملف المستخدم والتشخيص التمهيدي',
    layer: 'user_tracking',
    descriptionAr:
      'يحفظ مخرجات Intake Smart Flow من حالة أساسية وحالات مرافقة وأدوية نشطة وهدف غذائي.',
    fields: [
      { name: 'id', type: 'UUID', constraint: 'PK DEFAULT gen_random_uuid()', descriptionAr: 'معرف المستخدم' },
      { name: 'primary_condition_id', type: 'TEXT', constraint: 'FK -> conditions.id', descriptionAr: 'الحالة الصحية الأساسية' },
      { name: 'secondary_condition_ids', type: 'JSONB', constraint: 'NOT NULL', descriptionAr: 'قائمة الحالات المرافقة' },
      { name: 'medication_ids', type: 'JSONB', constraint: 'NOT NULL', descriptionAr: 'قائمة الأدوية النشطة' },
      { name: 'goal_ar', type: 'TEXT', descriptionAr: 'الهدف الغذائي المختار' },
    ],
    relationsAr: [
      'يرتبط 1:N بجدول symptom_logs لتتبع الاستجابة اليومية',
    ],
  },
  {
    id: 'symptom_logs',
    tableName: 'symptom_logs',
    titleAr: 'سجل متابعة التقدم والأعراض',
    layer: 'user_tracking',
    descriptionAr:
      'سجل يومي سريع (30 ثانية) يربط الوجبة أو البديل بمؤشرات الطاقة والهضم (1–5) وملاحظات الأعراض أو التحاليل.',
    fields: [
      { name: 'id', type: 'UUID', constraint: 'PK', descriptionAr: 'معرف السجل' },
      { name: 'user_id', type: 'UUID', constraint: 'FK -> user_profiles.id', descriptionAr: 'المستخدم' },
      { name: 'logged_for_date', type: 'DATE', constraint: 'NOT NULL', descriptionAr: 'تاريخ الوجبة' },
      { name: 'meal_or_substitute_note', type: 'TEXT', constraint: 'NOT NULL', descriptionAr: 'الوجبة أو البديل المستخدم' },
      { name: 'energy_score', type: 'INT', constraint: 'CHECK (1..5)', descriptionAr: 'مؤشر الطاقة من 1 إلى 5' },
      { name: 'digestion_score', type: 'INT', constraint: 'CHECK (1..5)', descriptionAr: 'مؤشر الراحة الهضمية من 1 إلى 5' },
      { name: 'lab_note', type: 'TEXT', descriptionAr: 'قراءة مخبرية أو ملاحظة متابعة' },
    ],
    relationsAr: [
      'مفهرس بـ idx_symptom_logs_user_date لعرض المخطط الزمني بسرعة',
    ],
  },
];

export const USER_FLOWS: UserFlowSpec[] = [
  {
    id: 'flow-intake',
    titleAr: 'مسار التشخيص التمهيدي الموجّه (Intake Smart Flow)',
    objectiveAr:
      'شريط تقدم من 4 خطوات (الحالة الأساسية ← الحالات المرافقة ← الأدوية ← الهدف) مع بحث سريع وزر "البدء من جديد".',
    steps: [
      {
        stepNumber: 1,
        screenNameAr: 'شاشة الإخلاء والبحث السريع عن الحالة الأساسية',
        userActionAr: 'يؤكد المستخدم الإخلاء الطبي، ويبحث أو يختار حالته الصحية الأساسية من البطاقات التفاعلية.',
        systemLogicAr: 'تفعيل زر المتابعة بعد تأكيد الإخلاء الطبي وتحميل المبادئ الغذائية للحالة.',
        safetyGateAr: 'إخلاء مسؤولية إلزامي: المنصة أداة إرشادية وتنظيمية ولا تغني عن استشارة الطبيب.',
      },
      {
        stepNumber: 2,
        screenNameAr: 'اختيار الحالات المرافقة والأدوية الحالية',
        userActionAr: 'يحدد الحالات المرافقة والأدوية النشطة (مثل ميتفورمين، وارفارين، ليفوثيروكسين).',
        systemLogicAr: 'تفعيل تنبيهات التداخل الغذائي–الدوائي تلقائياً ومطابقة موانع الوصفات.',
        safetyGateAr: 'إبراز التداخلات الدوائية بدرجاتها الثلاث (آمن / حذر – توقيت / تجنب تام).',
      },
      {
        stepNumber: 3,
        screenNameAr: 'تحديد الهدف اليومي',
        userActionAr: 'يختار الأولوية العملية لوجباته الصباحية.',
        systemLogicAr: 'ترتيب وصفات Brunchy المتوافقة والبدائل الفورية.',
      },
      {
        stepNumber: 4,
        screenNameAr: 'شاشة الملخص الفوري (Result Card)',
        userActionAr: 'يستعرض البروتوكول وينتقل مباشرة إلى "وصفات Brunch المناسبة" أو "مكتبة البدائل".',
        systemLogicAr: 'تطبيق الملف على كافة شاشات المنصة مع زر "البدء من جديد" في أي لحظة.',
      },
    ],
  },
  {
    id: 'flow-substitutes',
    titleAr: 'شاشة مكتبة البدائل الفورية (Smart Substitutes)',
    objectiveAr:
      'بحث فوري وفلاتر حسب الحالة الصحية مع بطاقة بديل تعرض متى يكون آمناً ومتى يُحذر أو يُتجنب.',
    steps: [
      {
        stepNumber: 1,
        screenNameAr: 'شريط البحث والفلاتر السريعة',
        userActionAr: 'يبحث المستخدم عن مكون (الخبز الأبيض، السكر، الملح) ويصفّي حسب الحالة الصحية.',
        systemLogicAr: 'تصفية فورية عبر الحالات المسموحة والبحث النصي.',
      },
      {
        stepNumber: 2,
        screenNameAr: 'بطاقة البديل (آمن بشروط / آمن / يحتاج حذراً)',
        userActionAr: 'يقرأ قسم "متى يكون آمناً؟" وقسم "متى يُحذر أو يُتجنب؟".',
        systemLogicAr: 'فصل صريح لقواعد not_suitable_for_condition_ids منعاً لأي التباس.',
        safetyGateAr: 'تمييز البدائل المشروطة (مثل ضرورة خلو الشوفان من الغلوتين لمرضى السيلياك).',
      },
    ],
  },
  {
    id: 'flow-tracker',
    titleAr: 'شاشة وصفات Brunch وسجل المتابعة (1–5)',
    objectiveAr:
      'نموذج إدخال سريع (30 ثانية) يربط الوجبة أو البديل بمؤشر الطاقة والهضم (1–5) والمخطط الزمني.',
    steps: [
      {
        stepNumber: 1,
        screenNameAr: 'تبويب وصفات Brunch المعايرة',
        userActionAr: 'يستعرض الماكروز (سعرات، بروتين، كارب، دهون، ألياف) ويضغط "إضافة إلى سجلي اليوم".',
        systemLogicAr: 'نقل اسم الوصفة مباشرة إلى نموذج التسجيل اليومي.',
      },
      {
        stepNumber: 2,
        screenNameAr: 'تبويب متابعة التقدم والأعراض (1–5)',
        userActionAr: 'يدخل الوجبة ومؤشر الطاقة (1–5) ومؤشر الهضم (1–5) وملاحظة الأعراض أو التحليل.',
        systemLogicAr: 'تحديث المخطط الزمني الفوري وحفظ السجل المتوافق مع جدول symptom_logs.',
      },
    ],
  },
];

export const ROADMAP_FEATURES: RoadmapFeature[] = [
  {
    featureAr: 'قالب JSON الموحد + حزمة Seed Data v1 (الحالات × الأدوية × التداخلات × البدائل × Brunch)',
    moduleAr: 'حوكمة البيانات',
    tier: 'v1_must',
    ownerTeamAr: 'التغذية السريرية + الصيدلة + الهندسة',
    clinicalAuditRequired: true,
  },
  {
    featureAr: 'مسار التشخيص التمهيدي الموجّه (Intake Smart Flow) من 4 خطوات مع بحث سريع',
    moduleAr: 'تجربة المستخدم',
    tier: 'v1_must',
    ownerTeamAr: 'المنتج والتصميم + الواجهة الأمامية',
    clinicalAuditRequired: true,
  },
  {
    featureAr: 'محرك البدائل الفورية مع فصل صريح لـ not_suitable_for_condition_ids',
    moduleAr: 'محرك البدائل',
    tier: 'v1_must',
    ownerTeamAr: 'التغذية + الخلفية + Redis',
    clinicalAuditRequired: true,
  },
  {
    featureAr: 'مكتبة Brunchy مع الاستبعاد التلقائي للمكونات المحظورة وحساب الماكروز',
    moduleAr: 'ركيزة Brunchy',
    tier: 'v1_must',
    ownerTeamAr: 'محتوى الطهي العلاجي + الواجهة',
    clinicalAuditRequired: true,
  },
  {
    featureAr: 'سجل متابعة التقدم والأعراض (1–5) متوافق مع جدول symptom_logs',
    moduleAr: 'المتابعة اليومية',
    tier: 'v1_must',
    ownerTeamAr: 'الواجهة الأمامية + PostgreSQL',
    clinicalAuditRequired: false,
  },
  {
    featureAr: 'تصدير تقرير PDF منظم للزيارة الطبية وأتمتة تذكير الجرعات عبر n8n',
    moduleAr: 'التكامل والأتمتة',
    tier: 'v1_1',
    ownerTeamAr: 'الهندسة + n8n',
    clinicalAuditRequired: false,
  },
  {
    featureAr: 'تطبيق الهاتف (Flutter) بوضع Offline-First وقارئ باركود المكونات',
    moduleAr: 'تطبيق الجوال',
    tier: 'v1_1',
    ownerTeamAr: 'فريق Flutter + API',
    clinicalAuditRequired: false,
  },
  {
    featureAr: 'مزامنة قراءات أجهزة السكر المستمر (CGM) وبوابة الأخصائيين المباشرة',
    moduleAr: 'التوسع الذكي',
    tier: 'v2',
    ownerTeamAr: 'الهندسة المتقدمة + الشراكات الطبية',
    clinicalAuditRequired: true,
  },
];

export const SIX_WEEK_SPRINT_PLAN: SprintWeekPlan[] = [
  {
    weekRange: 'الأسبوع 1 – 2',
    phaseTitleAr: 'التأسيس السريري وهندسة قاعدة البيانات',
    productDesignTasksAr: [
      'اعتماد نظام التصميم RTL بالأخضر الداكن والخشب الطبيعي',
      'تصميم مسار Intake (4 خطوات) وشاشتي البدائل والمتابعة',
    ],
    clinicalContentTasksAr: [
      'تعبئة ومراجعة حزمة Seed Data v1 وفق قالب JSON الموحد',
      'التحقق من توحيد المعرفات (cond_*, med_*, fdi_*, sub_*, brunch_*)',
    ],
    engineeringTasksAr: [
      'تنفيذ جداول PostgreSQL السبعة والفهارس + طبقة Redis Cache',
      'بناء أداة التحقق والاستيراد الآلي لحزم JSON السريرية',
    ],
  },
  {
    weekRange: 'الأسبوع 3 – 4',
    phaseTitleAr: 'تطوير المحركات التفاعلية وبوابة الاعتماد',
    productDesignTasksAr: [
      'اختبار سهولة البحث الفوري والتنقل في شاشات الجوال',
      'ضبط الوضوح البصري لشارات التداخل الدوائي وحالات البدائل',
    ],
    clinicalContentTasksAr: [
      'توسيع التغطية لبقية الحالات (القولون، الأورام، المناعة، الأطفال)',
      'إجراء مراجعة المرحلة الثانية من الصيدلي السريري',
    ],
    engineeringTasksAr: [
      'تطوير واجهات React 19 التفاعلية للمحركات وسجل المتابعة (1–5)',
      'ربط بوابة الاعتماد الثلاثية لمنع نشر مسودات غير مراجعة',
    ],
  },
  {
    weekRange: 'الأسبوع 5 – 6',
    phaseTitleAr: 'التدقيق الطبي، الاختبارات، وإطلاق v1',
    productDesignTasksAr: [
      'مراجعة نصوص إخلاء المسؤولية الطبية وزر البدء من جديد',
      'تحسين سرعة التحميل في البيئات ذات الاتصال المحدود',
    ],
    clinicalContentTasksAr: [
      'اختبار سيناريوهات الحالات المركّبة (سكري + كلى + وارفارين)',
      'اعتماد حزمة v1 الرسمية للبيانات السريرية',
    ],
    engineeringTasksAr: [
      'اختبارات الوحدة والتكامل لمستورد JSON ومحرك المطابقة',
      'نشر حاويات Docker عبر GitHub CI/CD ومراقبة الأداء',
    ],
  },
];

export const MEDICAL_AUDIT_POINTS_AR: string[] = [
  'عدم ترك الحقول الحرجة فارغة في قالب JSON: أي تداخل دوائي يجب أن يحدد severity (safe / caution_timing / avoid) وaction_advice_ar بوضوح.',
  'عدم خلط الموانع بالبدائل: تسجيل الحالات غير المناسبة صراحةً في not_suitable_for_condition_ids وwhen_caution_or_avoid_ar.',
  'توحيد المعرفات (cond_pcos، med_warfarin...) عند الربط بين الحالات والأدوية والبدائل ووصفات Brunchy لضمان سلامة الاستيراد في PostgreSQL.',
  'التحقق الصارم من التوقيت الفاصل لليفوثيروكسين قبل القهوة والألياف والكالسيوم (30–60 دقيقة قبل الفطور، 4 ساعات عن الحديد/الكالسيوم).',
  'التأكيد القانوني والطبي الصريح في بداية مسار Intake وفي كل بطاقة تداخل دوائي بعدم تعديل الجرعات الدوائية دون طبيب مختص.',
];

export interface ApiV1EndpointSpec {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  titleAr: string;
  requestSpecAr: string;
  responseSpecAr: string;
  samplePath: string;
  sampleBody?: string;
}

export const API_V1_ENDPOINTS: ApiV1EndpointSpec[] = [
  {
    id: 'conditions_list',
    method: 'GET',
    path: '/api/v1/conditions',
    titleAr: 'جلب قائمة الحالات الصحية النشطة أو البحث فيها',
    requestSpecAr: '?category=...&search=...',
    responseSpecAr: 'قائمة الحالات (id, name_ar, category, summary_ar)',
    samplePath: '/api/v1/conditions?search=السكري',
  },
  {
    id: 'condition_detail',
    method: 'GET',
    path: '/api/v1/conditions/{id}',
    titleAr: 'جلب تفاصيل حالة صحية محددة وبروتوكولها',
    requestSpecAr: 'id في المسار (مثل cond_pcos)',
    responseSpecAr: 'تفاصيل الحالة + المبادئ الغذائية + المحظورات الشائعة',
    samplePath: '/api/v1/conditions/cond_pcos',
  },
  {
    id: 'medications_list',
    method: 'GET',
    path: '/api/v1/medications',
    titleAr: 'البحث في الأدوية المتاحة في النظام',
    requestSpecAr: '?search=...',
    responseSpecAr: 'قائمة الأدوية (id, name_ar, generic_name, general_guidance_ar)',
    samplePath: '/api/v1/medications',
  },
  {
    id: 'intake_evaluate',
    method: 'POST',
    path: '/api/v1/intake/evaluate',
    titleAr: 'تشغيل التشخيص التمهيدي الموجّه (Intake Smart Flow)',
    requestSpecAr:
      '{ "primary_condition_id": "...", "secondary_condition_ids": [], "medication_ids": [], "goal_ar": "..." }',
    responseSpecAr:
      'مسار إرشادي مخصص + تنبيهات التداخلات الدوائية + وصفات Brunch المقترحة + إخلاء المسؤولية',
    samplePath: '/api/v1/intake/evaluate',
    sampleBody: JSON.stringify(
      {
        primary_condition_id: 'cond_pcos',
        secondary_condition_ids: ['cond_t2dm'],
        medication_ids: ['med_levothyroxine'],
        goal_ar: 'تثبيت استجابة الأنسولين وتقليل الالتهاب بوجبات متوازنة',
      },
      null,
      2,
    ),
  },
  {
    id: 'interactions_check',
    method: 'POST',
    path: '/api/v1/interactions/check',
    titleAr: 'فحص التداخلات الغذائية–الدوائية لقائمة أدوية',
    requestSpecAr: '{ "medication_ids": ["med_warfarin", "med_levothyroxine"] }',
    responseSpecAr:
      'مصفوفة التنبيهات مصنفة حسب الخطورة (avoid, caution_timing, safe) ونصيحة التوقيت',
    samplePath: '/api/v1/interactions/check',
    sampleBody: JSON.stringify(
      {
        medication_ids: ['med_warfarin', 'med_levothyroxine'],
      },
      null,
      2,
    ),
  },
  {
    id: 'substitutes_search',
    method: 'GET',
    path: '/api/v1/substitutes',
    titleAr: 'البحث في مكتبة البدائل الفورية وفلترتها حسب الحالة',
    requestSpecAr: '?q=دقيق&condition_id=cond_celiac',
    responseSpecAr: 'قائمة البدائل مع حالة الأمان (when_safe_ar, when_caution_or_avoid_ar)',
    samplePath: '/api/v1/substitutes?q=دقيق&condition_id=cond_celiac',
  },
  {
    id: 'brunch_recipes',
    method: 'GET',
    path: '/api/v1/brunch-recipes',
    titleAr: 'جلب وصفات Brunchy المحسوبة حسب الحالة والماكروز',
    requestSpecAr: '?condition_id=cond_t2dm&max_prep_time=20',
    responseSpecAr:
      'بطاقات الوصفات مع السعرات، البروتين، الكربوهيدرات، الدهون، والألياف',
    samplePath: '/api/v1/brunch-recipes?condition_id=cond_t2dm&max_prep_time=20',
  },
  {
    id: 'tracker_create_log',
    method: 'POST',
    path: '/api/v1/tracker/logs',
    titleAr: 'تسجيل وجبة/بديل ومؤشرات الطاقة والهضم والأعراض',
    requestSpecAr:
      '{ "user_id": "...", "meal_or_substitute_note": "...", "energy_score": 4, "digestion_score": 5, "symptoms_note": "...", "lab_note": "..." }',
    responseSpecAr: 'تأكيد الحفظ (201 Created) مع السجل المضاف',
    samplePath: '/api/v1/tracker/logs',
    sampleBody: JSON.stringify(
      {
        user_id: 'user_demo_01',
        logged_for_date: '2026-12-05',
        meal_or_substitute_note: 'برنش البيض والأفوكادو + خبز الحنطة السوداء',
        energy_score: 5,
        digestion_score: 4,
        symptoms_note: 'شبع مستقر وراحة هضمية طوال الصباح',
        lab_note: 'سكر الصائم: 103 mg/dL',
      },
      null,
      2,
    ),
  },
  {
    id: 'tracker_get_logs',
    method: 'GET',
    path: '/api/v1/tracker/logs/{user_id}',
    titleAr: 'استرجاع سجل المتابعة الزمني للمستخدم',
    requestSpecAr: '?from=YYYY-MM-DD&to=YYYY-MM-DD',
    responseSpecAr: 'قائمة السجلات اليومية مع متوسطات الطاقة والهضم لرسم المنحنيات',
    samplePath: '/api/v1/tracker/logs/user_demo_01?from=2026-11-29&to=2026-12-10',
  },
];

