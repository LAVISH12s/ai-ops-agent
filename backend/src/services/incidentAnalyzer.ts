import { publishEvent } from './eventBus';
import { analyzeIncident } from '../ai/analyze';
import { createIncidentFromAlert } from './incidentsStore';
import { broadcast } from './ws';

export async function processAlert(alertId: string, normalized: any) {
  // Build context (fetch naive logs/metrics from simulated sources)
  // In a real system we'd call Datadog APIs here.
  // Fetch logs and metrics from simulator when available
  let logs: any[] = [];
  let metrics: any = {};
  try {
    const datadog = await import('./datadogSim');
    logs = datadog.getLogs(normalized.source || 'worker');
    metrics = datadog.getMetrics(normalized.source || 'worker');
  } catch (e) {
    logs = [`Sample log for alert ${alertId}`, 'Error: connection refused'];
    metrics = { cpu: 87, mem: 72 };
  }

  const analysis = await analyzeIncident({ alertId, normalized, logs, metrics });

  // store incident
  const incidentId = await createIncidentFromAlert(alertId, normalized, analysis);

  // Broadcast incident to UI
  broadcast('incident:created', { incidentId, analysis, normalized });

  // publish suggestion event
  publishEvent('incident:analyzed', { incidentId, analysis });
}
