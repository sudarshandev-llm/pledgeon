import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Icon } from '../components/Icons'
import { button, card, outline, primary, SectionHeading } from '../components/UI'
import { dateKey } from '../data/syllabus'
import { deleteCalendarEvent, pullCalendarEvents, upsertCalendarEvent } from '../services/pledgeonSync'

export type CalendarEventType = 'study' | 'test' | 'exam'

export type CalendarEvent = {
  id: string
  date: string
  title: string
  type: CalendarEventType
}

const EVENTS_KEY = 'pledgeon:calendar:v1'
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

const typeMeta: Record<CalendarEventType, { label: string; dot: string; badge: string }> = {
  study: { label: 'Study', dot: 'bg-accent', badge: 'bg-tint text-deep' },
  test: { label: 'Test', dot: 'bg-[#d97706]', badge: 'bg-[#f9ecd3] text-[#775110]' },
  exam: { label: 'Exam', dot: 'bg-[#dc2626]', badge: 'bg-[#fce8df] text-[#993719]' },
}

function loadCalendarEvents(): CalendarEvent[] {
  try {
    const raw = window.localStorage.getItem(EVENTS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CalendarEvent =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as CalendarEvent).id === 'string' &&
        typeof (item as CalendarEvent).date === 'string' &&
        typeof (item as CalendarEvent).title === 'string' &&
        ((item as CalendarEvent).type === 'study' ||
          (item as CalendarEvent).type === 'test' ||
          (item as CalendarEvent).type === 'exam'),
    )
  } catch {
    return []
  }
}

function saveCalendarEvents(events: CalendarEvent[]): void {
  try {
    window.localStorage.setItem(EVENTS_KEY, JSON.stringify(events))
  } catch {
    // Ignore storage errors.
  }
}

function buildMonthGrid(year: number, month: number): Array<Date | null> {
  const firstDay = new Date(year, month, 1)
  const leadingEmpty = (firstDay.getDay() + 6) % 7 // Mon = 0 ... Sun = 6
  const totalDays = new Date(year, month + 1, 0).getDate()
  const cells: Array<Date | null> = Array.from({ length: leadingEmpty }, () => null)
  for (let d = 1; d <= totalDays; d++) {
    cells.push(new Date(year, month, d, 12, 0, 0, 0))
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export default function CalendarView({
  userId,
  study,
  examTimeISO,
  exam,
  onToggleStudyDay,
}: {
  userId?: string
  study: readonly string[]
  examTimeISO: string | null
  exam: string
  onToggleStudyDay: (dayKey: string) => void
}) {
  const todayDate = useMemo(() => {
    const d = new Date()
    d.setHours(12, 0, 0, 0)
    return d
  }, [])
  const todayKey = dateKey(todayDate)

  const [cursor, setCursor] = useState(() => ({ year: todayDate.getFullYear(), month: todayDate.getMonth() }))
  const [selectedDate, setSelectedDate] = useState<Date>(todayDate)
  const [events, setEvents] = useState<CalendarEvent[]>(() => loadCalendarEvents())
  const [title, setTitle] = useState('')
  const [eventType, setEventType] = useState<CalendarEventType>('study')

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    void pullCalendarEvents(userId).then((remote) => {
      if (cancelled || !remote) return
      if (remote.length > 0) {
        setEvents(remote)
        saveCalendarEvents(remote)
      }
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  const examDayKey = useMemo(() => {
    if (!examTimeISO) return null
    const parsed = new Date(examTimeISO)
    if (!Number.isFinite(parsed.getTime())) return null
    return dateKey(parsed)
  }, [examTimeISO])

  const cells = useMemo(() => buildMonthGrid(cursor.year, cursor.month), [cursor.year, cursor.month])
  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })

  const selectedKey = dateKey(selectedDate)
  const selectedStudied = study.includes(selectedKey)
  const selectedIsExam = examDayKey === selectedKey
  const selectedEvents = events.filter((event) => event.date === selectedKey)

  const studiedThisMonth = cells.filter((cell) => cell && study.includes(dateKey(cell))).length

  const shiftMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  const jumpToday = () => {
    setCursor({ year: todayDate.getFullYear(), month: todayDate.getMonth() })
    setSelectedDate(todayDate)
  }

  const addEvent = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    const created: CalendarEvent = {
      id: `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      date: selectedKey,
      title: trimmed,
      type: eventType,
    }
    const next: CalendarEvent[] = [...events, created]
    setEvents(next)
    saveCalendarEvents(next)
    if (userId) void upsertCalendarEvent(userId, created)
    setTitle('')
  }

  const removeEvent = (id: string) => {
    const next = events.filter((event) => event.id !== id)
    setEvents(next)
    saveCalendarEvents(next)
    if (userId) void deleteCalendarEvent(userId, id)
  }

  return (
    <div className="mx-auto max-w-[1024px] space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading kicker="Calendar" title="Study calendar">
          Track studied days, exam dates, and quick study plans.
        </SectionHeading>
        <div className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-muted tabular-nums">
          <strong className="text-ink">{studiedThisMonth}</strong> studied days in {monthLabel.split(' ')[0]}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.9fr]">
        <section className={`${card} p-4 sm:p-6`} aria-label="Monthly study calendar">
          <div className="flex items-center justify-between gap-2 pb-4">
            <h2 className="text-xl leading-7 font-bold tracking-[-.02em] text-ink">{monthLabel}</h2>
            <div className="flex items-center gap-2">
              <button type="button" onClick={jumpToday} className={`${outline} min-h-10 px-3 text-xs`}>
                Today
              </button>
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
                className="grid size-10 place-items-center rounded-xl border border-line bg-white text-ink hover:bg-paper"
              >
                <Icon name="left" size={16} />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
                className="grid size-10 place-items-center rounded-xl border border-line bg-white text-ink hover:bg-paper"
              >
                <Icon name="chevron" size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold tracking-[0.06em] text-muted uppercase sm:gap-2">
            {weekdays.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
            {cells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="h-12 sm:h-14" />
              const key = dateKey(cell)
              const isToday = key === todayKey
              const isSelected = key === selectedKey
              const isStudied = study.includes(key)
              const isExam = examDayKey === key
              const dayEvents = events.filter((event) => event.date === key)

              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${cell.toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}${isStudied ? ', studied' : ''}${isExam ? ', exam day' : ''}${
                    dayEvents.length ? `, ${dayEvents.length} events` : ''
                  }`}
                  onClick={() => setSelectedDate(cell)}
                  className={`relative flex h-12 flex-col items-center justify-center gap-1 rounded-xl border text-sm font-semibold tabular-nums transition-colors sm:h-14 ${
                    isSelected
                      ? 'border-accent bg-tint text-deep'
                      : isStudied
                        ? 'border-[#b7e4cc] bg-mint/55 text-[#166534] hover:bg-mint'
                        : isToday
                          ? 'border-accent/60 bg-white text-deep hover:bg-paper'
                          : 'border-transparent bg-paper/55 text-ink hover:border-line hover:bg-white'
                  }`}
                >
                  <span className={isToday && !isSelected ? 'underline decoration-accent decoration-2 underline-offset-4' : undefined}>
                    {cell.getDate()}
                  </span>
                  <span className="flex h-1.5 items-center gap-1">
                    {isStudied && <span className="size-1.5 rounded-full bg-[#16A34A]" />}
                    {isExam && <span className="size-1.5 rounded-full bg-[#dc2626]" />}
                    {dayEvents.slice(0, 2).map((ev) => (
                      <span key={ev.id} className={`size-1.5 rounded-full ${typeMeta[ev.type].dot}`} />
                    ))}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line/80 pt-4 text-xs font-medium text-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#16A34A]" /> Studied
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#dc2626]" /> Exam
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#d97706]" /> Test
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-accent" /> Study note
            </span>
          </div>
        </section>

        <section className={`${card} space-y-6 p-4 sm:p-6`} aria-label="Selected day details">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold tracking-[0.12em] text-muted uppercase">
                {selectedKey === todayKey ? 'Today' : 'Selected day'}
              </div>
              <h2 className="mt-1 text-xl leading-7 font-bold tracking-[-.02em] text-ink">
                {selectedDate.toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric' })}
              </h2>
            </div>
            <button
              type="button"
              aria-pressed={selectedStudied}
              onClick={() => onToggleStudyDay(selectedKey)}
              className={`${button} min-h-10 px-3 text-xs ${
                selectedStudied
                  ? 'border border-[#b7e4cc] bg-mint text-[#166534] hover:bg-[#cdeee0]'
                  : 'border border-line bg-white text-ink hover:bg-paper'
              }`}
            >
              {selectedStudied && <Icon name="check" size={14} />}
              {selectedStudied ? 'Studied' : 'Mark studied'}
            </button>
          </div>

          {selectedIsExam && (
            <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#991B1B]">
              <Icon name="bolt" size={16} />
              <span>{exam} exam date (from Smart Hub)</span>
            </div>
          )}

          <div className="space-y-2">
            {selectedEvents.length > 0 ? (
              selectedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-2 rounded-xl border border-line bg-paper/55 px-3 py-2"
                >
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${typeMeta[ev.type].badge}`}>
                    {typeMeta[ev.type].label}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{ev.title}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${ev.title}`}
                    onClick={() => removeEvent(ev.id)}
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-[#FEF2F2] hover:text-[#922d2d]"
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-line px-4 py-4 text-center text-sm text-muted">
                No notes or tests on this day.
              </p>
            )}
          </div>

          <form onSubmit={addEvent} className="space-y-3 border-t border-line/80 pt-4">
            <label htmlFor="calendar-event-title" className="block text-xs font-bold tracking-[0.06em] text-muted uppercase">
              Add to this day
            </label>
            <input
              id="calendar-event-title"
              type="text"
              maxLength={60}
              placeholder="e.g. Physics mock test"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-line bg-pane px-3 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label="Event type" className="inline-flex rounded-xl border border-line bg-paper p-1">
                {(['study', 'test', 'exam'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={eventType === type}
                    onClick={() => setEventType(type)}
                    className={`min-h-8 rounded-lg px-3 text-xs font-bold transition-colors ${
                      eventType === type ? 'bg-white text-deep shadow-xs' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {typeMeta[type].label}
                  </button>
                ))}
              </div>
              <button type="submit" className={`${primary} min-h-10 px-4 text-xs`}>
                <Icon name="plus" size={14} /> Add
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}
