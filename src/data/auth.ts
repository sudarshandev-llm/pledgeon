import type { Exam } from './syllabus'

export type AuthUser = {
  id?: string
  name: string
  email: string
  isGuest: boolean
}

export type PendingOnboarding = {
  name: string
  exam: Exam
}

const AUTH_STORAGE_KEY = 'pledgeon:auth:v1'
const PENDING_ONBOARD_KEY = 'pledgeon:pending-onboarding:v1'

export function loadAuthUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const record = parsed as Partial<AuthUser>
    if (typeof record.name !== 'string' || !record.name.trim()) return null
    if (typeof record.email !== 'string') return null
    return {
      id: typeof record.id === 'string' && record.id ? record.id : undefined,
      name: record.name.trim(),
      email: record.email.trim(),
      isGuest: Boolean(record.isGuest),
    }
  } catch {
    return null
  }
}

export function saveAuthUser(user: AuthUser): void {
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage quota/privacy errors.
  }
}

export function clearAuthUser(): void {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
  } catch {
    // Ignore storage quota/privacy errors.
  }
}

export function savePendingOnboarding(data: PendingOnboarding): void {
  try {
    window.localStorage.setItem(PENDING_ONBOARD_KEY, JSON.stringify(data))
  } catch {
    // Ignore storage errors.
  }
}

export function consumePendingOnboarding(): PendingOnboarding | null {
  try {
    const raw = window.localStorage.getItem(PENDING_ONBOARD_KEY)
    window.localStorage.removeItem(PENDING_ONBOARD_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const rec = parsed as Partial<PendingOnboarding>
    if (typeof rec.name !== 'string' || typeof rec.exam !== 'string') return null
    return { name: rec.name.trim(), exam: rec.exam as Exam }
  } catch {
    return null
  }
}

export function firstName(user: AuthUser | null): string {
  if (!user) return 'Champ'
  const clean = user.name.trim()
  if (!clean || (user.isGuest && clean.toLowerCase() === 'guest')) return 'Champ'
  return clean.split(/\s+/)[0] || 'Champ'
}
