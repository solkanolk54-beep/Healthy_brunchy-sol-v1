import test from 'node:test';
import assert from 'node:assert/strict';
import { V1_SEED_PACK_BUNDLE } from '../data/clinicalMatrix';
import { validateAndTransformV1Bundle } from './seedImporter';

test('validateAndTransformV1Bundle accepts the official Seed Data v1 JSON bundle', () => {
  const result = validateAndTransformV1Bundle(JSON.stringify(V1_SEED_PACK_BUNDLE));
  assert.equal(result.valid, true);
  assert.equal(result.errors.length, 0);
  assert.equal(result.stats?.conditionsCount, 4);
  assert.equal(result.stats?.medicationsCount, 3);
  assert.equal(result.stats?.interactionsCount, 3);
  assert.equal(result.stats?.substitutesCount, 3);
  assert.equal(result.stats?.recipesCount, 2);
});

test('validateAndTransformV1Bundle rejects empty action_advice_ar or conflicting suitable/not_suitable IDs', () => {
  const broken = structuredClone(V1_SEED_PACK_BUNDLE);
  broken.food_drug_interactions[0].action_advice_ar = '';
  broken.substitutes[0].not_suitable_for_condition_ids = ['cond_t2dm'];

  const result = validateAndTransformV1Bundle(JSON.stringify(broken));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('action_advice_ar')));
  assert.ok(result.errors.some((e) => e.includes('تضارب منطقي')));
});
