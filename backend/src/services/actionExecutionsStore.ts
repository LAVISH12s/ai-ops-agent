import { pool } from '../db';
import { v4 as uuidv4 } from 'uuid';

export async function createExecution(incidentId: string, actionId: string) {
  const id = uuidv4();
  await pool.query('INSERT INTO action_executions(id, incident_id, action_id, status, started_at, created_at) VALUES($1,$2,$3,$4,now(),now())', [id, incidentId, actionId, 'started']);
  return id;
}

export async function finishExecution(id: string, result: any) {
  await pool.query('UPDATE action_executions SET status=$1, finished_at=now(), result=$2 WHERE id=$3', ['finished', result, id]);
}

export async function failExecution(id: string, error: any) {
  // increment retry_count and schedule next retry based on exponential backoff
  const baseMs = parseInt(process.env.RETRY_BASE_MS || '60000');
  const maxRetries = parseInt(process.env.RETRY_MAX || '3');

  // fetch current retry_count
  const cur = await pool.query('SELECT retry_count FROM action_executions WHERE id=$1', [id]);
  const retry_count = (cur.rows[0]?.retry_count || 0) + 1;
  const shouldSchedule = retry_count < maxRetries;
  const delay = baseMs * Math.pow(2, retry_count - 1);
  const nextRetry = shouldSchedule ? new Date(Date.now() + delay).toISOString() : null;

  await pool.query('UPDATE action_executions SET status=$1, finished_at=now(), result=$2, retry_count=$3, next_retry_at=$4 WHERE id=$5', ['failed', error, retry_count, nextRetry, id]);
}

export async function getExecutionsForIncident(incidentId: string) {
  const r = await pool.query('SELECT * FROM action_executions WHERE incident_id=$1 ORDER BY created_at DESC', [incidentId]);
  return r.rows;
}

export async function getDueRetries() {
  const r = await pool.query('SELECT * FROM action_executions WHERE status=$1 AND next_retry_at IS NOT NULL AND next_retry_at <= now() AND retry_count < COALESCE(max_retries, 3)', ['failed']);
  return r.rows;
}
