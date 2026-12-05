export type WorkspaceTab =
  | 'overview'
  | 'intake'
  | 'interactions'
  | 'substitutes'
  | 'recipes'
  | 'tracker'
  | 'blueprint';

export type InteractionSeverity = 'safe' | 'caution_timed' | 'contraindicated';

export type ApprovalStatus = 'draft' | 'pharmacist_review' | 'published';

export type SubstituteCategory =
  | 'all'
  | 'flour_bread'
  | 'sweeteners'
  | 'dairy_milk'
  | 'oils_fats'
  | 'herbs_spices';

export type SubstituteSafetyStatus = 'safe' | 'safe_with_conditions' | 'caution';

export interface HealthCondition {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  groupAr: string;
  clinicalSummaryAr: string;
  keyDietaryFocusAr: string[];
  commonRestrictionsAr: string[];
  restrictedTags: string[];
}

export interface Medication {
  id: string;
  nameAr: string;
  genericName: string;
  drugClassAr: string;
  generalGuidanceAr: string;
  commonForConditionIds: string[];
}

export interface DrugNutrientInteraction {
  id: string;
  medicationId: string;
  foodOrHerbAr: string;
  triggerType: 'food' | 'herb' | 'supplement';
  ingredientTag: string;
  severity: InteractionSeverity;
  timingRuleAr: string;
  mechanismAr: string;
  clinicalGuidanceAr: string;
  scientificRef: string;
  approvalStatus: ApprovalStatus;
}

export interface SmartSubstitute {
  id: string;
  originalIngredientAr: string;
  substituteNameAr: string;
  category: Exclude<SubstituteCategory, 'all'>;
  categoryLabelAr: string;
  suitableConditionIds: string[];
  notSuitableConditionIds: string[];
  cautionConditionIds: string[];
  safetyStatus: SubstituteSafetyStatus;
  whenSafeAr: string;
  whenCautionAr: string;
  glycemicIndexLabel: string;
  usageRatioAr: string;
}

export interface BrunchyRecipe {
  id: string;
  titleAr: string;
  subtitleAr: string;
  prepMinutes: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  healthyFatG: number;
  imageUrl?: string;
  cleanIngredientsAr: string[];
  ingredientTags: string[];
  suitableConditionIds: string[];
  contraindicatedConditionIds: string[];
  cautionConditionIds: string[];
  conditionCautionNotes: Record<string, string>;
  stepsAr: string[];
  clinicalRationaleAr: string;
  swapsNoteAr?: string;
  approvalStatus: ApprovalStatus;
}

export interface IntakeProfile {
  primaryConditionId: string;
  comorbidityIds: string[];
  medicationIds: string[];
  goalAr: string;
  acceptedMedicalDisclaimer: boolean;
  generatedAt: string;
}

export interface ProgressLogEntry {
  id: string;
  date: string;
  mealOrSubstituteAr: string;
  energyScore: number; // 1..5 matching symptom_logs SQL constraint
  digestionScore: number; // 1..5 matching symptom_logs SQL constraint
  fastingGlucose?: number;
  symptomNoteAr: string;
}

export interface SchemaEntityField {
  name: string;
  type: string;
  constraint?: string;
  descriptionAr: string;
}

export interface SchemaEntity {
  id: string;
  tableName: string;
  titleAr: string;
  layer: 'core_clinical' | 'nutrition_engine' | 'user_tracking' | 'governance';
  descriptionAr: string;
  fields: SchemaEntityField[];
  relationsAr: string[];
}

export interface UserFlowSpec {
  id: string;
  titleAr: string;
  objectiveAr: string;
  steps: {
    stepNumber: number;
    screenNameAr: string;
    userActionAr: string;
    systemLogicAr: string;
    safetyGateAr?: string;
  }[];
}

export interface RoadmapFeature {
  featureAr: string;
  moduleAr: string;
  tier: 'v1_must' | 'v1_1' | 'v2';
  ownerTeamAr: string;
  clinicalAuditRequired: boolean;
}

export interface SprintWeekPlan {
  weekRange: string;
  phaseTitleAr: string;
  productDesignTasksAr: string[];
  clinicalContentTasksAr: string[];
  engineeringTasksAr: string[];
}

// Unified v1 JSON Data Template Types
export interface V1SeedMetadata {
  version: string;
  seed_batch?: string;
  project: string;
  language: string;
  review_status: 'draft' | 'clinical_reviewed' | 'approved' | string;
  medical_disclaimer: string;
}

export interface V1ConditionInput {
  id: string;
  slug: string;
  name_ar: string;
  category: string;
  summary_ar: string;
  nutritional_principles_ar: string[];
  common_restrictions_ar: string[];
}

export interface V1MedicationInput {
  id: string;
  generic_name: string;
  name_ar: string;
  drug_class: string;
  general_guidance_ar: string;
}

export interface V1InteractionInput {
  id: string;
  medication_id: string;
  trigger_item_ar: string;
  trigger_type: 'food' | 'herb' | 'supplement';
  severity: 'safe' | 'caution_timing' | 'avoid';
  mechanism_ar: string;
  action_advice_ar: string;
  evidence_note: string;
}

export interface V1SubstituteInput {
  id: string;
  target_ingredient_label?: string;
  target_ingredient_id_or_label?: string;
  substitute_name_ar: string;
  suitable_for_condition_ids: string[];
  not_suitable_for_condition_ids: string[];
  safety_status: 'safe' | 'safe_with_conditions' | 'caution';
  when_safe_ar: string;
  when_caution_or_avoid_ar: string;
}

export interface V1RecipeInput {
  id: string;
  title_ar: string;
  meal_type: string;
  suitable_condition_ids: string[];
  prep_time_minutes: number;
  macros: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    fiber_g: number;
  };
  key_ingredients_ar: string[];
  preparation_steps_ar: string[];
  swaps_note_ar?: string;
}

export interface V1DataBundle {
  metadata: V1SeedMetadata;
  conditions: V1ConditionInput[];
  medications: V1MedicationInput[];
  food_drug_interactions: V1InteractionInput[];
  ingredients?: Array<{
    id: string;
    name_ar: string;
    group: string;
    is_gluten_free_certified?: boolean;
    notes_ar: string;
  }>;
  substitutes: V1SubstituteInput[];
  brunch_recipes: V1RecipeInput[];
}

export interface ClinicalDataset {
  conditions: HealthCondition[];
  medications: Medication[];
  interactions: DrugNutrientInteraction[];
  substitutes: SmartSubstitute[];
  recipes: BrunchyRecipe[];
}
