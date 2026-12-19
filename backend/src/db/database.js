import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import pg from 'pg';
import { EVALUATOR_SEED_ACCOUNT, PERSONAL_VARIANT } from '../config/abesCloudConfig.js';
import { recommendArchitecture, compareMonthlyCosts, simulate24HourScaling } from '../services/advisorEngine.js';

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let pool = null;
let mode = 'json-fallback';

function buildSeedScenarios() {
  const examAdvice = recommendArchitecture({
    workloadType: 'custom_web_api',
    opsExpertise: 'medium',
    controlNeed: 'medium',
    complianceLevel: 'campus_internal',
    trafficPattern: 'bursty',
    existingInfra: 'none',
    collaborationScope: 'university_consortium',
    timeToMarket: 'fast',
  });
  const examCosts = compareMonthlyCosts(PERSONAL_VARIANT.defaults);
  const examSim = simulate24HourScaling({ profile: 'abes_exam_portal' });

  const facultySuiteAdvice = recommendArchitecture({
    workloadType: 'productivity_suite',
    opsExpertise: 'low',
    controlNeed: 'low',
    complianceLevel: 'public_general',
    trafficPattern: 'steady',
    existingInfra: 'none',
    collaborationScope: 'single_org',
    timeToMarket: 'immediate',
  });
  const facultySuiteCosts = compareMonthlyCosts({
    vcpu: 2,
    ramGb: 8,
    storageGb: 60,
    bandwidthGb: 100,
    activeHoursPerDay: 10,
    seatCount: 25,
  });

  return [
    {
      id: 'seed-exam-portal-05',
      title: 'ABES Exam Portal (Variant 05 Default)',
      kind: 'full_assessment',
      summary: `${examAdvice.recommendedServiceModel} + ${examAdvice.recommendedDeploymentModel} | Best TCO: ${examCosts.bestTcoModel} ($${examCosts.models.find((m) => m.model === examCosts.bestTcoModel)?.tcoMonthlyUsd}/mo) | Elasticity saves ${examSim.summary.savingsPct}%`,
      payload: {
        advisor: examAdvice,
        costs: examCosts,
        simulation: examSim,
      },
      createdAt: new Date('2026-12-19T12:00:00.000Z').toISOString(),
    },
    {
      id: 'seed-faculty-crm-25',
      title: 'Department Collaboration Suite (25 Seats)',
      kind: 'cost_and_advisor',
      summary: `${facultySuiteAdvice.recommendedServiceModel} + ${facultySuiteAdvice.recommendedDeploymentModel} | Best TCO: ${facultySuiteCosts.bestTcoModel} ($${facultySuiteCosts.models.find((m) => m.model === facultySuiteCosts.bestTcoModel)?.tcoMonthlyUsd}/mo)`,
      payload: {
        advisor: facultySuiteAdvice,
        costs: facultySuiteCosts,
      },
      createdAt: new Date('2026-12-19T14:30:00.000Z').toISOString(),
    },
  ];
}

async function readJsonStore() {
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { users: [], scenarios: [] };
  }
}

async function writeJsonStore(data) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

async function seedJsonStore() {
  const store = await readJsonStore();
  let evaluator = store.users.find((u) => u.email === EVALUATOR_SEED_ACCOUNT.email);
  if (!evaluator) {
    const passwordHash = await bcrypt.hash(EVALUATOR_SEED_ACCOUNT.password, 10);
    evaluator = {
      id: 'usr-evaluator-001',
      name: EVALUATOR_SEED_ACCOUNT.name,
      email: EVALUATOR_SEED_ACCOUNT.email,
      role: EVALUATOR_SEED_ACCOUNT.role,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    store.users.push(evaluator);
  }

  const hasSeedScenarios = store.scenarios.some((s) => s.userId === evaluator.id);
  if (!hasSeedScenarios) {
    for (const s of buildSeedScenarios()) {
      store.scenarios.push({ ...s, userId: evaluator.id });
    }
  }
  await writeJsonStore(store);
}

async function initPostgres(databaseUrl) {
  const isLocal = databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');
  pool = new Pool({
    connectionString: databaseUrl,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      kind TEXT NOT NULL,
      summary TEXT NOT NULL,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [EVALUATOR_SEED_ACCOUNT.email]);
  let evaluatorId = existing.rows[0]?.id;

  if (!evaluatorId) {
    evaluatorId = 'usr-evaluator-001';
    const passwordHash = await bcrypt.hash(EVALUATOR_SEED_ACCOUNT.password, 10);
    await pool.query(
      'INSERT INTO users (id, name, email, role, password_hash) VALUES ($1, $2, $3, $4, $5)',
      [evaluatorId, EVALUATOR_SEED_ACCOUNT.name, EVALUATOR_SEED_ACCOUNT.email, EVALUATOR_SEED_ACCOUNT.role, passwordHash]
    );
  }

  const scenarioCheck = await pool.query('SELECT COUNT(*)::int AS cnt FROM scenarios WHERE user_id = $1', [evaluatorId]);
  if (scenarioCheck.rows[0].cnt === 0) {
    for (const s of buildSeedScenarios()) {
      await pool.query(
        'INSERT INTO scenarios (id, user_id, title, kind, summary, payload, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [s.id, evaluatorId, s.title, s.kind, s.summary, JSON.stringify(s.payload), s.createdAt]
      );
    }
  }
}

export async function initDatabase() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    try {
      await initPostgres(databaseUrl);
      mode = 'postgresql';
      console.log('[DB] Connected to PostgreSQL and verified schema/seed data.');
      return;
    } catch (err) {
      console.error('[DB] PostgreSQL connection failed, falling back to local JSON store:', err.message);
      pool = null;
    }
  }
  await seedJsonStore();
  mode = 'json-fallback';
  console.log('[DB] Using seeded local JSON store:', STORE_PATH);
}

export function getDbStatus() {
  return {
    mode,
    provider: mode === 'postgresql' ? 'PostgreSQL (Neon / Supabase / Render)' : 'Embedded JSON Store',
    connected: true,
  };
}

export async function findUserByEmail(email) {
  const normalized = String(email).trim().toLowerCase();
  if (mode === 'postgresql' && pool) {
    const res = await pool.query(
      'SELECT id, name, email, role, password_hash AS "passwordHash", created_at AS "createdAt" FROM users WHERE LOWER(email) = $1',
      [normalized]
    );
    return res.rows[0] || null;
  }
  const store = await readJsonStore();
  return store.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(id) {
  if (mode === 'postgresql' && pool) {
    const res = await pool.query(
      'SELECT id, name, email, role, created_at AS "createdAt" FROM users WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  }
  const store = await readJsonStore();
  const user = store.users.find((u) => u.id === id);
  if (!user) return null;
  const { passwordHash: _omit, ...safe } = user;
  return safe;
}

export async function createUser({ name, email, passwordHash, role = 'student' }) {
  const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const normalizedEmail = String(email).trim().toLowerCase();
  const createdAt = new Date().toISOString();

  if (mode === 'postgresql' && pool) {
    await pool.query(
      'INSERT INTO users (id, name, email, role, password_hash, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
      [id, name.trim(), normalizedEmail, role, passwordHash, createdAt]
    );
    return { id, name: name.trim(), email: normalizedEmail, role, createdAt };
  }

  const store = await readJsonStore();
  const record = { id, name: name.trim(), email: normalizedEmail, role, passwordHash, createdAt };
  store.users.push(record);
  await writeJsonStore(store);
  const { passwordHash: _omit, ...safe } = record;
  return safe;
}

export async function listScenariosByUser(userId) {
  if (mode === 'postgresql' && pool) {
    const res = await pool.query(
      'SELECT id, user_id AS "userId", title, kind, summary, payload, created_at AS "createdAt" FROM scenarios WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return res.rows;
  }
  const store = await readJsonStore();
  return store.scenarios
    .filter((s) => s.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function createScenario({ userId, title, kind, summary, payload }) {
  const id = `scn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const createdAt = new Date().toISOString();

  if (mode === 'postgresql' && pool) {
    await pool.query(
      'INSERT INTO scenarios (id, user_id, title, kind, summary, payload, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [id, userId, title.trim(), kind, summary, JSON.stringify(payload), createdAt]
    );
    return { id, userId, title: title.trim(), kind, summary, payload, createdAt };
  }

  const store = await readJsonStore();
  const record = { id, userId, title: title.trim(), kind, summary, payload, createdAt };
  store.scenarios.push(record);
  await writeJsonStore(store);
  return record;
}

export async function deleteScenario({ id, userId }) {
  if (mode === 'postgresql' && pool) {
    const res = await pool.query('DELETE FROM scenarios WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
    return res.rowCount > 0;
  }
  const store = await readJsonStore();
  const before = store.scenarios.length;
  store.scenarios = store.scenarios.filter((s) => !(s.id === id && s.userId === userId));
  if (store.scenarios.length === before) return false;
  await writeJsonStore(store);
  return true;
}
