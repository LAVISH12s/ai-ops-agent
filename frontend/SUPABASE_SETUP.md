# Supabase Setup Guide

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in your project details:
   - Name: `ai-ops-agent`
   - Database Password: Choose a strong password
   - Region: Select the closest region to you

## 2. Get Your Project Credentials

1. Go to your project dashboard
2. Click "Settings" → "API"
3. Copy the following values:
   - **Project URL**: `https://your-project-id.supabase.co`
   - **anon/public key**: The public anonymous key

## 3. Configure Environment Variables

Update your `.env` file with the actual values:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here
```

## 4. Create Database Tables

Run these SQL commands in your Supabase SQL Editor:

```sql
-- Incidents table
CREATE TABLE incidents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  service TEXT NOT NULL,
  severity TEXT NOT NULL,
  cause TEXT NOT NULL,
  impact TEXT NOT NULL,
  confidence INTEGER NOT NULL,
  suggestion TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Actions table
CREATE TABLE actions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  incident_id UUID REFERENCES incidents(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  status TEXT NOT NULL,
  result TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (optional but recommended)
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE actions ENABLE ROW LEVEL SECURITY;
```

## 5. Test the Connection

The Supabase client is already configured in `src/lib/supabase.ts`. You can test it by adding this to any component:

```typescript
import { supabase } from '../lib/supabase'

// Test connection
const testConnection = async () => {
  const { data, error } = await supabase.from('incidents').select('*').limit(1)
  if (error) console.error('Supabase error:', error)
  else console.log('Supabase connected:', data)
}
```

## 6. Next Steps

- Replace mock data with real Supabase queries
- Add authentication if needed
- Set up real-time subscriptions for live updates
- Configure proper RLS policies for security

## Troubleshooting

- Make sure your `.env` variables are prefixed with `VITE_` for Vite
- Check that your Supabase project is active and not paused
- Verify your anon key has the correct permissions
- Check browser console for any CORS or connection errors