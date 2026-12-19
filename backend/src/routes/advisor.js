import { Router } from 'express';
import { ABES_RATE_CARD, PERSONAL_VARIANT, STUDENT_PROFILE } from '../config/abesCloudConfig.js';
import {
  compareMonthlyCosts,
  recommendArchitecture,
  simulate24HourScaling,
} from '../services/advisorEngine.js';

const router = Router();

router.get('/rate-card', (_req, res) => {
  res.json({
    student: STUDENT_PROFILE,
    variant: PERSONAL_VARIANT,
    rateCard: ABES_RATE_CARD,
  });
});

router.post('/advisor/recommend', (req, res) => {
  const result = recommendArchitecture(req.body || {});
  res.json(result);
});

router.post('/advisor/compare-costs', (req, res) => {
  const result = compareMonthlyCosts(req.body || {});
  res.json(result);
});

router.post('/advisor/simulate-scaling', (req, res) => {
  const result = simulate24HourScaling(req.body || {});
  res.json(result);
});

export default router;
