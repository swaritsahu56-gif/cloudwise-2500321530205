import { Router } from 'express';
import { createScenario, deleteScenario, listScenariosByUser } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const scenarios = await listScenariosByUser(req.user.id);
    return res.json({ scenarios });
  } catch (err) {
    console.error('[Scenarios] List error:', err);
    return res.status(500).json({ error: 'Failed to load scenarios.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, kind, summary, payload } = req.body || {};
    if (!title || !payload) {
      return res.status(400).json({ error: 'Title and scenario payload are required.' });
    }
    const created = await createScenario({
      userId: req.user.id,
      title: String(title).slice(0, 120),
      kind: String(kind || 'full_assessment'),
      summary: String(summary || 'Saved CloudWise evaluation').slice(0, 300),
      payload,
    });
    return res.status(201).json({ scenario: created });
  } catch (err) {
    console.error('[Scenarios] Create error:', err);
    return res.status(500).json({ error: 'Failed to save scenario.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await deleteScenario({ id: req.params.id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ error: 'Scenario not found.' });
    }
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    console.error('[Scenarios] Delete error:', err);
    return res.status(500).json({ error: 'Failed to delete scenario.' });
  }
});

export default router;
