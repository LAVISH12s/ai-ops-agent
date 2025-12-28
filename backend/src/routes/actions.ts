import express from 'express';
import { requireAdmin } from '../utils/jwt';
import { approveAction } from '../services/actionExecutor';

const router = express.Router();

// Approve an action for an incident
router.post('/:incidentId/actions/:actionId/approve', requireAdmin, async (req, res) => {
  try {
    const { incidentId, actionId } = req.params;
    const result = await approveAction(incidentId, actionId, req.user!.id);
    res.json(result);
  } catch (err) {
    console.error('Action approval failed', err);
    res.status(500).json({ error: 'failed' });
  }
});

export default router;
