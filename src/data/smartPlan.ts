import { chaptersFor, examSubjects, type Exam } from './syllabus'

export type Importance = 'high' | 'medium' | 'low'
export type Confidence = 'weak' | 'okay' | 'strong'

export type PlanTopic = {
  id: string
  subject: string
  topic: string
  importance: Importance
  confidence: Confidence
  done: boolean
}

export type SmartPlanState = {
  version: 1
  totalMinutes: number
  includeBreaks: boolean
  examTimeISO: string | null
  topics: PlanTopic[]
}

export type AllocatedTopic = PlanTopic & {
  weight: number
  minutes: number
  startTime: Date
  endTime: Date
  strategy: 'Master' | 'Skim' | 'Quick scan'
}

export type SubjectAllocation = {
  subject: string
  minutes: number
  percent: number
  topicCount: number
  highCount: number
}

export type FeasibilityVerdict = 'comfortable' | 'tight' | 'crunch'

export type GeneratedPlan = {
  totalAvailable: number
  studyMinutes: number
  breakMinutes: number
  items: AllocatedTopic[]
  subjects: SubjectAllocation[]
  verdict: FeasibilityVerdict
  verdictLabel: string
  advice: string
  finishTime: Date
}

const STORAGE_KEY = 'pledgeon:smartplan:v2'

const importanceWeights: Record<Importance, number> = {
  high: 3,
  medium: 2,
  low: 1,
}

const confidenceMultipliers: Record<Confidence, number> = {
  weak: 1.45,
  okay: 1.0,
  strong: 0.65,
}

export function createId(): string {
  return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function minutesUntil(iso: string): number | null {
  const target = new Date(iso).getTime()
  if (!Number.isFinite(target)) return null
  const diff = Math.round((target - Date.now()) / 60000)
  return diff > 0 ? Math.min(diff, 24 * 60 * 7) : null
}

export function tomorrowAt(hour: number, minute = 0): Date {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setHours(hour, minute, 0, 0)
  return date
}

export function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function seedTopicsFromExam(exam: Exam): PlanTopic[] {
  const subjects = examSubjects[exam]
  const rows: PlanTopic[] = []
  subjects.forEach((subject, sIdx) => {
    const chapters = chaptersFor(subject).slice(0, 2)
    chapters.forEach((chapter, cIdx) => {
      rows.push({
        id: createId() + `-${sIdx}-${cIdx}`,
        subject,
        topic: chapter.name,
        importance: cIdx === 0 ? 'high' : sIdx === 0 ? 'high' : 'medium',
        confidence: cIdx === 0 && sIdx === 0 ? 'weak' : cIdx === 1 ? 'weak' : 'okay',
        done: false,
      })
    })
  })
  return rows
}

export function createDefaultSmartPlan(_exam: Exam): SmartPlanState {
  return {
    version: 1,
    totalMinutes: 120,
    includeBreaks: true,
    examTimeISO: toLocalDateTimeInput(tomorrowAt(9, 0)),
    topics: [],
  }
}

export function loadSmartPlan(exam: Exam): SmartPlanState {
  const fallback = createDefaultSmartPlan(exam)
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback
    const record = parsed as Partial<SmartPlanState>
    if (record.version !== 1) return fallback

    const totalMinutes =
      typeof record.totalMinutes === 'number' && Number.isFinite(record.totalMinutes) && record.totalMinutes >= 15
        ? Math.round(record.totalMinutes)
        : fallback.totalMinutes

    const includeBreaks = typeof record.includeBreaks === 'boolean' ? record.includeBreaks : true
    const examTimeISO = typeof record.examTimeISO === 'string' ? record.examTimeISO : fallback.examTimeISO

    const topics: PlanTopic[] = Array.isArray(record.topics)
      ? record.topics
          .filter((item): item is PlanTopic => {
            if (!item || typeof item !== 'object') return false
            const row = item as Partial<PlanTopic>
            return typeof row.id === 'string' && typeof row.subject === 'string' && typeof row.topic === 'string'
          })
          .map((row) => ({
            id: row.id,
            subject: row.subject,
            topic: row.topic,
            importance: row.importance === 'high' || row.importance === 'low' ? row.importance : 'medium',
            confidence: row.confidence === 'weak' || row.confidence === 'strong' ? row.confidence : 'okay',
            done: Boolean(row.done),
          }))
      : fallback.topics

    return { version: 1, totalMinutes, includeBreaks, examTimeISO, topics }
  } catch {
    return fallback
  }
}

export function saveSmartPlan(state: SmartPlanState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage errors.
  }
}

export function formatDuration(totalMinutes: number): string {
  const clamped = Math.max(0, Math.round(totalMinutes))
  const hours = Math.floor(clamped / 60)
  const mins = clamped % 60
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

export function formatClockShort(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function generateSmartPlan(state: SmartPlanState, now = new Date()): GeneratedPlan {
  const totalAvailable = Math.max(15, Math.round(state.totalMinutes))
  const breakMinutes = state.includeBreaks && totalAvailable >= 60 ? Math.round(totalAvailable * 0.15) : 0
  const studyMinutes = Math.max(15, totalAvailable - breakMinutes)

  const activeTopics = state.topics.filter((row) => row.topic.trim().length > 0 && row.subject.trim().length > 0)
  const pendingTopics = activeTopics.filter((row) => !row.done)
  const weightedSource = pendingTopics.length > 0 ? pendingTopics : activeTopics

  if (weightedSource.length === 0) {
    return {
      totalAvailable,
      studyMinutes,
      breakMinutes,
      items: [],
      subjects: [],
      verdict: 'comfortable',
      verdictLabel: 'Add topics to generate plan',
      advice: 'Fill in at least one subject and chapter in the fast list to calculate smart time slots.',
      finishTime: new Date(now.getTime() + totalAvailable * 60000),
    }
  }

  const ranked = weightedSource
    .map((row) => ({
      row,
      weight: importanceWeights[row.importance] * confidenceMultipliers[row.confidence],
    }))
    .sort((a, b) => b.weight - a.weight)

  const totalWeight = ranked.reduce((sum, entry) => sum + entry.weight, 0)
  const minPerTopic = studyMinutes >= ranked.length * 10 ? 10 : 5

  // Proportional allocation rounded cleanly so sum matches studyMinutes.
  const rawMinutes = ranked.map((entry) => Math.max(minPerTopic, Math.round((entry.weight / totalWeight) * studyMinutes)))
  let diff = studyMinutes - rawMinutes.reduce((sum, m) => sum + m, 0)
  let cursorIdx = 0
  let safety = 0
  while (diff !== 0 && safety < 500) {
    const idx = cursorIdx % rawMinutes.length
    if (diff > 0) {
      rawMinutes[idx] += 1
      diff -= 1
    } else if (rawMinutes[idx] > minPerTopic) {
      rawMinutes[idx] -= 1
      diff += 1
    }
    cursorIdx += 1
    safety += 1
  }

  const breakGap = breakMinutes > 0 && ranked.length > 1 ? Math.floor(breakMinutes / (ranked.length - 1)) : 0
  let cursorMs = now.getTime()

  const items: AllocatedTopic[] = ranked.map((entry, idx) => {
    const mins = rawMinutes[idx]
    const startTime = new Date(cursorMs)
    const endTime = new Date(cursorMs + mins * 60000)
    cursorMs = endTime.getTime() + (idx < ranked.length - 1 ? breakGap * 60000 : 0)

    const strategy: AllocatedTopic['strategy'] =
      mins >= 35 ? 'Master' : mins >= 18 ? 'Skim' : 'Quick scan'

    return {
      ...entry.row,
      weight: entry.weight,
      minutes: mins,
      startTime,
      endTime,
      strategy,
    }
  })

  const subjectMap = new Map<string, SubjectAllocation>()
  for (const item of items) {
    const existing = subjectMap.get(item.subject)
    if (existing) {
      existing.minutes += item.minutes
      existing.topicCount += 1
      if (item.importance === 'high') existing.highCount += 1
    } else {
      subjectMap.set(item.subject, {
        subject: item.subject,
        minutes: item.minutes,
        percent: 0,
        topicCount: 1,
        highCount: item.importance === 'high' ? 1 : 0,
      })
    }
  }

  const subjects = Array.from(subjectMap.values())
    .map((subj) => ({
      ...subj,
      percent: Math.round((subj.minutes / studyMinutes) * 100),
    }))
    .sort((a, b) => b.minutes - a.minutes)

  const avgPerTopic = studyMinutes / items.length
  const verdict: FeasibilityVerdict =
    avgPerTopic >= 35 ? 'comfortable' : avgPerTopic >= 18 ? 'tight' : 'crunch'

  const verdictLabel =
    verdict === 'comfortable'
      ? 'Balanced pace'
      : verdict === 'tight'
        ? 'Tight schedule'
        : 'Crunch mode'

  const topTopic = items[0]
  const lowCount = items.filter((item) => item.importance === 'low').length
  const advice =
    verdict === 'comfortable'
      ? `Solid buffer. Start with "${topTopic.topic}" (${formatDuration(topTopic.minutes)}) to secure high-weight marks early.`
      : verdict === 'tight'
        ? `Prioritize active recall and formulas over rewriting notes. Lead with "${topTopic.topic}" (${formatDuration(topTopic.minutes)}).`
        : lowCount > 0
          ? `Time is very short. Consider skipping ${lowCount} low-priority topic${lowCount > 1 ? 's' : ''} and focusing solely on High-importance weak areas.`
          : `Rapid-fire mode: spend strictly allocated minutes on formulas and PYQs, starting with "${topTopic.topic}".`

  const finishTime = items[items.length - 1]?.endTime ?? new Date(now.getTime() + totalAvailable * 60000)

  return {
    totalAvailable,
    studyMinutes,
    breakMinutes,
    items,
    subjects,
    verdict,
    verdictLabel,
    advice,
    finishTime,
  }
}
