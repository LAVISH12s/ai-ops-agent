import express from 'express';
import { normalizeDatadogAlert } from '../services/normalize';
import { saveRawAlert } from '../services/alertsStore';
import { publishEvent } from '../services/eventBus';

const router = express.Router();

// Datadog webhook endpoint
router.post('/', async (req, res) => {
  try {
    const raw = req.body;
    const normalized = normalizeDatadogAlert(raw);
    const alertId = await saveRawAlert(raw, normalized);

    // publish to event bus for processing
    publishEvent('alert:received', { alertId, normalized });

    res.status(201).json({ ok: true, alertId });
  } catch (err) {
    console.error('Alert ingest failed', err);
    res.status(500).json({ error: 'failed' });
  }
});

// Simple simulator endpoint for local testing
router.post('/simulate', async (req, res) => {
  const sample = req.body.sample || {
    title: 'Simulated Datadog Alert',
    message: 'Connection refused to worker service',
    priority: 'high'
  };
  try {
    const normalized = normalizeDatadogAlert(sample);
    const alertId = await saveRawAlert(sample, normalized);
    publishEvent('alert:received', { alertId, normalized });
    res.json({ ok: true, alertId });
  } catch (err) {
    console.error('Simulate failed', err);
    res.status(500).json({ error: 'failed' });
  }
});

export default router;
