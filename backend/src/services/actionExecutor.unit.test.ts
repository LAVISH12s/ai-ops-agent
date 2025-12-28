import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as ae from './actionExecutor';
import { pool } from '../db';

vi.mock('../db', () => ({ pool: { query: vi.fn() } }));
vi.mock('dockerode', () => {
  return vi.fn().mockImplementation(() => ({ listContainers: vi.fn(async () => [{ Id: 'c1', Names: ['/backend'] }]), getContainer: vi.fn(() => ({ restart: vi.fn(async () => {} ) })) }));
});

describe('actionExecutor scale and rollback', () => {
  beforeEach(()=>{ vi.clearAllMocks(); });

  it('scales service and records execution', async ()=>{
    const action = { id: 's1', type: 'scale', params: { service: 'worker', desired: 3 } };
    (pool.query as any).mockResolvedValueOnce({ rows: [{ id: 'inc-10', suggestions: [action] }] });
    (pool.query as any).mockResolvedValue({ rows: [] });

    const res = await ae.approveAction('inc-10', 's1', 'admin');
    expect(res.ok).toBe(true);
    expect((pool.query as any).mock.calls.some((c:any)=> c[0].startsWith('UPDATE deployments'))).toBeTruthy();
  });

  it('rolls back service and records execution', async ()=>{
    const action = { id: 'rb1', type: 'rollback', params: { service: 'worker', version: 'v1.0.0' } };
    (pool.query as any).mockResolvedValueOnce({ rows: [{ id: 'inc-11', suggestions: [action] }] });
    (pool.query as any).mockResolvedValue({ rows: [] });

    const res = await ae.approveAction('inc-11', 'rb1', 'admin');
    expect(res.ok).toBe(true);
    expect((pool.query as any).mock.calls.some((c:any)=> c[0].startsWith('UPDATE deployments'))).toBeTruthy();
  });
});