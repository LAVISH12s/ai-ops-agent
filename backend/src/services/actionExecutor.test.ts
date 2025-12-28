import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as ae from './actionExecutor';
import { pool } from '../db';

vi.mock('../db', () => ({ pool: { query: vi.fn() } }));
vi.mock('dockerode', () => {
  return vi.fn().mockImplementation(() => ({ listContainers: vi.fn(async () => [{ Id: 'c1', Names: ['/backend'] }]), getContainer: vi.fn(() => ({ restart: vi.fn(async () => {} ) })) }));
});

describe('actionExecutor', () => {
  beforeEach(()=>{ vi.clearAllMocks(); });

  it('validates missing action', async ()=>{
    // simulate incidents row with no suggestions
    (pool.query as any).mockResolvedValueOnce({ rows: [{ id: 'inc-1', suggestions: [] }] });
    await expect(ae.approveAction('inc-1', 'act-1', 'admin')).rejects.toThrow('action not found');
  });

  it('rejects invalid params', async ()=>{
    (pool.query as any).mockResolvedValueOnce({ rows: [{ id: 'inc-2', suggestions: [{ id: 'a1', type: 'restart', params: { } }] }] });
    await expect(ae.approveAction('inc-2', 'a1', 'admin')).rejects.toThrow('restart action missing container param');
  });

  it('executes restart (simulated) and logs events', async ()=>{
    // incident with a restart action
    const action = { id: 'r1', type: 'restart', params: { container: 'backend' } };
    (pool.query as any).mockResolvedValueOnce({ rows: [{ id: 'inc-3', suggestions: [action] }] });
    // subsequent pool queries for logs/inserts should resolve
    (pool.query as any).mockResolvedValue({ rows: [] });

    const res = await ae.approveAction('inc-3', 'r1', 'admin');
    expect(res.ok).toBe(true);
    // expect pool.query called to insert logs at least 2 times (started + finished)
    expect((pool.query as any).mock.calls.length).toBeGreaterThanOrEqual(3);
  });
});
