import {
  BrunchyRecipe,
  ClinicalDataset,
  DrugNutrientInteraction,
  HealthCondition,
  InteractionSeverity,
  Medication,
  SmartSubstitute,
  V1DataBundle,
} from '../types/clinical';

export interface SeedValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  dataset?: ClinicalDataset;
  stats?: {
    conditionsCount: number;
    medicationsCount: number;
    interactionsCount: number;
    substitutesCount: number;
    recipesCount: number;
    reviewStatus: string;
  };
}

function mapSeverity(
  sev: 'safe' | 'caution_timing' | 'avoid',
): InteractionSeverity {
  if (sev === 'avoid') return 'contraindicated';
  if (sev === 'caution_timing') return 'caution_timed';
  return 'safe';
}

function inferSubstituteCategory(
  label: string,
): SmartSubstitute['category'] {
  const lower = label.toLowerCase();
  if (lower.includes('خبز') || lower.includes('دقيق') || lower.includes('شوفان')) {
    return 'flour_bread';
  }
  if (lower.includes('سكر') || lower.includes('محلي') || lower.includes('عسل')) {
    return 'sweeteners';
  }
  if (lower.includes('حليب') || lower.includes('لبن') || lower.includes('ألبان')) {
    return 'dairy_milk';
  }
  if (lower.includes('زيت') || lower.includes('سمن') || lower.includes('دهون')) {
    return 'oils_fats';
  }
  return 'herbs_spices';
}

function categoryLabel(cat: SmartSubstitute['category']): string {
  switch (cat) {
    case 'flour_bread':
      return 'الخبز والدقيق';
    case 'sweeteners':
      return 'السكر والمحليات';
    case 'dairy_milk':
      return 'الحليب والألبان';
    case 'oils_fats':
      return 'الزيوت والدهون';
    case 'herbs_spices':
      return 'الأعشاب والتوابل';
  }
}

export function validateAndTransformV1Bundle(
  rawJsonText: string,
): SeedValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch {
    return {
      valid: false,
      errors: ['تعذر قراءة ملف JSON: يرجى التأكد من سلامة الأقواس والفواصل وعلامات التنصيص.'],
      warnings: [],
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      valid: false,
      errors: ['بنية JSON غير صالحة: يجب أن يكون الجذر كائناً (Object).'],
      warnings: [],
    };
  }

  const bundle = parsed as Partial<V1DataBundle>;

  if (!bundle.metadata || !bundle.metadata.medical_disclaimer?.trim()) {
    errors.push('الحقل الإلزامي metadata.medical_disclaimer مفقود أو فارغ.');
  }

  const rawConditions = Array.isArray(bundle.conditions) ? bundle.conditions : [];
  const rawMedications = Array.isArray(bundle.medications) ? bundle.medications : [];
  const rawInteractions = Array.isArray(bundle.food_drug_interactions)
    ? bundle.food_drug_interactions
    : [];
  const rawSubstitutes = Array.isArray(bundle.substitutes) ? bundle.substitutes : [];
  const rawRecipes = Array.isArray(bundle.brunch_recipes) ? bundle.brunch_recipes : [];

  if (rawConditions.length === 0) {
    errors.push('يجب أن يحتوي القالب على حالة صحية واحدة على الأقل في conditions.');
  }

  const conditionIds = new Set<string>();
  const medicationIds = new Set<string>();

  for (const c of rawConditions) {
    if (!c.id?.trim() || !c.name_ar?.trim() || !c.summary_ar?.trim()) {
      errors.push(`حالة صحية ناقصة البيانات (id/name_ar/summary_ar): ${c.id || 'بدون معرف'}`);
    } else {
      conditionIds.add(c.id.trim());
    }
  }

  for (const m of rawMedications) {
    if (!m.id?.trim() || !m.name_ar?.trim() || !m.generic_name?.trim()) {
      errors.push(`دواء ناقص البيانات (id/name_ar/generic_name): ${m.id || 'بدون معرف'}`);
    } else {
      medicationIds.add(m.id.trim());
    }
  }

  // Rule 1: Critical fields in food_drug_interactions + FK check
  for (const fdi of rawInteractions) {
    if (!fdi.id?.trim() || !fdi.medication_id?.trim()) {
      errors.push('تداخل دوائي يفتقر إلى id أو medication_id.');
      continue;
    }
    if (!['safe', 'caution_timing', 'avoid'].includes(fdi.severity)) {
      errors.push(
        `التداخل ${fdi.id}: قيمة severity غير صالحة (المسموح: safe | caution_timing | avoid).`,
      );
    }
    if (!fdi.action_advice_ar?.trim()) {
      errors.push(`التداخل ${fdi.id}: الحقل الحرج action_advice_ar فارغ.`);
    }
    if (!medicationIds.has(fdi.medication_id)) {
      errors.push(
        `التداخل ${fdi.id}: يشير إلى دواء غير موجود في قائمة medications (${fdi.medication_id}).`,
      );
    }
  }

  // Rule 2 & 3: Explicit separation of not_suitable_for_condition_ids + ID integrity
  for (const sub of rawSubstitutes) {
    if (!sub.id?.trim() || !sub.substitute_name_ar?.trim()) {
      errors.push(`بديل يفتقر إلى id أو substitute_name_ar: ${sub.id || 'بدون معرف'}`);
    }
    if (!sub.when_safe_ar?.trim() || !sub.when_caution_or_avoid_ar?.trim()) {
      errors.push(
        `البديل ${sub.id}: يجب تعبئة كل من when_safe_ar و when_caution_or_avoid_ar لمنع الالتباس.`,
      );
    }
    const overlap = (sub.suitable_for_condition_ids || []).filter((id) =>
      (sub.not_suitable_for_condition_ids || []).includes(id),
    );
    if (overlap.length > 0) {
      errors.push(
        `البديل ${sub.id}: تضارب منطقي؛ المعرف (${overlap.join(', ')}) مكرر في كل من suitable و not_suitable.`,
      );
    }
    for (const cid of sub.suitable_for_condition_ids || []) {
      if (!conditionIds.has(cid)) {
        warnings.push(`البديل ${sub.id}: المعرف (${cid}) غير موجود ضمن conditions الحالية.`);
      }
    }
  }

  for (const rec of rawRecipes) {
    if (!rec.id?.trim() || !rec.title_ar?.trim() || !rec.macros) {
      errors.push(`وصفة Brunch ناقصة البيانات الأساسية: ${rec.id || 'بدون معرف'}`);
    }
    for (const cid of rec.suitable_condition_ids || []) {
      if (!conditionIds.has(cid)) {
        warnings.push(`الوصفة ${rec.id}: المعرف (${cid}) غير موجود ضمن conditions الحالية.`);
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, warnings };
  }

  const conditions: HealthCondition[] = rawConditions.map((c) => ({
    id: c.id,
    slug: c.slug || c.id,
    nameAr: c.name_ar,
    nameEn: c.slug,
    groupAr: c.category,
    clinicalSummaryAr: c.summary_ar,
    keyDietaryFocusAr: c.nutritional_principles_ar || [],
    commonRestrictionsAr: c.common_restrictions_ar || [],
    restrictedTags: [],
  }));

  const medications: Medication[] = rawMedications.map((m) => ({
    id: m.id,
    nameAr: m.name_ar,
    genericName: m.generic_name,
    drugClassAr: m.drug_class,
    generalGuidanceAr: m.general_guidance_ar,
    commonForConditionIds: [],
  }));

  const interactions: DrugNutrientInteraction[] = rawInteractions.map((fdi) => ({
    id: fdi.id,
    medicationId: fdi.medication_id,
    foodOrHerbAr: fdi.trigger_item_ar,
    triggerType: fdi.trigger_type,
    ingredientTag: fdi.id,
    severity: mapSeverity(fdi.severity),
    timingRuleAr: fdi.action_advice_ar,
    mechanismAr: fdi.mechanism_ar,
    clinicalGuidanceAr: fdi.action_advice_ar,
    scientificRef: fdi.evidence_note,
    approvalStatus:
      bundle.metadata?.review_status === 'approved' ? 'published' : 'pharmacist_review',
  }));

  const substitutes: SmartSubstitute[] = rawSubstitutes.map((s) => {
    const label = s.target_ingredient_label || s.target_ingredient_id_or_label || 'مكون يومي';
    const cat = inferSubstituteCategory(label);
    return {
      id: s.id,
      originalIngredientAr: label,
      substituteNameAr: s.substitute_name_ar,
      category: cat,
      categoryLabelAr: categoryLabel(cat),
      suitableConditionIds: s.suitable_for_condition_ids || [],
      notSuitableConditionIds: s.not_suitable_for_condition_ids || [],
      cautionConditionIds: s.not_suitable_for_condition_ids || [],
      safetyStatus: s.safety_status,
      whenSafeAr: s.when_safe_ar,
      whenCautionAr: s.when_caution_or_avoid_ar,
      glycemicIndexLabel: 'موثق وفق الحصة',
      usageRatioAr: 'بحسب الإرشاد المحدد في البطاقة',
    };
  });

  const recipes: BrunchyRecipe[] = rawRecipes.map((r) => ({
    id: r.id,
    titleAr: r.title_ar,
    subtitleAr: r.swaps_note_ar || 'وصفة Brunchy علاجية معايرة من الحزمة المستوردة',
    prepMinutes: r.prep_time_minutes,
    calories: r.macros.calories,
    proteinG: r.macros.protein_g,
    carbsG: r.macros.carbs_g,
    fiberG: r.macros.fiber_g,
    healthyFatG: r.macros.fat_g,
    cleanIngredientsAr: r.key_ingredients_ar || [],
    ingredientTags: [],
    suitableConditionIds: r.suitable_condition_ids || [],
    contraindicatedConditionIds: [],
    cautionConditionIds: [],
    conditionCautionNotes: {},
    stepsAr: r.preparation_steps_ar || [],
    clinicalRationaleAr: r.swaps_note_ar || 'وجبة متوازنة الماكروز مستوردة من قالب البيانات الموحد.',
    swapsNoteAr: r.swaps_note_ar,
    approvalStatus:
      bundle.metadata?.review_status === 'approved' ? 'published' : 'pharmacist_review',
  }));

  return {
    valid: true,
    errors: [],
    warnings,
    dataset: {
      conditions,
      medications,
      interactions,
      substitutes,
      recipes,
    },
    stats: {
      conditionsCount: conditions.length,
      medicationsCount: medications.length,
      interactionsCount: interactions.length,
      substitutesCount: substitutes.length,
      recipesCount: recipes.length,
      reviewStatus: bundle.metadata?.review_status || 'draft',
    },
  };
}
