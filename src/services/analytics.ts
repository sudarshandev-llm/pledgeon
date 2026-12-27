import { getSupabase, isSupabaseConfigured } from './supabaseClient'

const VISITOR_ID_KEY = 'pledgeon:visitor-id:v1'

export type TrackingIdentity = {
  isAnonymous: boolean
  displayName?: string | null
  exam?: string | null
}

function generateVisitorId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `pg-${crypto.randomUUID()}`
    }
  } catch {
    // Fallback below.
  }
  return `pg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

export function getVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_KEY)
    if (existing && existing.length >= 8 && existing.length <= 80) return existing
    const next = generateVisitorId()
    window.localStorage.setItem(VISITOR_ID_KEY, next)
    return next
  } catch {
    return generateVisitorId()
  }
}

function detectDevice(): string {
  const ua = navigator.userAgent || ''
  if (/ipad|tablet/i.test(ua)) return 'Tablet'
  if (/android|iphone|ipod|mobile/i.test(ua)) return 'Mobile'
  return 'Desktop'
}

function detectBrowser(): string {
  const ua = navigator.userAgent || ''
  if (/edg\//i.test(ua)) return 'Edge'
  if (/opr\/|opera/i.test(ua)) return 'Opera'
  if (/chrome|crios/i.test(ua)) return 'Chrome'
  if (/firefox|fxios/i.test(ua)) return 'Firefox'
  if (/safari/i.test(ua)) return 'Safari'
  return 'Other'
}

let cachedMeta: { device: string; browser: string } | null = null
function clientMeta() {
  if (!cachedMeta) {
    cachedMeta = { device: detectDevice(), browser: detectBrowser() }
  }
  return cachedMeta
}

let banHandler: (() => void) | null = null
export function setBanHandler(handler: (() => void) | null): void {
  banHandler = handler
}

export async function trackEvent(
  eventType: 'visit' | 'click' | 'usage' | 'view',
  eventName: string,
  identity: TrackingIdentity,
  usageSeconds = 0,
): Promise<boolean> {
  if (!isSupabaseConfigured) return false
  try {
    const supabase = await getSupabase()
    if (!supabase) return false
    const { device, browser } = clientMeta()
    const { data, error } = await supabase.rpc('pledgeon_track_event', {
      p_visitor_id: getVisitorId(),
      p_event_type: eventType,
      p_event_name: eventName.slice(0, 120),
      p_device: device,
      p_browser: browser,
      p_is_anonymous: identity.isAnonymous,
      p_display_name: identity.displayName ?? null,
      p_email: null,
      p_exam: identity.exam ?? null,
      p_usage_seconds: Math.max(0, Math.min(300, Math.round(usageSeconds))),
    })
    if (error) return false
    const banned = Boolean(data && typeof data === 'object' && (data as { is_banned?: boolean }).is_banned)
    if (banned && banHandler) banHandler()
    return banned
  } catch {
    return false
  }
}

export function extractClickLabel(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null
  // Never track clicks inside private user sections (e.g. My Enemy pledge).
  if (target.closest('[data-private]')) return null
  const el = target.closest('button, a, [role="tab"]')
  if (!el || el.closest('[data-private]')) return null
  const aria = el.getAttribute('aria-label')?.trim()
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim()
  const raw = (aria || text).slice(0, 64)
  if (!raw || raw.length < 2) return null
  // Ignore raw password/email inputs or giant container text.
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return null
  return raw
}
