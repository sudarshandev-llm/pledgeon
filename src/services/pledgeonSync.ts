import type { SmartPlanState } from '../data/smartPlan'
import type { PersistedState } from '../data/syllabus'
import { getSupabase, isSupabaseConfigured } from './supabaseClient'

export type RemoteCalendarEvent = {
  id: string
  date: string
  title: string
  type: 'study' | 'test' | 'exam'
}

export async function pushPledgeonState(userId: string, state: PersistedState): Promise<void> {
  if (!isSupabaseConfigured || !userId) return
  try {
    const supabase = await getSupabase()
    if (!supabase) return
    // Never store private "My Enemy" pledge or distraction check-in data in the database.
    const { distraction: _d, distractionDate: _dd, distractionPledge: _dp, ...cloudSafeState } = state
    await supabase.from('pledgeon_state').upsert({
      user_id: userId,
      state_json: cloudSafeState,
      updated_at: new Date().toISOString(),
    })
  } catch {
    // Keep local state working if offline or network drops.
  }
}

export async function pullPledgeonState(userId: string): Promise<PersistedState | null> {
  if (!isSupabaseConfigured || !userId) return null
  try {
    const supabase = await getSupabase()
    if (!supabase) return null
    const { data, error } = await supabase
      .from('pledgeon_state')
      .select('state_json')
      .eq('user_id', userId)
      .maybeSingle()
    if (error || !data?.state_json || typeof data.state_json !== 'object') return null
    return data.state_json as PersistedState
  } catch {
    return null
  }
}

export async function pushSmartPlan(userId: string, plan: SmartPlanState): Promise<void> {
  if (!isSupabaseConfigured || !userId) return
  try {
    const supabase = await getSupabase()
    if (!supabase) return
    await supabase.from('pledgeon_smart_plans').upsert({
      user_id: userId,
      plan_json: plan,
      updated_at: new Date().toISOString(),
    })
  } catch {
    // Keep local state working if offline or network drops.
  }
}

export async function pullSmartPlan(userId: string): Promise<SmartPlanState | null> {
  if (!isSupabaseConfigured || !userId) return null
  try {
    const supabase = await getSupabase()
    if (!supabase) return null
    const { data, error } = await supabase
      .from('pledgeon_smart_plans')
      .select('plan_json')
      .eq('user_id', userId)
      .maybeSingle()
    if (error || !data?.plan_json || typeof data.plan_json !== 'object') return null
    return data.plan_json as SmartPlanState
  } catch {
    return null
  }
}

export async function pullCalendarEvents(userId: string): Promise<RemoteCalendarEvent[] | null> {
  if (!isSupabaseConfigured || !userId) return null
  try {
    const supabase = await getSupabase()
    if (!supabase) return null
    const { data, error } = await supabase
      .from('pledgeon_calendar_events')
      .select('id, event_date, title, event_type')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
    if (error || !Array.isArray(data)) return null
    return data
      .filter(
        (row): row is { id: string; event_date: string; title: string; event_type: 'study' | 'test' | 'exam' } =>
          typeof row.id === 'string' &&
          typeof row.event_date === 'string' &&
          typeof row.title === 'string' &&
          (row.event_type === 'study' || row.event_type === 'test' || row.event_type === 'exam'),
      )
      .map((row) => ({
        id: row.id,
        date: row.event_date,
        title: row.title,
        type: row.event_type,
      }))
  } catch {
    return null
  }
}

export async function upsertCalendarEvent(userId: string, event: RemoteCalendarEvent): Promise<void> {
  if (!isSupabaseConfigured || !userId) return
  try {
    const supabase = await getSupabase()
    if (!supabase) return
    await supabase.from('pledgeon_calendar_events').upsert({
      id: event.id,
      user_id: userId,
      event_date: event.date,
      title: event.title.slice(0, 120),
      event_type: event.type,
    })
  } catch {
    // Ignore transient network errors; local copy persists.
  }
}

export async function deleteCalendarEvent(userId: string, id: string): Promise<void> {
  if (!isSupabaseConfigured || !userId) return
  try {
    const supabase = await getSupabase()
    if (!supabase) return
    await supabase.from('pledgeon_calendar_events').delete().eq('user_id', userId).eq('id', id)
  } catch {
    // Ignore transient network errors.
  }
}
