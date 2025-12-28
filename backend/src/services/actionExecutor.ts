import { pool } from '../db';
import Docker from 'dockerode';
import { broadcast } from './ws';
import { createExecution, finishExecution, failExecution } from './actionExecutionsStore';

const docker = new Docker({ socketPath: process.env.DOCKER_SOCKET || '/var/run/docker.sock' });

// helper to write structured action log entries with clear status
async function logActionEvent(incidentId: string, actionId: string, action: any, eventType: string, payload: any) {
  const id = `${actionId}-${eventType}-${Date.now()}`;
  await pool.query('INSERT INTO actions_log(id, incident_id, action, result, created_at) VALUES($1,$2,$3,$4,now())', [
    id, incidentId, action, { eventType, payload }
  ]);
  return id;
}

function validateAction(action: any) {
  if (!action || !action.type || !action.id) throw new Error('invalid action');
  if (action.type === 'restart' && (!action.params || !action.params.container)) throw new Error('restart action missing container param');
  if (action.type === 'scale' && (!action.params || !action.params.service || typeof action.params.desired !== 'number')) throw new Error('scale action missing service/desired param');
  if (action.type === 'rollback' && (!action.params || !action.params.service || !action.params.version)) throw new Error('rollback action missing service/version param');
}

export async function executeAction(incidentId: string, action: any, initiatedBy?: string, isRetry = false) {
  // Validate action first
  validateAction(action);

  // If initiatedBy provided, log approval event
  if (initiatedBy && !isRetry) {
    await logActionEvent(incidentId, action.id, { approvedBy: initiatedBy, type: 'approval' }, 'approval', { approvedBy: initiatedBy });
  } else if (initiatedBy && isRetry) {
    // mark retry event
    await logActionEvent(incidentId, action.id, { by: initiatedBy, type: 'retry' }, 'retry', { by: initiatedBy });
  }

  // Log start in executions table
  const execId = await createExecution(incidentId, action.id);

  // Execute action
  let result: any;
  try {
    if (action.type === 'restart') result = await restartContainer(action.params.container);
    else if (action.type === 'scale') result = await scaleService(action.params.service, action.params.desired);
    else if (action.type === 'rollback') result = await rollbackDeployment(action.params.service, action.params.version);
    else result = { status: 'unknown_action' };

    // mark execution finished
    await finishExecution(execId, result);
  } catch (err:any) {
    result = { status: 'error', error: err.message };
    await failExecution(execId, result);
  }

  // store finished result as audit log as well
  await logActionEvent(incidentId, action.id, action, 'finished', result);

  // broadcast the full log entry for realtime UI updates
  const logEntry = { incidentId, actionId: action.id, action, result, ts: new Date().toISOString() };
  broadcast('action:executed', logEntry);

  return result;
}

export async function approveAction(incidentId: string, actionId: string, approvedBy: string) {
  // Fetch incident and action suggestion
  const incRes = await pool.query('SELECT * FROM incidents WHERE id=$1', [incidentId]);
  const incident = incRes.rows[0];
  const suggestions = incident.suggestions || [];
  const action = suggestions.find((a: any) => a.id === actionId);
  if (!action) throw new Error('action not found');

  // Call executeAction to run and log
  const result = await executeAction(incidentId, action, approvedBy, false);

  return { ok: true, result };
}

async function restartContainer(containerName: string) {
  try {
    const containers = await docker.listContainers({ all: true });
    const target = containers.find((c: any) => c.Names.some((n:string)=>n.includes(containerName)));
    if (!target) return { status: 'not_found' };
    const c = docker.getContainer(target.Id);
    await c.restart();
    return { status: 'restarted', id: target.Id };
  } catch (err) {
    // Fallback simulation
    console.warn('Docker restart failed, simulating');
    return { status: 'simulated_restarted' };
  }
}

async function scaleService(service:string, desired:number) {
  // Simulate scale by updating deployments table
  await pool.query('UPDATE deployments SET desired_replicas=$1 WHERE service_name=$2', [desired, service]);
  const r = await pool.query('SELECT * FROM deployments WHERE service_name=$1', [service]);
  return { status: 'scaled', service, desired, record: r.rows[0] };
}

async function rollbackDeployment(service:string, version:string) {
  // Simulate rollback by updating deployments.version
  await pool.query('UPDATE deployments SET version=$1 WHERE service_name=$2', [version, service]);
  const r = await pool.query('SELECT * FROM deployments WHERE service_name=$1', [service]);
  return { status: 'rolled_back', service, version: r.rows[0].version };
}
