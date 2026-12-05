import {
  BrunchyRecipe,
  DrugNutrientInteraction,
  HealthCondition,
  IntakeProfile,
  InteractionSeverity,
  Medication,
  ProgressLogEntry,
  SmartSubstitute,
  SubstituteCategory,
} from '../types/clinical';

export interface RecipeSafetyEvaluation {
  status: 'safe' | 'caution' | 'excluded';
  reasons: string[];
  timingNotes: string[];
}

export function evaluateRecipeSafety(
  recipe: BrunchyRecipe,
  selectedConditionIds: string[],
  selectedMedicationIds: string[],
  interactions: DrugNutrientInteraction[],
  conditions: HealthCondition[],
): RecipeSafetyEvaluation {
  const reasons: string[] = [];
  const timingNotes: string[] = [];
  let hasContraindicated = false;
  let hasCaution = false;

  const conditionMap = new Map(conditions.map((c) => [c.id, c]));

  for (const condId of selectedConditionIds) {
    if (recipe.contraindicatedConditionIds.includes(condId)) {
      hasContraindicated = true;
      const condName = conditionMap.get(condId)?.nameAr ?? condId;
      reasons.push(`غير مناسب لـ ${condName}`);
    } else if (recipe.cautionConditionIds.includes(condId)) {
      hasCaution = true;
      const condName = conditionMap.get(condId)?.nameAr ?? condId;
      const note =
        recipe.conditionCautionNotes[condId] ??
        `يتطلب تعديلاً غذائياً لـ ${condName}`;
      reasons.push(note);
    }

    const cond = conditionMap.get(condId);
    if (cond) {
      for (const restrictedTag of cond.restrictedTags) {
        if (recipe.ingredientTags.includes(restrictedTag)) {
          if (restrictedTag === 'whole_legumes_unsoaked' && condId === 'cond_ibs_ibd') {
            hasCaution = true;
          }
        }
      }
    }
  }

  for (const medId of selectedMedicationIds) {
    const matchingInteractions = interactions.filter(
      (i) =>
        i.medicationId === medId &&
        recipe.ingredientTags.includes(i.ingredientTag),
    );
    for (const inter of matchingInteractions) {
      if (inter.severity === 'contraindicated') {
        hasContraindicated = true;
        reasons.push(`تعارض دوائي (${inter.foodOrHerbAr}): ${inter.timingRuleAr}`);
      } else if (inter.severity === 'caution_timed') {
        hasCaution = true;
        timingNotes.push(`${inter.foodOrHerbAr}: ${inter.timingRuleAr}`);
      }
    }
  }

  if (hasContraindicated) {
    return { status: 'excluded', reasons, timingNotes };
  }
  if (hasCaution) {
    return { status: 'caution', reasons, timingNotes };
  }
  return { status: 'safe', reasons, timingNotes };
}

const SEVERITY_RANK: Record<InteractionSeverity, number> = {
  contraindicated: 0,
  caution_timed: 1,
  safe: 2,
};

export function checkFoodDrugInteractions(
  interactions: DrugNutrientInteraction[],
  medicationIds: string[],
  severityFilter: InteractionSeverity | 'all' = 'all',
  query = '',
): DrugNutrientInteraction[] {
  const normalizedQuery = query.trim().toLowerCase();

  return interactions
    .filter((item) => {
      if (medicationIds.length > 0 && !medicationIds.includes(item.medicationId)) {
        return false;
      }
      if (severityFilter !== 'all' && item.severity !== severityFilter) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = `${item.foodOrHerbAr} ${item.mechanismAr} ${item.timingRuleAr} ${item.clinicalGuidanceAr}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    })
    .sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
}

export interface FilteredSubstituteResult {
  substitute: SmartSubstitute;
  hasComorbidCaution: boolean;
  hasNotSuitableConflict: boolean;
  cautionMatchedConditionNames: string[];
  notSuitableConditionNames: string[];
}

export function filterSubstitutes(
  substitutes: SmartSubstitute[],
  selectedConditionIds: string[],
  category: SubstituteCategory,
  query: string,
  conditions: HealthCondition[],
): FilteredSubstituteResult[] {
  const normalizedQuery = query.trim().toLowerCase();
  const conditionMap = new Map(conditions.map((c) => [c.id, c.nameAr]));

  return substitutes
    .filter((sub) => {
      if (category !== 'all' && sub.category !== category) {
        return false;
      }
      if (selectedConditionIds.length > 0) {
        const matchesAny = selectedConditionIds.some(
          (id) =>
            sub.suitableConditionIds.includes(id) ||
            sub.cautionConditionIds.includes(id) ||
            sub.notSuitableConditionIds.includes(id),
        );
        if (!matchesAny) return false;
      }
      if (normalizedQuery) {
        const haystack = `${sub.originalIngredientAr} ${sub.substituteNameAr} ${sub.whenSafeAr} ${sub.whenCautionAr}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    })
    .map((sub) => {
      const cautionMatchedIds = selectedConditionIds.filter((id) =>
        sub.cautionConditionIds.includes(id),
      );
      const notSuitableMatchedIds = selectedConditionIds.filter((id) =>
        sub.notSuitableConditionIds.includes(id),
      );
      return {
        substitute: sub,
        hasComorbidCaution: cautionMatchedIds.length > 0,
        hasNotSuitableConflict: notSuitableMatchedIds.length > 0,
        cautionMatchedConditionNames: cautionMatchedIds.map(
          (id) => conditionMap.get(id) ?? id,
        ),
        notSuitableConditionNames: notSuitableMatchedIds.map(
          (id) => conditionMap.get(id) ?? id,
        ),
      };
    });
}

export interface PersonalizedProtocol {
  activeConditionIds: string[];
  activeConditionNamesAr: string[];
  activeMedicationNamesAr: string[];
  keyDietaryFocusAr: string[];
  interactions: DrugNutrientInteraction[];
  safeRecipes: BrunchyRecipe[];
  cautionRecipes: { recipe: BrunchyRecipe; evaluation: RecipeSafetyEvaluation }[];
  excludedRecipes: { recipe: BrunchyRecipe; evaluation: RecipeSafetyEvaluation }[];
  recommendedSubstitutes: FilteredSubstituteResult[];
}

export function generatePersonalizedProtocol(
  profile: IntakeProfile,
  conditions: HealthCondition[],
  medications: Medication[],
  allInteractions: DrugNutrientInteraction[],
  allRecipes: BrunchyRecipe[],
  allSubstitutes: SmartSubstitute[],
): PersonalizedProtocol {
  const activeConditionIds = Array.from(
    new Set([profile.primaryConditionId, ...profile.comorbidityIds].filter(Boolean)),
  );
  const conditionMap = new Map(conditions.map((c) => [c.id, c]));
  const medicationMap = new Map(medications.map((m) => [m.id, m]));

  const activeConditionNamesAr = activeConditionIds.map(
    (id) => conditionMap.get(id)?.nameAr ?? id,
  );
  const activeMedicationNamesAr = profile.medicationIds.map(
    (id) => medicationMap.get(id)?.nameAr ?? id,
  );

  const focusSet = new Set<string>();
  for (const cid of activeConditionIds) {
    const cond = conditionMap.get(cid);
    cond?.keyDietaryFocusAr.forEach((f) => focusSet.add(f));
  }

  const interactions = checkFoodDrugInteractions(
    allInteractions,
    profile.medicationIds,
    'all',
    '',
  );

  const safeRecipes: BrunchyRecipe[] = [];
  const cautionRecipes: { recipe: BrunchyRecipe; evaluation: RecipeSafetyEvaluation }[] = [];
  const excludedRecipes: { recipe: BrunchyRecipe; evaluation: RecipeSafetyEvaluation }[] = [];

  for (const recipe of allRecipes) {
    const evaluation = evaluateRecipeSafety(
      recipe,
      activeConditionIds,
      profile.medicationIds,
      allInteractions,
      conditions,
    );
    if (evaluation.status === 'safe') {
      safeRecipes.push(recipe);
    } else if (evaluation.status === 'caution') {
      cautionRecipes.push({ recipe, evaluation });
    } else {
      excludedRecipes.push({ recipe, evaluation });
    }
  }

  const recommendedSubstitutes = filterSubstitutes(
    allSubstitutes,
    activeConditionIds,
    'all',
    '',
    conditions,
  );

  return {
    activeConditionIds,
    activeConditionNamesAr,
    activeMedicationNamesAr,
    keyDietaryFocusAr: Array.from(focusSet),
    interactions,
    safeRecipes,
    cautionRecipes,
    excludedRecipes,
    recommendedSubstitutes,
  };
}

export interface ProgressLogDraft {
  date: string;
  mealOrSubstituteAr: string;
  energyScore: number;
  digestionScore: number;
  fastingGlucose?: string;
  symptomNoteAr: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ProgressLogDraft, string>>;
  entry?: ProgressLogEntry;
}

export function validateProgressLogInput(draft: ProgressLogDraft): ValidationResult {
  const errors: Partial<Record<keyof ProgressLogDraft, string>> = {};

  if (!draft.date.trim()) {
    errors.date = 'يرجى تحديد التاريخ.';
  }
  if (draft.mealOrSubstituteAr.trim().length < 3) {
    errors.mealOrSubstituteAr = 'يرجى كتابة اسم الوجبة أو البديل (3 أحرف على الأقل).';
  }
  if (
    !Number.isFinite(draft.energyScore) ||
    draft.energyScore < 1 ||
    draft.energyScore > 5
  ) {
    errors.energyScore = 'تقييم الطاقة يجب أن يكون بين 1 و 5.';
  }
  if (
    !Number.isFinite(draft.digestionScore) ||
    draft.digestionScore < 1 ||
    draft.digestionScore > 5
  ) {
    errors.digestionScore = 'تقييم الهضم يجب أن يكون بين 1 و 5.';
  }

  let parsedGlucose: number | undefined;
  if (draft.fastingGlucose && draft.fastingGlucose.trim() !== '') {
    const num = Number(draft.fastingGlucose.trim());
    if (!Number.isFinite(num) || num < 40 || num > 500) {
      errors.fastingGlucose = 'قراءة سكر الصائم يجب أن تكون بين 40 و 500 mg/dL.';
    } else {
      parsedGlucose = Math.round(num);
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    entry: {
      id: `log-${Date.now()}`,
      date: draft.date.trim(),
      mealOrSubstituteAr: draft.mealOrSubstituteAr.trim(),
      energyScore: Math.round(draft.energyScore),
      digestionScore: Math.round(draft.digestionScore),
      fastingGlucose: parsedGlucose,
      symptomNoteAr: draft.symptomNoteAr.trim() || 'لا توجد أعراض مسجلة.',
    },
  };
}
