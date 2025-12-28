import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@db:5432/postgres'
});

export async function initDb() {
  // Create required tables if they don't exist
  await pool.query(`
  CREATE TABLE IF NOT EXISTS raw_alerts (
    id TEXT PRIMARY KEY,
    provider TEXT,
    raw JSONB,
    normalized JSONB,
    created_at TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS incidents (
    id TEXT PRIMARY KEY,
    alert_id TEXT,
    context JSONB,
    root_cause TEXT,
    severity TEXT,
    confidence REAL,
    suggestions JSONB,
    status TEXT,
    created_at TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS actions_log (
    id TEXT PRIMARY KEY,
    incident_id TEXT,
    action JSONB,
    result JSONB,
    created_at TIMESTAMP
  );

  -- Track action executions with explicit lifecycle states
  CREATE TABLE IF NOT EXISTS action_executions (
    id TEXT PRIMARY KEY,
    incident_id TEXT,
    action_id TEXT,
    status TEXT,
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    result JSONB,
    created_at TIMESTAMP DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS deployments (
    id TEXT PRIMARY KEY,
    service_name TEXT,
    version TEXT,
    desired_replicas INT,
    running_replicas INT,
    created_at TIMESTAMP DEFAULT now()
  );
  `);

  // seed a deployment state for simulations
  const r = await pool.query('SELECT COUNT(*)::int AS cnt FROM deployments');
  if (r.rows[0].cnt === 0) {
    await pool.query('INSERT INTO deployments(id, service_name, version, desired_replicas, running_replicas) VALUES($1,$2,$3,$4,$5)', ['svc-1', 'worker', 'v1.0.0', 1, 1]);
  }

  console.log('DB initialized');
}
