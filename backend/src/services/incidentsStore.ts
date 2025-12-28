import { pool } from '../db';
import { v4 as uuidv4 } from 'uuid';

export async function createIncidentFromAlert(alertId: string, normalized: any, analysis: any) {
  const id = uuidv4();
  const query = `INSERT INTO incidents(id, alert_id, context, root_cause, severity, confidence, suggestions, status, created_at)
    VALUES($1,$2,$3,$4,$5,$6,$7,'open',now())`;
  await pool.query(query, [id, alertId, normalized, analysis.root_cause, analysis.severity, analysis.confidence, analysis.suggested_actions]);
  return id;
}

export async function queryIncidents() {
  const res = await pool.query('SELECT * FROM incidents ORDER BY created_at DESC LIMIT 100');
  return res.rows;
}

export async function getIncident(id: string) {
  const res = await pool.query('SELECT * FROM incidents WHERE id=$1', [id]);
  return res.rows[0];
}

export async function getActionsForIncident(incidentId: string) {
  const res = await pool.query('SELECT * FROM actions_log WHERE incident_id=$1 ORDER BY created_at DESC', [incidentId]);
  return res.rows;
}

export async function recordActionResult(incidentId: string, action: any, result: any) {
  await pool.query('INSERT INTO actions_log(id, incident_id, action, result, created_at) VALUES($1,$2,$3,$4,now())', [uuidv4(), incidentId, action, result]);
}
