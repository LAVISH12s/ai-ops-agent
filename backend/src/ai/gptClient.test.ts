import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

// Mocking OpenAI client constructor
vi.mock('openai', async () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      chat: { completions: { create: vi.fn(() => Promise.resolve({ choices: [{ message: { content: JSON.stringify({ root_cause: 'openai', severity: 'info', confidence: 0.8, suggested_actions: [] }) } }] })) } }
    }))
  };
});

const { callGpt } = await import('./gptClient');

describe('gptClient', () => {
  const OLD_ENV = process.env;
  beforeEach(() => { process.env = { ...OLD_ENV }; vi.resetAllMocks(); });
  afterEach(() => { process.env = OLD_ENV; });

  it('uses simulator when no keys are set', async () => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;

    const out = await callGpt('Connection refused to backend');
    const parsed = JSON.parse(out as string);
    expect(parsed.root_cause.toLowerCase()).toContain('connection');
    expect(parsed.suggested_actions.length).toBeGreaterThanOrEqual(1);
  });

  it('calls OpenRouter when OPENROUTER_API_KEY is set', async () => {
    process.env.OPENROUTER_API_KEY = 'ok';
    process.env.OPENAI_BASE_URL = 'https://openrouter.ai/api/v1';

    // mock axios.post
    (axios.post as any).mockResolvedValue({ data: { choices: [{ message: { content: JSON.stringify({ root_cause: 'or', severity: 'info', confidence: 0.9, suggested_actions: [] }) } }] } });

    const out = await callGpt('Test prompt for openrouter');
    const parsed = JSON.parse(out as string);
    expect(parsed.root_cause).toBe('or');
    expect(parsed.confidence).toBeCloseTo(0.9);
  });

  it('falls back to OpenAI client when OPENAI_API_KEY is set', async () => {
    delete process.env.OPENROUTER_API_KEY;
    process.env.OPENAI_API_KEY = 'real';

    const out = await callGpt('Test prompt for openai');
    // openai mock returns content as JSON string
    const parsed = JSON.parse(out as string);
    expect(parsed.root_cause).toBe('openai');
  });
});
