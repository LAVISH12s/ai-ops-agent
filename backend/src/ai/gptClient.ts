import OpenAI from 'openai';
import axios from 'axios';
import { incidentAnalysisSchema } from './schema';

// NOTE: Supports two modes:
// - OPENAI_API_KEY: uses official OpenAI client
// - OPENROUTER_API_KEY + OPENAI_BASE_URL: uses OpenRouter or any OpenAI-compatible base URL
// If neither present, a deterministic simulator is used.

const key = process.env.OPENAI_API_KEY;
const openRouterKey = process.env.OPENROUTER_API_KEY;
const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const model = process.env.OPENAI_MODEL || process.env.DEFAULT_LLM || 'gpt-5';

export async function callGpt(prompt: string, schema?: any) {
  // If no API keys are present, use simulator
  if (!key && !openRouterKey) {
    console.warn('No OPENAI_API_KEY or OPENROUTER_API_KEY found — using local GPT simulator');
    return simulateGpt(prompt);
  }

  // Build function metadata for function-calling (if schema provided)
  const functions = schema ? [{ name: 'incident_analysis', description: 'Structured incident analysis', parameters: schema }] : undefined;

  // If OpenRouter key is present, call the base URL directly (OpenAI-compatible)
  if (openRouterKey) {
    try {
      const url = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
      const body: any = {
        model,
        messages: [{ role: 'system', content: prompt }],
        temperature: 0.0,
        max_tokens: 800
      };
      if (functions) { body.functions = functions; body.function_call = 'auto'; }

      const res = await axios.post(url, body, { headers: { Authorization: `Bearer ${openRouterKey}`, 'Content-Type': 'application/json' } });
      const message = res.data?.choices?.[0]?.message || res.data?.choices?.[0] || {};

      if (message.function_call && message.function_call.arguments) return message.function_call.arguments;
      return message.content || JSON.stringify(res.data);
    } catch (err:any) {
      console.warn('OpenRouter call failed, falling back to OpenAI client', err.message || err);
      // fall through to OpenAI client if present
    }
  }

  // If OpenAI key is present, use official client
  if (key) {
    const client = new OpenAI({ apiKey: key });
    const res = await client.chat.completions.create({
      model,
      messages: [{ role: 'system', content: prompt }],
      functions,
      function_call: 'auto',
      temperature: 0.0,
      max_tokens: 800
    } as any);

    const message = res.choices?.[0]?.message || {};
    if (message.function_call && message.function_call.arguments) {
      try { return message.function_call.arguments; } catch (e) { return message.function_call.arguments || ''; }
    }
    return message.content || '';
  }

  // Should not reach here, but fallback to simulator
  return simulateGpt(prompt);
}

function simulateGpt(prompt: string) {
  // Improved deterministic simulator producing schema-compliant JSON
  const lower = prompt.toLowerCase();
  const suggested: any[] = [];
  let root = 'Unknown';
  let severity: any = 'warning';
  let confidence = 0.6;

  if (lower.includes('connection refused') || lower.includes('connection')) {
    root = 'Connection failures to backend service';
    suggested.push({ id: 'restart-1', type: 'restart', description: 'Restart backend service container', params: { container: 'backend' } });
    confidence = 0.75;
  }
  if (lower.includes('cpu') || lower.includes('high cpu')) {
    root = 'High CPU usage';
    suggested.push({ id: 'scale-1', type: 'scale', description: 'Increase replicas for worker service', params: { service: 'worker', desired: 3 } });
    confidence = 0.8;
    severity = 'critical';
  }

  const out = { root_cause: root, severity, confidence, suggested_actions: suggested };
  return JSON.stringify(out);
}
