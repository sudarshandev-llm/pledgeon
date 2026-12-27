import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Icon } from '../components/Icons'
import { button, card, outline, primary, SectionHeading } from '../components/UI'
import {
  createId,
  formatClockShort,
  formatDuration,
  generateSmartPlan,
  minutesUntil,
  seedTopicsFromExam,
  toLocalDateTimeInput,
  tomorrowAt,
  type Confidence,
  type Importance,
  type PlanTopic,
  type SmartPlanState,
} from '../data/smartPlan'
import { examSubjects, type Exam } from '../data/syllabus'

const timePresets = [
  { label: '2h Sprint', minutes: 120 },
  { label: '4h Focus', minutes: 240 },
  { label: '6h Deep Day', minutes: 360 },
] as const

const importanceMeta: Record<Importance, { label: string; short: string; style: string }> = {
  high: { label: 'High', short: 'High', style: 'bg-[#fce8df] text-[#993719] border-[#f4c6b5]' },
  medium: { label: 'Medium', short: 'Med', style: 'bg-[#f9ecd3] text-[#775110] border-[#e8d2a8]' },
  low: { label: 'Low', short: 'Low', style: 'bg-[#f3f2f1] text-muted border-line' },
}

const confidenceMeta: Record<Confidence, { label: string; style: string }> = {
  weak: { label: 'Weak', style: 'bg-[#FEF2F2] text-[#922d2d] border-[#FECACA]' },
  okay: { label: 'Okay', style: 'bg-tint/60 text-deep border-tint-strong' },
  strong: { label: 'Strong', style: 'bg-mint text-[#166534] border-[#b7e4cc]' },
}

const verdictStyles = {
  comfortable: 'border-[#b7e4cc] bg-mint/70 text-[#166534]',
  tight: 'border-[#e8d2a8] bg-[#f9ecd3]/80 text-[#775110]',
  crunch: 'border-[#FECACA] bg-[#FEF2F2] text-[#922d2d]',
} as const

export default function SmartHubView({
  exam,
  plan,
  onChange,
  onStartTopic,
}: {
  exam: Exam
  plan: SmartPlanState
  onChange: (next: SmartPlanState) => void
  onStartTopic: (topicId: string, label: string, minutes: number) => void
}) {
  const subjectSuggestions = examSubjects[exam]
  const [quickSubject, setQuickSubject] = useState<string>(subjectSuggestions[0])
  const [quickTopic, setQuickTopic] = useState('')
  const [quickImportance, setQuickImportance] = useState<Importance>('high')
  const [now, setNow] = useState(() => new Date())
  const topicInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(id)
  }, [])

  const generated = useMemo(() => generateSmartPlan(plan, now), [plan, now])

  const hours = Math.floor(plan.totalMinutes / 60)
  const mins = plan.totalMinutes % 60
  const distinctSubjects = new Set(plan.topics.map((row) => row.subject.trim()).filter(Boolean)).size
  const highCount = plan.topics.filter((row) => row.importance === 'high').length
  const doneCount = plan.topics.filter((row) => row.done).length
  const topItem = generated.items[0]

  const setDuration = (totalMinutes: number) => {
    onChange({ ...plan, totalMinutes: Math.max(15, Math.min(24 * 60, Math.round(totalMinutes))) })
  }

  const applyTomorrowNine = () => {
    const target = tomorrowAt(9, 0)
    const iso = toLocalDateTimeInput(target)
    const diff = minutesUntil(iso)
    onChange({
      ...plan,
      examTimeISO: iso,
      totalMinutes: diff ? Math.min(diff, 16 * 60) : 240,
    })
  }

  const handleExamDateChange = (iso: string) => {
    const diff = minutesUntil(iso)
    onChange({
      ...plan,
      examTimeISO: iso,
      totalMinutes: diff ? Math.min(diff, 16 * 60) : plan.totalMinutes,
    })
  }

  const handleQuickAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const topicText = quickTopic.trim()
    const subjectText = quickSubject.trim() || subjectSuggestions[0]
    if (!topicText) {
      topicInputRef.current?.focus()
      return
    }
    const newRow: PlanTopic = {
      id: createId(),
      subject: subjectText,
      topic: topicText,
      importance: quickImportance,
      confidence: quickImportance === 'high' ? 'weak' : 'okay',
      done: false,
    }
    onChange({ ...plan, topics: [...plan.topics, newRow] })
    setQuickTopic('')
    topicInputRef.current?.focus()
  }

  const updateRow = (id: string, patch: Partial<PlanTopic>) => {
    onChange({
      ...plan,
      topics: plan.topics.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    })
  }

  const deleteRow = (id: string) => {
    onChange({ ...plan, topics: plan.topics.filter((row) => row.id !== id) })
  }

  const addBlankRow = () => {
    onChange({
      ...plan,
      topics: [
        ...plan.topics,
        {
          id: createId(),
          subject: quickSubject.trim() || subjectSuggestions[0],
          topic: '',
          importance: 'medium',
          confidence: 'okay',
          done: false,
        },
      ],
    })
  }

  return (
    <div className="mx-auto max-w-[1040px] space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading kicker="Smart Hub" title="Quick exam plan">
          Set your time, list topics, and let Pledgeon split your minutes by priority.
        </SectionHeading>
        {topItem && (
          <button
            type="button"
            className={`${primary} shrink-0`}
            onClick={() => onStartTopic(topItem.id, `${topItem.subject}: ${topItem.topic}`, topItem.minutes)}
          >
            <Icon name="play" size={17} /> Open top topic in Atlera ({formatDuration(topItem.minutes)})
          </button>
        )}
      </div>

      {/* Step 1: Instant Time Setter */}
      <section className={`${card} p-5 sm:p-6`} aria-labelledby="time-setter-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="time-setter-title" className="text-lg font-bold tracking-[-.02em]">
              1. How much time do you have?
            </h2>
            <p className="mt-0.5 text-sm text-muted">Pick a preset, type hours/mins, or set your exam date &amp; time.</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              checked={plan.includeBreaks}
              onChange={(e) => onChange({ ...plan, includeBreaks: e.target.checked })}
              className="size-4 accent-accent"
            />
            Include 15% breaks
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {timePresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              aria-pressed={plan.totalMinutes === preset.minutes}
              onClick={() => setDuration(preset.minutes)}
              className={`min-h-10 rounded-full border px-3.5 text-xs font-bold transition-colors ${
                plan.totalMinutes === preset.minutes
                  ? 'border-accent bg-tint text-deep'
                  : 'border-line bg-white text-muted hover:border-tint-strong hover:text-ink'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={applyTomorrowNine}
            className="min-h-10 rounded-full border border-tint-strong bg-tint/55 px-3.5 text-xs font-bold text-deep hover:bg-tint"
          >
            Tomorrow 9 AM
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-[auto_auto_minmax(220px,1fr)] xl:grid-cols-[auto_auto_minmax(220px,1fr)_auto] xl:items-end">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">Hours</span>
            <input
              type="number"
              min={0}
              max={24}
              value={hours}
              onChange={(e) => setDuration((Number(e.target.value) || 0) * 60 + mins)}
              className="min-h-11 w-full rounded-[10px] border border-line bg-pane px-3 text-base font-bold tabular-nums focus:border-accent sm:text-sm lg:w-22"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-muted">Minutes</span>
            <input
              type="number"
              min={0}
              max={59}
              step={5}
              value={mins}
              onChange={(e) => setDuration(hours * 60 + (Number(e.target.value) || 0))}
              className="min-h-11 w-full rounded-[10px] border border-line bg-pane px-3 text-base font-bold tabular-nums focus:border-accent sm:text-sm lg:w-22"
            />
          </label>
          <label className="col-span-2 block min-w-0 lg:col-span-1">
            <span className="mb-1 block text-xs font-semibold whitespace-nowrap text-muted">Or exam date &amp; time</span>
            <input
              type="datetime-local"
              value={plan.examTimeISO ?? ''}
              onChange={(e) => handleExamDateChange(e.target.value)}
              className="min-h-11 w-full rounded-[10px] border border-line bg-pane px-3 text-base font-semibold text-ink focus:border-accent sm:text-sm"
            />
          </label>
          <div className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-tint-strong bg-tint/50 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap text-deep tabular-nums lg:col-span-3 xl:col-span-1">
            <span>Study {formatDuration(generated.studyMinutes)}</span>
            {generated.breakMinutes > 0 && <span className="text-muted">Breaks {formatDuration(generated.breakMinutes)}</span>}
            <span>Ends {formatClockShort(generated.finishTime)}</span>
          </div>
        </div>
      </section>

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.22fr)_minmax(0,0.9fr)]">
        {/* Step 2: Fast-fill List View */}
        <section className={`${card} min-w-0 overflow-hidden`} aria-labelledby="fast-list-title">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-4 sm:px-5">
            <div>
              <h2 id="fast-list-title" className="text-lg font-bold tracking-[-.02em]">
                2. Fast chapter &amp; topic list
              </h2>
              <p className="mt-0.5 text-xs font-medium text-muted tabular-nums">
                {distinctSubjects} subjects · {plan.topics.length} topics · {highCount} high priority · {doneCount} done
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                className={`${outline} min-h-9 px-2.5 text-xs`}
                onClick={() => onChange({ ...plan, topics: seedTopicsFromExam(exam) })}
              >
                Load {exam} template
              </button>
              <button type="button" className={`${outline} min-h-9 px-2.5 text-xs`} onClick={addBlankRow}>
                <Icon name="plus" size={13} /> Row
              </button>
              {doneCount > 0 && (
                <button
                  type="button"
                  className={`${outline} min-h-9 px-2.5 text-xs`}
                  onClick={() => onChange({ ...plan, topics: plan.topics.filter((row) => !row.done) })}
                >
                  Clear done
                </button>
              )}
            </div>
          </div>

          <datalist id="pledgeon-subject-suggestions">
            {subjectSuggestions.map((subj) => (
              <option key={subj} value={subj} />
            ))}
          </datalist>

          <form onSubmit={handleQuickAdd} className="space-y-2 border-b border-line bg-paper/70 p-3.5 sm:px-5">
            <div className="grid gap-2 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
              <input
                type="text"
                list="pledgeon-subject-suggestions"
                aria-label="Quick add subject"
                placeholder="Subject"
                value={quickSubject}
                onChange={(e) => setQuickSubject(e.target.value)}
                className="min-h-11 min-w-0 w-full rounded-[9px] border border-line bg-white px-3 text-base font-semibold focus:border-accent sm:min-h-10 sm:text-sm"
              />
              <input
                ref={topicInputRef}
                type="text"
                aria-label="Quick add chapter or topic"
                placeholder="Chapter / topic (press Enter to add)"
                value={quickTopic}
                onChange={(e) => setQuickTopic(e.target.value)}
                className="min-h-11 min-w-0 w-full rounded-[9px] border border-line bg-white px-3 text-base focus:border-accent sm:min-h-10 sm:text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold tracking-[0.04em] text-muted uppercase">Priority</span>
                <div role="group" aria-label="Importance" className="inline-flex rounded-[9px] border border-line bg-white p-0.5">
                  {(['high', 'medium', 'low'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      aria-pressed={quickImportance === level}
                      onClick={() => setQuickImportance(level)}
                      className={`min-h-8 rounded-[7px] px-2.5 text-xs font-bold transition-colors ${
                        quickImportance === level ? importanceMeta[level].style : 'text-muted hover:text-ink'
                      }`}
                    >
                      {importanceMeta[level].short}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className={`${primary} min-h-9 px-4 text-xs`}>
                <Icon name="plus" size={14} /> Add topic
              </button>
            </div>
          </form>

          <div className="divide-y divide-line">
            {plan.topics.map((row) => (
              <div
                key={row.id}
                className={`space-y-2 px-3.5 py-3 sm:px-5 ${row.done ? 'bg-paper/45 opacity-70' : 'bg-white'}`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={row.done}
                    aria-label={`Mark ${row.topic || 'topic'} done`}
                    onChange={(e) => updateRow(row.id, { done: e.target.checked })}
                    className="size-4 shrink-0 accent-accent"
                  />
                  <input
                    type="text"
                    list="pledgeon-subject-suggestions"
                    aria-label="Subject"
                    value={row.subject}
                    onChange={(e) => updateRow(row.id, { subject: e.target.value })}
                    className="min-h-9 w-28 shrink-0 rounded-lg border border-transparent bg-paper/75 px-2 text-xs font-bold text-deep hover:border-line focus:border-accent focus:bg-white sm:w-32"
                  />
                  <input
                    type="text"
                    aria-label="Topic"
                    placeholder="Topic name"
                    value={row.topic}
                    onChange={(e) => updateRow(row.id, { topic: e.target.value })}
                    className={`min-h-9 min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 text-sm font-semibold hover:border-line focus:border-accent focus:bg-pane ${
                      row.done ? 'text-muted line-through' : 'text-ink'
                    }`}
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${row.topic || 'topic'}`}
                    onClick={() => deleteRow(row.id)}
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-[#FEF2F2] hover:text-[#922d2d]"
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pl-6">
                  <div className="flex items-center gap-1">
                    <span className="mr-0.5 text-[10px] font-bold tracking-[0.04em] text-muted uppercase">Imp</span>
                    {(['high', 'medium', 'low'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={row.importance === level}
                        onClick={() => updateRow(row.id, { importance: level })}
                        className={`min-h-7 rounded-md border px-2 text-[11px] font-bold transition-colors ${
                          row.importance === level ? importanceMeta[level].style : 'border-transparent text-muted hover:bg-paper'
                        }`}
                      >
                        {importanceMeta[level].short}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="mr-0.5 text-[10px] font-bold tracking-[0.04em] text-muted uppercase">Feel</span>
                    {(['weak', 'okay', 'strong'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={row.confidence === level}
                        onClick={() => updateRow(row.id, { confidence: level })}
                        className={`min-h-7 rounded-md border px-2 text-[11px] font-bold transition-colors ${
                          row.confidence === level ? confidenceMeta[level].style : 'border-transparent text-muted hover:bg-paper'
                        }`}
                      >
                        {confidenceMeta[level].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            {plan.topics.length === 0 && (
              <div className="p-8 text-center text-sm text-muted">
                No topics added yet. Use the quick bar above or load the {exam} template.
              </div>
            )}
          </div>
        </section>

        {/* Step 3: Auto Evaluation + Allocation + Launch */}
        <div className="grid gap-4">
          <section className={`${card} p-5`} aria-labelledby="evaluation-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="evaluation-title" className="text-lg font-bold tracking-[-.02em]">
                3. Smart evaluation
              </h2>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${verdictStyles[generated.verdict]}`}
              >
                {generated.verdictLabel}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-ink">{generated.advice}</p>

            {generated.subjects.length > 0 && (
              <div className="mt-4 space-y-2.5 border-t border-line pt-4">
                <div className="text-xs font-bold tracking-[0.06em] text-muted">TIME BY SUBJECT</div>
                {generated.subjects.map((subj) => (
                  <div key={subj.subject}>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="truncate text-ink">
                        {subj.subject}{' '}
                        <span className="text-muted">({subj.topicCount} topics)</span>
                      </span>
                      <span className="shrink-0 tabular-nums text-deep">
                        {formatDuration(subj.minutes)} · {subj.percent}%
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-tint">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-accent to-deep transition-[width] duration-300"
                        style={{ width: `${subj.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={`${card} p-5`} aria-labelledby="queue-title">
            <div className="flex items-center justify-between gap-2">
              <h2 id="queue-title" className="text-lg font-bold tracking-[-.02em]">
                Smart start queue
              </h2>
              <span className="text-xs font-semibold text-muted tabular-nums">
                {generated.items.length} blocks
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {generated.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 rounded-xl border border-line bg-pane px-3 py-2.5"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-tint text-xs font-bold text-deep tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-ink">{item.topic}</div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted tabular-nums">
                      <span className="font-semibold text-deep">{item.subject}</span>
                      <span>·</span>
                      <span>
                        {formatClockShort(item.startTime)}–{formatClockShort(item.endTime)}
                      </span>
                      <span>·</span>
                      <span>{item.strategy}</span>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-ink ring-1 ring-line tabular-nums">
                    {formatDuration(item.minutes)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Open ${item.topic} in Atlera for ${item.minutes} minutes`}
                    onClick={() => onStartTopic(item.id, `${item.subject}: ${item.topic}`, item.minutes)}
                    className={`${button} min-h-9 px-2.5 text-xs bg-primary text-white hover:bg-deep`}
                  >
                    <Icon name="play" size={13} /> Start
                  </button>
                </div>
              ))}
              {generated.items.length === 0 && (
                <p className="py-4 text-center text-sm text-muted">Add topics to build your smart schedule.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
