import { execSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { STUDENT_PROFILE } from './config/abesCloudConfig.js';
import { getDbStatus, initDatabase } from './db/database.js';
import authRoutes from './routes/auth.js';
import advisorRoutes from './routes/advisor.js';
import scenariosRoutes from './routes/scenarios.js';

function resolveGitCommit() {
  const envCommit =
    process.env.RENDER_GIT_COMMIT ||
    process.env.GIT_COMMIT ||
    process.env.SOURCE_VERSION ||
    process.env.VERCEL_GIT_COMMIT_SHA;
  if (envCommit && envCommit.trim()) {
    return envCommit.trim().slice(0, 12);
  }
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'initial-build';
  }
}

export function createApp() {
  const app = express();
  const commitHash = resolveGitCommit();
  const startedAt = Date.now();

  const rawCors = process.env.CORS_ORIGIN?.trim();
  const allowedOrigins = rawCors && rawCors !== '*'
    ? rawCors.split(',').map((o) => o.trim()).filter(Boolean)
    : null;

  app.use(
    cors({
      origin: allowedOrigins || true,
      credentials: false,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  // Mandatory Hackathon /health endpoint returning JSON with roll_no, problem, and commit
  app.get('/health', (_req, res) => {
    const db = getDbStatus();
    res.json({
      status: 'ok',
      roll_no: STUDENT_PROFILE.rollNo,
      student_name: STUDENT_PROFILE.studentName,
      section: STUDENT_PROFILE.section,
      problem: STUDENT_PROFILE.problem,
      problem_code: STUDENT_PROFILE.problemShort,
      variant_suffix: STUDENT_PROFILE.variantSuffix,
      commit: commitHash,
      database: db.mode,
      database_provider: db.provider,
      uptime_seconds: Math.floor((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/', (_req, res) => {
    res.json({
      service: 'CloudWise API (Problem 2)',
      student: STUDENT_PROFILE.studentName,
      roll_no: STUDENT_PROFILE.rollNo,
      section: STUDENT_PROFILE.section,
      endpoints: [
        'GET /health',
        'GET /api/rate-card',
        'POST /api/advisor/recommend',
        'POST /api/advisor/compare-costs',
        'POST /api/advisor/simulate-scaling',
        'POST /api/auth/login',
        'POST /api/auth/register',
        'GET /api/scenarios',
        'POST /api/scenarios',
      ],
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api', advisorRoutes);
  app.use('/api/scenarios', scenariosRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  return app;
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  const port = Number(process.env.PORT) || 5000;
  initDatabase()
    .then(() => {
      const app = createApp();
      app.listen(port, () => {
        console.log(`CloudWise API listening on http://localhost:${port}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start CloudWise API:', err);
      process.exit(1);
    });
}
