import { getDueRetries } from './actionExecutionsStore';
import { pool } from '../db';
import { broadcast } from './ws';
import { publishEvent } from './eventBus';
import { executeAction } from './actionExecutor';

const INTERVAL = parseInt(process.env.RETRY_WORKER_INTERVAL_MS || '30000');

let timer: NodeJS.Timeout | null = null;

export function startRetryWorker() {
  if (timer) return;
  timer = setInterval(async () => {
    try {
      const due = await getDueRetries();
      for (const ex of due) {
        try {
          // fetch incident and find action by action_id
          const incRes = await pool.query('SELECT * FROM incidents WHERE id=$1', [ex.incident_id]);
          const incident = incRes.rows[0];
          if (!incident) continue;
          const action = (incident.suggestions || []).find((a:any)=> a.id === ex.action_id);
          if (!action) {
            console.warn('Retry worker: action not found on incident', ex.action_id);
            continue;
          }

          // execute action as internal retry
          const result = await executeAction(ex.incident_id, action, 'retry-worker', true);

          // Optionally broadcast or log; executeAction already handles logging/broadcast
          broadcast('action:retry:executed', { incidentId: ex.incident_id, actionId: ex.action_id, result });
        } catch (err:any) {
          console.error('Retry attempt failed for execution', ex.id, err.message || err);
        }
      }
    } catch (err:any) {
      console.error('Retry worker error', err.message || err);
    }
  }, INTERVAL);
}

export function stopRetryWorker(){ if (timer) { clearInterval(timer); timer = null; } }
