import test from 'node:test';
import assert from 'node:assert/strict';
import { EVALUATOR_SEED_ACCOUNT, PERSONAL_VARIANT, STUDENT_PROFILE } from '../src/config/abesCloudConfig.js';
import {
  compareMonthlyCosts,
  recommendArchitecture,
  simulate24HourScaling,
} from '../src/services/advisorEngine.js';
import { initDatabase } from '../src/db/database.js';
import { createApp } from '../src/server.js';

test('Student profile & variant 05 defaults match roll no 2500321530205', () => {
  assert.equal(STUDENT_PROFILE.rollNo, '2500321530205');
  assert.equal(STUDENT_PROFILE.variantSuffix, '05');
  assert.equal(PERSONAL_VARIANT.defaults.vcpu, 4);
  assert.equal(PERSONAL_VARIANT.defaults.ramGb, 16);
  assert.equal(PERSONAL_VARIANT.defaults.storageGb, 100);
});

test('Advisor recommends SaaS for low-ops turnkey productivity suite', () => {
  const result = recommendArchitecture({
    workloadType: 'productivity_suite',
    opsExpertise: 'low',
    controlNeed: 'low',
    complianceLevel: 'public_general',
    trafficPattern: 'steady',
    existingInfra: 'none',
    timeToMarket: 'immediate',
  });
  assert.equal(result.recommendedServiceModel, 'SaaS');
  assert.equal(result.recommendedDeploymentModel, 'Public');
  assert.equal(result.nistCharacteristics.length, 5);
});

test('Advisor recommends IaaS + Private/Hybrid for legacy/GPU + strict compliance', () => {
  const result = recommendArchitecture({
    workloadType: 'legacy_or_gpu',
    opsExpertise: 'high',
    controlNeed: 'high',
    complianceLevel: 'strict_regulated',
    existingInfra: 'partial_on_prem',
    trafficPattern: 'steady',
  });
  assert.equal(result.recommendedServiceModel, 'IaaS');
  assert.ok(['Private', 'Hybrid'].includes(result.recommendedDeploymentModel));
});

test('Cost comparator calculates 4 models and 12-month CapEx vs OpEx trajectory', () => {
  const res = compareMonthlyCosts(PERSONAL_VARIANT.defaults);
  assert.equal(res.models.length, 4);
  assert.equal(res.cumulativeCashFlow12Months.length, 13);
  const onPremDay1 = res.cumulativeCashFlow12Months[0].onPremUsd;
  const paasDay1 = res.cumulativeCashFlow12Months[0].paasUsd;
  assert.ok(onPremDay1 > 0, 'On-Prem should have Day 1 CapEx spike');
  assert.equal(paasDay1, 0, 'Cloud PaaS should start at $0 Day 1 CapEx');
});

test('24-hour Auto-Scaler saves cost over static fixed provisioning', () => {
  const sim = simulate24HourScaling({
    profile: 'abes_exam_portal',
    baseRps: 50,
    peakMultiplier: 2.5,
    minInstances: 2,
    maxInstances: 8,
  });
  assert.equal(sim.hourly.length, 24);
  assert.ok(sim.summary.monthlyElasticCostUsd < sim.summary.monthlyStaticCostUsd);
  assert.ok(sim.summary.savingsPct > 10);
  assert.ok(sim.events.some((e) => e.type === 'SCALE_OUT'));
  assert.ok(sim.events.some((e) => e.type === 'SCALE_IN'));
});

test('HTTP API: /health, evaluator login, and scenarios CRUD work end-to-end', async () => {
  await initDatabase();
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Check mandatory /health fields
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.roll_no, '2500321530205');
    assert.match(health.problem, /CloudWise/i);
    assert.ok(typeof health.commit === 'string' && health.commit.length > 0);

    // 2. Protected route rejects unauthenticated access
    const unauthRes = await fetch(`${baseUrl}/api/scenarios`);
    assert.equal(unauthRes.status, 401);

    // 3. Evaluator login succeeds
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: EVALUATOR_SEED_ACCOUNT.email,
        password: EVALUATOR_SEED_ACCOUNT.password,
      }),
    });
    assert.equal(loginRes.status, 200);
    const { token, user } = await loginRes.json();
    assert.equal(user.role, 'evaluator');
    assert.ok(token);

    // 4. Create, list, and delete a saved scenario
    const createRes = await fetch(`${baseUrl}/api/scenarios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'Unit Test Scenario',
        kind: 'full_assessment',
        summary: 'PaaS + Public test run',
        payload: { test: true },
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();

    const listRes = await fetch(`${baseUrl}/api/scenarios`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.ok(listBody.scenarios.some((s) => s.id === created.scenario.id));

    const delRes = await fetch(`${baseUrl}/api/scenarios/${created.scenario.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delRes.status, 200);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
