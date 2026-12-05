import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRUNCHY_RECIPES,
  DRUG_NUTRIENT_INTERACTIONS,
  HEALTH_CONDITIONS,
  MEDICATIONS,
  SMART_SUBSTITUTES,
} from '../data/clinicalMatrix';
import {
  checkFoodDrugInteractions,
  evaluateRecipeSafety,
  filterSubstitutes,
  generatePersonalizedProtocol,
  validateProgressLogInput,
} from './clinicalEngine';

test('evaluateRecipeSafety excludes high-dose turmeric recipe when user takes Warfarin', () => {
  const turmericRecipe = BRUNCHY_RECIPES.find(
    (r) => r.id === 'rec_turmeric_ginger_broth',
  );
  assert.ok(turmericRecipe, 'Expected turmeric recipe to exist');

  const result = evaluateRecipeSafety(
    turmericRecipe,
    ['cond_autoimmune'],
    ['med_warfarin'],
    DRUG_NUTRIENT_INTERACTIONS,
    HEALTH_CONDITIONS,
  );
  assert.equal(result.status, 'excluded');
  assert.ok(result.reasons.length > 0);
});

test('evaluateRecipeSafety flags timing note for oat chia parfait when user takes Levothyroxine', () => {
  const oatRecipe = BRUNCHY_RECIPES.find((r) => r.id === 'rec_golden_oat_chia');
  assert.ok(oatRecipe, 'Expected oat chia parfait recipe to exist');

  const result = evaluateRecipeSafety(
    oatRecipe,
    ['cond_pcos'],
    ['med_levothyroxine'],
    DRUG_NUTRIENT_INTERACTIONS,
    HEALTH_CONDITIONS,
  );
  assert.equal(result.status, 'caution');
  assert.ok(result.timingNotes.length > 0);
});

test('checkFoodDrugInteractions ranks contraindicated before caution_timed and safe', () => {
  const results = checkFoodDrugInteractions(
    DRUG_NUTRIENT_INTERACTIONS,
    ['med_warfarin', 'med_metformin'],
    'all',
    '',
  );
  assert.ok(results.length >= 3);
  assert.equal(results[0].severity, 'contraindicated');
  assert.equal(results[results.length - 1].severity, 'safe');
});

test('filterSubstitutes flags renal caution on almond flour when cond_t2dm and cond_ckd_htn are both selected', () => {
  const results = filterSubstitutes(
    SMART_SUBSTITUTES,
    ['cond_t2dm', 'cond_ckd_htn'],
    'flour_bread',
    'اللوز',
    HEALTH_CONDITIONS,
  );
  assert.equal(results.length, 1);
  assert.equal(results[0].hasComorbidCaution, true);
  assert.ok(
    results[0].cautionMatchedConditionNames.some((n) => n.includes('الكلى')),
  );
});

test('generatePersonalizedProtocol filters safe vs excluded recipes accurately', () => {
  const protocol = generatePersonalizedProtocol(
    {
      primaryConditionId: 'cond_cardio_lipids',
      comorbidityIds: ['cond_t2dm'],
      medicationIds: ['med_warfarin', 'med_atorvastatin'],
      goalAr: 'استقرار الطاقة',
      acceptedMedicalDisclaimer: true,
      generatedAt: '2026-12-04',
    },
    HEALTH_CONDITIONS,
    MEDICATIONS,
    DRUG_NUTRIENT_INTERACTIONS,
    BRUNCHY_RECIPES,
    SMART_SUBSTITUTES,
  );
  assert.ok(protocol.safeRecipes.length >= 2);
  assert.ok(
    protocol.excludedRecipes.some(
      (item) => item.recipe.id === 'rec_turmeric_ginger_broth',
    ),
  );
});

test('validateProgressLogInput enforces 1-5 energy/digestion bounds and rejects out-of-range glucose', () => {
  const invalid = validateProgressLogInput({
    date: '2026-12-04',
    mealOrSubstituteAr: 'أ',
    energyScore: 6,
    digestionScore: 0,
    fastingGlucose: '950',
    symptomNoteAr: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.mealOrSubstituteAr);
  assert.ok(invalid.errors.energyScore);
  assert.ok(invalid.errors.digestionScore);
  assert.ok(invalid.errors.fastingGlucose);

  const valid = validateProgressLogInput({
    date: '2026-12-04',
    mealOrSubstituteAr: 'برنش البيض والأفوكادو',
    energyScore: 5,
    digestionScore: 4,
    fastingGlucose: '104',
    symptomNoteAr: 'طاقة ممتازة',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.entry?.fastingGlucose, 104);
});
