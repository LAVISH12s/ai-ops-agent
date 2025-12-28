import { pool } from '../db';
import { v4 as uuidv4 } from 'uuid';

export async function saveRawAlert(raw: any, normalized: any) {
  const id = uuidv4();
  const query = `INSERT INTO raw_alerts(id, provider, raw, normalized, created_at) VALUES($1,$2,$3,$4,now())`;
  await pool.query(query, [id, normalized.provider || 'datadog', raw, normalized]);
  return id;
}
