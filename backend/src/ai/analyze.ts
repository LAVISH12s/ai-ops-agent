import { callGpt } from './gptClient';
import { incidentAnalysisSchema } from './schema';
import Ajv from 'ajv';
import { queryIncidents } from '../services/incidentsStore';

const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(incidentAnalysisSchema as any);

const SYSTEM_PROMPT = `You are an AI Site Reliability Engineer. Never hallucinate data. Always explain your reasoning step-by-step. Provide output strictly as JSON matching the schema described below.`;

export async function analyzeIncident(context: any) {
  // Include recent incident history to assist reasoning
  const history = await queryIncidents();
  const recent = (history || []).slice(0, 5);

  const userContext = {
    alert: context.normalized || context.alert || null,
    logs: context.logs || [],
    metrics: context.metrics || {},
    recent_incidents: recent
  };

  const prompt = `${SYSTEM_PROMPT}\n\nSchema: ${JSON.stringify(incidentAnalysisSchema, null, 2)}\n\nContext: ${JSON.stringify(userContext, null, 2)}`;

  const raw = await callGpt(prompt, incidentAnalysisSchema);

  let parsed: any = null;

  // try to parse if it's a string
  if (typeof raw === 'string') {
    try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
  } else {
    parsed = raw;
  }

  // If still null or invalid, attempt to coerce via regex extraction
  if (!parsed || !validate(parsed)) {
    console.warn('GPT output failed schema validation, returning safe fallback', ajv.errorsText(validate.errors));
    parsed = { root_cause: 'unknown', severity: 'warning', confidence: 0.0, suggested_actions: [] };
  }

  // Enforce confidence threshold
  const minConfidence = process.env.MIN_CONFIDENCE ? parseFloat(process.env.MIN_CONFIDENCE) : 0.4;
  if ((parsed.confidence || 0) < minConfidence) {
    parsed.suggested_actions = [];
  }

  return parsed;
}
