export function normalizeDatadogAlert(raw: any) {
  // Datadog's webhook includes attributes; normalize to minimal schema
  const title = raw?.title || raw?.alert?.title || raw?.message || 'Datadog Alert';
  const severity = raw?.priority || raw?.alert?.severity || 'warning';
  return {
    provider: 'datadog',
    raw,
    title,
    severity,
    source: raw?.source || raw?.origin || 'datadog',
    timestamp: new Date().toISOString(),
  };
}
