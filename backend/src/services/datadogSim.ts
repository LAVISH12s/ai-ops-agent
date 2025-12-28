// Simple Datadog-like simulator: stores logs and metrics in-memory and exposes fetch APIs
const logsStore: Record<string, any[]> = {};
const metricsStore: Record<string, any[]> = {};

export function ingestLog(service: string, entry: any) {
  logsStore[service] = logsStore[service] || [];
  logsStore[service].push({ ts: new Date().toISOString(), ...entry });
}

export function ingestMetric(service: string, metric: any) {
  metricsStore[service] = metricsStore[service] || [];
  metricsStore[service].push({ ts: new Date().toISOString(), ...metric });
}

export function getLogs(service: string, sinceMs = 60 * 60 * 1000) {
  const since = Date.now() - sinceMs;
  return (logsStore[service] || []).filter(l => new Date(l.ts).getTime() >= since);
}

export function getMetrics(service: string, sinceMs = 60 * 60 * 1000) {
  const since = Date.now() - sinceMs;
  return (metricsStore[service] || []).filter(m => new Date(m.ts).getTime() >= since);
}

// seed some sample data
ingestLog('worker', { level: 'error', msg: 'connection refused to upstream' });
ingestMetric('worker', { name: 'cpu', value: 92 });

export default { ingestLog, ingestMetric, getLogs, getMetrics };
