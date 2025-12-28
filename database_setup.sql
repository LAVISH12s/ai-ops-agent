-- Supabase Database Setup for AI Ops Agent
-- Run this in your Supabase SQL Editor

-- Create incidents table
CREATE TABLE IF NOT EXISTS incidents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  service TEXT NOT NULL,
  severity TEXT NOT NULL,
  cause TEXT NOT NULL,
  impact TEXT NOT NULL,
  confidence INTEGER NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  suggestion TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create actions table
CREATE TABLE IF NOT EXISTS actions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  incident_id UUID REFERENCES incidents(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  result TEXT,
  executed_by TEXT DEFAULT 'ai-agent',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_incidents_created_at ON incidents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_actions_incident_id ON actions(incident_id);
CREATE INDEX IF NOT EXISTS idx_actions_created_at ON actions(created_at DESC);

-- Enable Row Level Security (recommended for production)
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE actions ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust as needed for your security requirements)
CREATE POLICY "Allow all operations on incidents" ON incidents FOR ALL USING (true);
CREATE POLICY "Allow all operations on actions" ON actions FOR ALL USING (true);

-- Insert some sample data
INSERT INTO incidents (service, severity, cause, impact, confidence, suggestion) VALUES
('auth-service', 'HIGH', 'Memory leak after deployment v1.2.3', '15% users affected', 92, 'Restart auth-service and scale to 3 replicas'),
('payment-service', 'MEDIUM', 'Database connection saturation', 'Checkout delays', 86, 'Increase database connection pool size'),
('api-gateway', 'CRITICAL', 'Rate limiting configuration error', 'All API requests failing', 95, 'Update rate limiting rules and restart gateway'),
('user-service', 'LOW', 'Deprecated API usage warnings', 'Minor performance impact', 78, 'Update client libraries to use new API endpoints')
ON CONFLICT DO NOTHING;

-- Insert sample actions
INSERT INTO actions (incident_id, action_type, status, result) VALUES
((SELECT id FROM incidents WHERE service = 'auth-service' LIMIT 1), 'restart_service', 'completed', 'Service restarted successfully'),
((SELECT id FROM incidents WHERE service = 'auth-service' LIMIT 1), 'scale_replicas', 'failed', 'Failed to scale replicas - insufficient resources'),
((SELECT id FROM incidents WHERE service = 'payment-service' LIMIT 1), 'increase_pool', 'pending', 'Waiting for approval');