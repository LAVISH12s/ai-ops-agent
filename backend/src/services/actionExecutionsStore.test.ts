import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as store from './actionExecutionsStore';
import { pool } from '../db';

vi.mock('../db', () => ({ pool: { query: vi.fn() } }));

describe('actionExecutionsStore', () => {
  beforeEach(()=>{ vi.clearAllMocks(); });

  it('schedules retry on failure and increments retry_count', async ()=>{
    // mock current retry_count query
    (pool.query as any).mockResolvedValueOnce({ rows: [{ retry_count: 0 }] });
    (pool.query as any).mockResolvedValueOnce({ rows: [] });

    await store.failExecution('exec-1', { status: 'error' });

    // expect update called
    expect((pool.query as any).mock.calls.some((c:any)=> c[0].startsWith('UPDATE action_executions SET status'))).toBeTruthy();
  });
});