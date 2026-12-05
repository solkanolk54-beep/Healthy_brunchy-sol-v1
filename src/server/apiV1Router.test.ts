import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import express from 'express';
import { createApiV1Router } from './apiV1Router';

function startTestServer(): Promise<{
  baseUrl: string;
  close: () => Promise<void>;
}> {
  const app = express();
  app.use(express.json());
  app.use('/api/v1', createApiV1Router());

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        throw new Error('Failed to bind ephemeral port');
      }
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}/api/v1`,
        close: () =>
          new Promise<void>((resClose, rejClose) =>
            server.close((err) => (err ? rejClose(err) : resClose())),
          ),
      });
    });
  });
}

test('GET /api/v1/conditions and GET /api/v1/conditions/:id return UTF-8 Arabic clinical conditions', async () => {
  const srv = await startTestServer();
  try {
    const res = await fetch(`${srv.baseUrl}/conditions?search=${encodeURIComponent('السكري')}`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /application\/json;\s*charset=utf-8/i);
    const data = (await res.json()) as {
      status: string;
      conditions: Array<{ id: string; name_ar: string }>;
    };
    assert.equal(data.status, 'success');
    assert.ok(data.conditions.some((c) => c.id === 'cond_t2dm'));

    const detailRes = await fetch(`${srv.baseUrl}/conditions/cond_pcos`);
    assert.equal(detailRes.status, 200);
    const detail = (await detailRes.json()) as {
      condition: { id: string; nutritional_principles_ar: string[] };
    };
    assert.equal(detail.condition.id, 'cond_pcos');
    assert.ok(detail.condition.nutritional_principles_ar.length > 0);

    const missingRes = await fetch(`${srv.baseUrl}/conditions/cond_nonexistent`);
    assert.equal(missingRes.status, 404);
  } finally {
    await srv.close();
  }
});

test('POST /api/v1/intake/evaluate returns exact unified protocol response shape', async () => {
  const srv = await startTestServer();
  try {
    const res = await fetch(`${srv.baseUrl}/intake/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        primary_condition_id: 'cond_pcos',
        secondary_condition_ids: ['cond_t2dm'],
        medication_ids: ['med_levothyroxine'],
        goal_ar: 'تثبيت استجابة الأنسولين والطاقة الصباحية',
      }),
    });
    assert.equal(res.status, 200);
    const data = (await res.json()) as {
      status: string;
      disclaimer: string;
      protocol_summary: { primary_condition: string; key_focus_ar: string };
      drug_alerts: Array<{ medication: string; severity: string; advice: string }>;
      recommended_brunch_ids: string[];
      suggested_substitutes_ids: string[];
    };
    assert.equal(data.status, 'success');
    assert.ok(data.disclaimer.length > 10);
    assert.match(data.protocol_summary.primary_condition, /تكيس المبايض/);
    assert.ok(data.drug_alerts.some((a) => a.severity === 'caution_timing'));
    assert.ok(data.recommended_brunch_ids.length > 0);
    assert.ok(data.suggested_substitutes_ids.length > 0);
  } finally {
    await srv.close();
  }
});

test('POST /api/v1/interactions/check, GET /substitutes, and GET /brunch-recipes filter accurately', async () => {
  const srv = await startTestServer();
  try {
    const interRes = await fetch(`${srv.baseUrl}/interactions/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ medication_ids: ['med_warfarin', 'med_levothyroxine'] }),
    });
    assert.equal(interRes.status, 200);
    const interData = (await interRes.json()) as {
      alerts: Array<{ severity: string }>;
    };
    assert.equal(interData.alerts[0].severity, 'avoid');

    const subRes = await fetch(
      `${srv.baseUrl}/substitutes?q=${encodeURIComponent('دقيق')}&condition_id=cond_celiac`,
    );
    assert.equal(subRes.status, 200);
    const subData = (await subRes.json()) as {
      substitutes: Array<{ id: string }>;
    };
    assert.ok(subData.substitutes.length > 0);

    const recipeRes = await fetch(
      `${srv.baseUrl}/brunch-recipes?condition_id=cond_t2dm&max_prep_time=15`,
    );
    assert.equal(recipeRes.status, 200);
    const recipeData = (await recipeRes.json()) as {
      recipes: Array<{ prep_time_minutes: number }>;
    };
    assert.ok(recipeData.recipes.length > 0);
    assert.ok(recipeData.recipes.every((r) => r.prep_time_minutes <= 15));
  } finally {
    await srv.close();
  }
});

test('POST /api/v1/tracker/logs enforces 1..5 score check and returns 201, then GET /logs/:user_id computes averages', async () => {
  const srv = await startTestServer();
  try {
    const badRes = await fetch(`${srv.baseUrl}/tracker/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'user_test_api',
        meal_or_substitute_note: 'برنش تجريبي',
        energy_score: 7,
        digestion_score: 4,
      }),
    });
    assert.equal(badRes.status, 400);

    const createRes = await fetch(`${srv.baseUrl}/tracker/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'user_test_api',
        logged_for_date: '2026-12-05',
        meal_or_substitute_note: 'برنش البيض والأفوكادو + خبز الحنطة السوداء',
        energy_score: 5,
        digestion_score: 4,
        symptoms_note: 'نشاط ممتاز دون انتفاخ',
        lab_note: '104 mg/dL',
      }),
    });
    assert.equal(createRes.status, 201);

    const listRes = await fetch(
      `${srv.baseUrl}/tracker/logs/user_test_api?from=2026-12-01&to=2026-12-10`,
    );
    assert.equal(listRes.status, 200);
    const listData = (await listRes.json()) as {
      count: number;
      averages: { energy_score: number; digestion_score: number };
      logs: Array<{ id: string }>;
    };
    assert.equal(listData.count, 1);
    assert.equal(listData.averages.energy_score, 5);
    assert.equal(listData.averages.digestion_score, 4);
  } finally {
    await srv.close();
  }
});
