import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('./actionExecutionsStore', async () => ({
  getDueRetries: vi.fn()
}));

vi.mock('./actionExecutor', async () => ({
  executeAction: vi.fn()
}));

vi.mock('../db', async () => ({ pool: { query: vi.fn() } }));

const { getDueRetries } = await import('./actionExecutionsStore');
const ae = await import('./actionExecutor');
const { startRetryWorker, stopRetryWorker } = await import('./retryWorker');
const { pool } = await import('../db');

describe('retryWorker', () => {
  beforeEach(()=>{ vi.resetAllMocks(); process.env.RETRY_WORKER_INTERVAL_MS = '50'; });
  afterEach(()=>{ stopRetryWorker(); });

  it('executes due retries', async ()=>{
    // mock one due execution
    (getDueRetries as any).mockResolvedValue([{ id: 'e1', incident_id: 'inc-1', action_id: 'a1' }]);
    // mock incident lookup
    (pool.query as any).mockResolvedValueOnce({ rows: [{ id: 'inc-1', suggestions: [{ id: 'a1', type: 'restart', params: { container: 'backend' } }] }] });

    (ae.executeAction as any).mockResolvedValue({ status: 'simulated_restarted' });

    startRetryWorker();
    // wait a bit
    await new Promise(r=>setTimeout(r, 200));
    stopRetryWorker();

    expect(ae.executeAction).toHaveBeenCalledWith('inc-1', expect.objectContaining({ id: 'a1' }), 'retry-worker', true);
  });
});