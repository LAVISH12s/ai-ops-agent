import express from 'express';
import datadog from '../services/datadogSim';
import { publishEvent } from '../services/eventBus';

const router = express.Router();

// Ingest a Datadog-like alert (alias to existing /alerts)
router.post('/alert', async (req, res) => {
  const payload = req.body;
  // create a normalized alert and publish
  publishEvent('alert:received', { alertId: 'sim-' + Date.now(), normalized: { provider: 'datadog', title: payload.title || 'simulated alert', severity: payload.priority || 'warning', source: 'simulator', timestamp: new Date().toISOString() } });
  res.json({ ok: true });
});

// add a log entry for a service
router.post('/log', async (req, res) => {
  const { service, level, msg } = req.body;
  datadog.ingestLog(service || 'worker', { level, msg });
  res.json({ ok: true });
});

// add a metric
router.post('/metric', async (req, res) => {
  const { service, name, value } = req.body;
  datadog.ingestMetric(service || 'worker', { name, value });
  res.json({ ok: true });
});

// fetch logs
router.get('/logs', async (req, res) => {
  const svc = req.query.service as string || 'worker';
  const logs = datadog.getLogs(svc);
  res.json(logs);
});

// fetch metrics
router.get('/metrics', async (req, res) => {
  const svc = req.query.service as string || 'worker';
  const metrics = datadog.getMetrics(svc);
  res.json(metrics);
});

export default router;
