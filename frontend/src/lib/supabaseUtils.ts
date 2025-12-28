import { supabase } from './supabase'

// Test Supabase connection
export const testSupabaseConnection = async () => {
  try {
    const { data, error } = await supabase.from('incidents').select('*').limit(1)
    if (error) throw error
    console.log('✅ Supabase connected successfully:', data)
    return true
  } catch (error) {
    console.error('❌ Supabase connection failed:', error)
    return false
  }
}

// Load incidents from Supabase
export const loadIncidents = async () => {
  try {
    const { data, error } = await supabase
      .from('incidents')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error loading incidents:', error)
    return []
  }
}

// Save incident to Supabase
export const saveIncident = async (incident: any) => {
  try {
    const { data, error } = await supabase
      .from('incidents')
      .insert([incident])
      .select()

    if (error) throw error
    return data?.[0]
  } catch (error) {
    console.error('Error saving incident:', error)
    throw error
  }
}

// Load actions for an incident
export const loadActions = async (incidentId: string) => {
  try {
    const { data, error } = await supabase
      .from('actions')
      .select('*')
      .eq('incident_id', incidentId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error loading actions:', error)
    return []
  }
}

// Save action to Supabase
export const saveAction = async (action: any) => {
  try {
    const { data, error } = await supabase
      .from('actions')
      .insert([action])
      .select()

    if (error) throw error
    return data?.[0]
  } catch (error) {
    console.error('Error saving action:', error)
    throw error
  }
}