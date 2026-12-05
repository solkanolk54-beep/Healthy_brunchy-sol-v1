import express, { Request, Response, Router } from 'express';
import {
  DEFAULT_CLINICAL_DATASET,
  INITIAL_PROGRESS_LOGS,
} from '../data/clinicalMatrix';
import { ClinicalDataset, InteractionSeverity } from '../types/clinical';
import {
  checkFoodDrugInteractions,
  evaluateRecipeSafety,
  filterSubstitutes,
  generatePersonalizedProtocol,
} from '../utils/clinicalEngine';

export interface ServerTrackerLog {
  id: string;
  user_id: string;
  logged_for_date: string;
  meal_or_substitute_note: string;
  energy_score: number;
  digestion_score: number;
  symptoms_note: string;
  lab_note: string | null;
  created_at: string;
}

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{2,64}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MAX_ARRAY_ITEMS = 30;
const MAX_LOGS_PER_USER = 200;
const MAX_TRACKED_USERS = 200;

function toApiSeverity(
  sev: InteractionSeverity,
): 'avoid' | 'caution_timing' | 'safe' {
  if (sev === 'contraindicated') return 'avoid';
  if (sev === 'caution_timed') return 'caution_timing';
  return 'safe';
}

function sanitizeStringArray(val: unknown): string[] | null {
  if (val === undefined) return [];
  if (!Array.isArray(val) || val.length > MAX_ARRAY_ITEMS) return null;
  const result: string[] = [];
  for (const item of val) {
    if (typeof item !== 'string' || !SAFE_ID_REGEX.test(item.trim())) {
      return null;
    }
    result.push(item.trim());
  }
  return result;
}

function sendJsonError(
  res: Response,
  statusCode: number,
  messageAr: string,
  details?: string[],
) {
  return res.status(statusCode).json({
    status: 'error',
    error: messageAr,
    ...(details ? { details } : {}),
  });
}

export function createApiV1Router(
  dataset: ClinicalDataset = DEFAULT_CLINICAL_DATASET,
): Router {
  const router = express.Router();

  // Per-router-instance tracker log store seeded with initial demo records
  const logsByUser = new Map<string, ServerTrackerLog[]>();
  logsByUser.set(
    'user_demo_01',
    INITIAL_PROGRESS_LOGS.map((entry) => ({
      id: entry.id,
      user_id: 'user_demo_01',
      logged_for_date: entry.date,
      meal_or_substitute_note: entry.mealOrSubstituteAr,
      energy_score: entry.energyScore,
      digestion_score: entry.digestionScore,
      symptoms_note: entry.symptomNoteAr,
      lab_note: entry.fastingGlucose ? `سكر الصائم: ${entry.fastingGlucose} mg/dL` : null,
      created_at: `${entry.date}T09:00:00.000Z`,
    })),
  );

  // Enforce UTF-8 JSON content-type on all /api/v1 responses
  router.use((_req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
  });

  // 1. GET /api/v1/conditions?category=...&search=...
  router.get('/conditions', (req: Request, res: Response) => {
    const category =
      typeof req.query.category === 'string'
        ? req.query.category.trim().toLowerCase()
        : '';
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim().toLowerCase()
        : '';

    const filtered = dataset.conditions
      .filter((c) => {
        if (category) {
          const catMatch =
            c.groupAr.toLowerCase().includes(category) ||
            c.slug.toLowerCase().includes(category) ||
            c.id.toLowerCase().includes(category);
          if (!catMatch) return false;
        }
        if (search) {
          const haystack = `${c.id} ${c.slug} ${c.nameAr} ${c.nameEn} ${c.groupAr} ${c.clinicalSummaryAr}`.toLowerCase();
          if (!haystack.includes(search)) return false;
        }
        return true;
      })
      .map((c) => ({
        id: c.id,
        slug: c.slug,
        name_ar: c.nameAr,
        category: c.groupAr,
        summary_ar: c.clinicalSummaryAr,
      }));

    return res.json({
      status: 'success',
      count: filtered.length,
      conditions: filtered,
    });
  });

  // 2. GET /api/v1/conditions/:id
  router.get('/conditions/:id', (req: Request, res: Response) => {
    const rawId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!SAFE_ID_REGEX.test(rawId)) {
      return sendJsonError(res, 400, 'معرّف الحالة الصحية غير صالح.');
    }

    const cond = dataset.conditions.find(
      (c) => c.id === rawId || c.slug === rawId,
    );
    if (!cond) {
      return sendJsonError(res, 404, `الحالة الصحية (${rawId}) غير موجودة.`);
    }

    return res.json({
      status: 'success',
      condition: {
        id: cond.id,
        slug: cond.slug,
        name_ar: cond.nameAr,
        category: cond.groupAr,
        summary_ar: cond.clinicalSummaryAr,
        nutritional_principles_ar: cond.keyDietaryFocusAr,
        common_restrictions_ar: cond.commonRestrictionsAr,
      },
    });
  });

  // 3. GET /api/v1/medications?search=...
  router.get('/medications', (req: Request, res: Response) => {
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim().toLowerCase()
        : '';

    const medications = dataset.medications
      .filter((m) => {
        if (!search) return true;
        const haystack = `${m.id} ${m.nameAr} ${m.genericName} ${m.drugClassAr} ${m.generalGuidanceAr}`.toLowerCase();
        return haystack.includes(search);
      })
      .map((m) => ({
        id: m.id,
        name_ar: m.nameAr,
        generic_name: m.genericName,
        drug_class: m.drugClassAr,
        general_guidance_ar: m.generalGuidanceAr,
      }));

    return res.json({
      status: 'success',
      count: medications.length,
      medications,
    });
  });

  // 4. POST /api/v1/intake/evaluate
  router.post('/intake/evaluate', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return sendJsonError(res, 400, 'يجب إرسال جسم الطلب بصيغة JSON صالحة.');
    }

    const primaryConditionId =
      typeof body.primary_condition_id === 'string'
        ? body.primary_condition_id.trim()
        : '';
    if (!SAFE_ID_REGEX.test(primaryConditionId)) {
      return sendJsonError(
        res,
        400,
        'الحقل primary_condition_id مطلوب وبصيغة معرف صالحة.',
      );
    }

    const primaryCond = dataset.conditions.find((c) => c.id === primaryConditionId);
    if (!primaryCond) {
      return sendJsonError(
        res,
        404,
        `الحالة الأساسية (${primaryConditionId}) غير موجودة في قاعدة البيانات.`,
      );
    }

    const secondaryIds = sanitizeStringArray(body.secondary_condition_ids);
    if (secondaryIds === null) {
      return sendJsonError(
        res,
        400,
        'الحقل secondary_condition_ids يجب أن يكون مصفوفة معرفات صالحة.',
      );
    }

    const medicationIds = sanitizeStringArray(body.medication_ids);
    if (medicationIds === null) {
      return sendJsonError(
        res,
        400,
        'الحقل medication_ids يجب أن يكون مصفوفة معرفات صالحة.',
      );
    }

    const goalAr =
      typeof body.goal_ar === 'string' && body.goal_ar.trim().length > 0
        ? body.goal_ar.trim().slice(0, 200)
        : 'استقرار الطاقة ودعم الحالة الصحية بوجبات Brunchy متوازنة';

    const protocol = generatePersonalizedProtocol(
      {
        primaryConditionId,
        comorbidityIds: secondaryIds,
        medicationIds,
        goalAr,
        acceptedMedicalDisclaimer: true,
        generatedAt: new Date().toISOString(),
      },
      dataset.conditions,
      dataset.medications,
      dataset.interactions,
      dataset.recipes,
      dataset.substitutes,
    );

    const medMap = new Map(dataset.medications.map((m) => [m.id, m.nameAr]));

    return res.json({
      status: 'success',
      disclaimer:
        'هذا التوجيه إرشادي وتنظيمي داعم؛ لا يغني عن استشارة الطبيب المعالج أو تعديل الجرعات الدوائية.',
      protocol_summary: {
        primary_condition: primaryCond.nameAr,
        secondary_conditions: secondaryIds
          .map((id) => dataset.conditions.find((c) => c.id === id)?.nameAr)
          .filter((name): name is string => Boolean(name)),
        goal_ar: goalAr,
        key_focus_ar:
          primaryCond.keyDietaryFocusAr[0] || primaryCond.clinicalSummaryAr,
        nutritional_principles_ar: protocol.keyDietaryFocusAr,
      },
      drug_alerts: protocol.interactions.map((inter) => ({
        id: inter.id,
        medication: medMap.get(inter.medicationId) ?? inter.medicationId,
        trigger_item_ar: inter.foodOrHerbAr,
        severity: toApiSeverity(inter.severity),
        advice: inter.clinicalGuidanceAr,
      })),
      recommended_brunch_ids: [
        ...protocol.safeRecipes.map((r) => r.id),
        ...protocol.cautionRecipes.map((c) => c.recipe.id),
      ],
      suggested_substitutes_ids: protocol.recommendedSubstitutes
        .filter((s) => !s.hasNotSuitableConflict)
        .map((s) => s.substitute.id),
    });
  });

  // 5. POST /api/v1/interactions/check
  router.post('/interactions/check', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return sendJsonError(res, 400, 'يجب إرسال جسم الطلب بصيغة JSON صالحة.');
    }

    const medicationIds = sanitizeStringArray(body.medication_ids);
    if (medicationIds === null) {
      return sendJsonError(
        res,
        400,
        'الحقل medication_ids يجب أن يكون مصفوفة معرفات دوائية صالحة.',
      );
    }

    const alerts = checkFoodDrugInteractions(
      dataset.interactions,
      medicationIds,
      'all',
      '',
    );
    const medMap = new Map(dataset.medications.map((m) => [m.id, m.nameAr]));

    return res.json({
      status: 'success',
      count: alerts.length,
      alerts: alerts.map((a) => ({
        id: a.id,
        medication_id: a.medicationId,
        medication_name_ar: medMap.get(a.medicationId) ?? a.medicationId,
        trigger_item_ar: a.foodOrHerbAr,
        trigger_type: a.triggerType,
        severity: toApiSeverity(a.severity),
        timing_rule_ar: a.timingRuleAr,
        mechanism_ar: a.mechanismAr,
        action_advice_ar: a.clinicalGuidanceAr,
        evidence_note: a.scientificRef,
      })),
    });
  });

  // 6. GET /api/v1/substitutes?q=...&condition_id=...
  router.get('/substitutes', (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const conditionId =
      typeof req.query.condition_id === 'string'
        ? req.query.condition_id.trim()
        : '';

    if (conditionId && !SAFE_ID_REGEX.test(conditionId)) {
      return sendJsonError(res, 400, 'معرّف condition_id غير صالح.');
    }

    const results = filterSubstitutes(
      dataset.substitutes,
      conditionId ? [conditionId] : [],
      'all',
      q,
      dataset.conditions,
    );

    return res.json({
      status: 'success',
      count: results.length,
      substitutes: results.map((item) => ({
        id: item.substitute.id,
        target_ingredient_label: item.substitute.originalIngredientAr,
        substitute_name_ar: item.substitute.substituteNameAr,
        safety_status: item.substitute.safetyStatus,
        when_safe_ar: item.substitute.whenSafeAr,
        when_caution_or_avoid_ar: item.substitute.whenCautionAr,
        suitable_for_condition_ids: item.substitute.suitableConditionIds,
        not_suitable_for_condition_ids: item.substitute.notSuitableConditionIds,
        has_not_suitable_conflict: item.hasNotSuitableConflict,
        has_comorbid_caution: item.hasComorbidCaution,
      })),
    });
  });

  // 7. GET /api/v1/brunch-recipes?condition_id=...&max_prep_time=...
  router.get('/brunch-recipes', (req: Request, res: Response) => {
    const conditionId =
      typeof req.query.condition_id === 'string'
        ? req.query.condition_id.trim()
        : '';
    if (conditionId && !SAFE_ID_REGEX.test(conditionId)) {
      return sendJsonError(res, 400, 'معرّف condition_id غير صالح.');
    }

    let maxPrepTime: number | null = null;
    if (
      typeof req.query.max_prep_time === 'string' &&
      req.query.max_prep_time.trim() !== ''
    ) {
      const parsed = Number(req.query.max_prep_time.trim());
      if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 240) {
        return sendJsonError(
          res,
          400,
          'معامل max_prep_time يجب أن يكون رقماً موجباً بالدقائق (1–240).',
        );
      }
      maxPrepTime = parsed;
    }

    const selectedCondIds = conditionId ? [conditionId] : [];
    const recipes = dataset.recipes
      .map((recipe) => ({
        recipe,
        evaluation: evaluateRecipeSafety(
          recipe,
          selectedCondIds,
          [],
          dataset.interactions,
          dataset.conditions,
        ),
      }))
      .filter(({ recipe, evaluation }) => {
        if (conditionId && evaluation.status === 'excluded') return false;
        if (maxPrepTime !== null && recipe.prepMinutes > maxPrepTime) return false;
        return true;
      })
      .map(({ recipe, evaluation }) => ({
        id: recipe.id,
        title_ar: recipe.titleAr,
        subtitle_ar: recipe.subtitleAr,
        prep_time_minutes: recipe.prepMinutes,
        macros: {
          calories: recipe.calories,
          protein_g: recipe.proteinG,
          carbs_g: recipe.carbsG,
          fat_g: recipe.healthyFatG,
          fiber_g: recipe.fiberG,
        },
        key_ingredients_ar: recipe.cleanIngredientsAr,
        preparation_steps_ar: recipe.stepsAr,
        swaps_note_ar: recipe.swapsNoteAr ?? null,
        safety_status: evaluation.status,
      }));

    return res.json({
      status: 'success',
      count: recipes.length,
      recipes,
    });
  });

  // 8. POST /api/v1/tracker/logs
  router.post('/tracker/logs', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      return sendJsonError(res, 400, 'يجب إرسال جسم الطلب بصيغة JSON صالحة.');
    }

    const userId =
      typeof body.user_id === 'string' ? body.user_id.trim() : '';
    if (!SAFE_ID_REGEX.test(userId)) {
      return sendJsonError(
        res,
        400,
        'الحقل user_id مطلوب وبصيغة صالحة (أحرف/أرقام/_/-).',
      );
    }

    const mealNote =
      typeof body.meal_or_substitute_note === 'string'
        ? body.meal_or_substitute_note.trim()
        : '';
    if (mealNote.length < 3 || mealNote.length > 300) {
      return sendJsonError(
        res,
        400,
        'الحقل meal_or_substitute_note مطلوب (من 3 إلى 300 حرف).',
      );
    }

    const energyScore = Number(body.energy_score);
    const digestionScore = Number(body.digestion_score);
    if (
      !Number.isInteger(energyScore) ||
      energyScore < 1 ||
      energyScore > 5
    ) {
      return sendJsonError(
        res,
        400,
        'الحقل energy_score يجب أن يكون عدداً صحيحاً بين 1 و 5.',
      );
    }
    if (
      !Number.isInteger(digestionScore) ||
      digestionScore < 1 ||
      digestionScore > 5
    ) {
      return sendJsonError(
        res,
        400,
        'الحقل digestion_score يجب أن يكون عدداً صحيحاً بين 1 و 5.',
      );
    }

    const loggedForDate =
      typeof body.logged_for_date === 'string' &&
      body.logged_for_date.trim() !== ''
        ? body.logged_for_date.trim()
        : new Date().toISOString().slice(0, 10);
    if (!ISO_DATE_REGEX.test(loggedForDate)) {
      return sendJsonError(
        res,
        400,
        'الحقل logged_for_date يجب أن يكون بصيغة YYYY-MM-DD.',
      );
    }

    const symptomsNote =
      typeof body.symptoms_note === 'string'
        ? body.symptoms_note.trim().slice(0, 500)
        : '';
    const labNote =
      typeof body.lab_note === 'string' && body.lab_note.trim() !== ''
        ? body.lab_note.trim().slice(0, 120)
        : null;

    if (!logsByUser.has(userId) && logsByUser.size >= MAX_TRACKED_USERS) {
      return sendJsonError(
        res,
        429,
        'تم بلوغ الحد الأقصى لحسابات المتابعة المؤقتة في بيئة الاختبار.',
      );
    }

    const newLog: ServerTrackerLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      user_id: userId,
      logged_for_date: loggedForDate,
      meal_or_substitute_note: mealNote,
      energy_score: energyScore,
      digestion_score: digestionScore,
      symptoms_note: symptomsNote || 'لا توجد أعراض مسجلة.',
      lab_note: labNote,
      created_at: new Date().toISOString(),
    };

    const existing = logsByUser.get(userId) ?? [];
    const updated = [newLog, ...existing].slice(0, MAX_LOGS_PER_USER);
    logsByUser.set(userId, updated);

    return res.status(201).json({
      status: 'success',
      log: newLog,
    });
  });

  // 9. GET /api/v1/tracker/logs/:user_id?from=YYYY-MM-DD&to=YYYY-MM-DD
  router.get('/tracker/logs/:user_id', (req: Request, res: Response) => {
    const userId =
      typeof req.params.user_id === 'string' ? req.params.user_id.trim() : '';
    if (!SAFE_ID_REGEX.test(userId)) {
      return sendJsonError(res, 400, 'معرّف user_id غير صالح.');
    }

    const fromDate =
      typeof req.query.from === 'string' ? req.query.from.trim() : '';
    const toDate = typeof req.query.to === 'string' ? req.query.to.trim() : '';

    if (fromDate && !ISO_DATE_REGEX.test(fromDate)) {
      return sendJsonError(res, 400, 'معامل from يجب أن يكون بصيغة YYYY-MM-DD.');
    }
    if (toDate && !ISO_DATE_REGEX.test(toDate)) {
      return sendJsonError(res, 400, 'معامل to يجب أن يكون بصيغة YYYY-MM-DD.');
    }

    const allUserLogs = logsByUser.get(userId) ?? [];
    const filtered = allUserLogs
      .filter((log) => {
        if (fromDate && log.logged_for_date < fromDate) return false;
        if (toDate && log.logged_for_date > toDate) return false;
        return true;
      })
      .sort((a, b) => a.logged_for_date.localeCompare(b.logged_for_date));

    const avgEnergy =
      filtered.length > 0
        ? Number(
            (
              filtered.reduce((sum, l) => sum + l.energy_score, 0) /
              filtered.length
            ).toFixed(2),
          )
        : 0;
    const avgDigestion =
      filtered.length > 0
        ? Number(
            (
              filtered.reduce((sum, l) => sum + l.digestion_score, 0) /
              filtered.length
            ).toFixed(2),
          )
        : 0;

    return res.json({
      status: 'success',
      user_id: userId,
      count: filtered.length,
      averages: {
        energy_score: avgEnergy,
        digestion_score: avgDigestion,
      },
      logs: filtered,
    });
  });

  return router;
}
