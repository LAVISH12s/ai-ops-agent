import express from 'express';
import { queryIncidents, getIncident } from '../services/incidentsStore';

const router = express.Router();

router.get('/', async (req, res) => {
  const list = await queryIncidents();
  res.json(list);
});

router.get('/:id', async (req, res) => {
  const incident = await getIncident(req.params.id);
  if (!incident) return res.status(404).json({ error: 'not found' });
  res.json(incident);
});

// Return action logs / audit trail for an incident
router.get('/:id/actions', async (req, res) => {
  try {
    const logs = await getActionsForIncident(req.params.id);
    res.json(logs);
  } catch (err) {
    console.error('Failed to fetch actions for incident', err);
    res.status(500).json({ error: 'failed' });
  }
});

// Return action executions for an incident
import { getExecutionsForIncident } from '../services/actionExecutionsStore';
router.get('/:id/executions', async (req, res) => {
  try {
    const ex = await getExecutionsForIncident(req.params.id);
    res.json(ex);
  } catch (err) {
    console.error('Failed to fetch executions for incident', err);
    res.status(500).json({ error: 'failed' });
  }
});

export default router;
