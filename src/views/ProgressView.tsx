import { Icon } from '../components/Icons'
import Week, { card, Metric, outline, primary, ProgressRing, SectionHeading } from '../components/UI'
import type { ProgressSnapshot } from '../data/progress'
import type { Subject } from '../data/syllabus'

export default function ProgressView({
  snapshot,
  study,
  onMakeProgress,
  onOpenTasklist,
  onOpenSubject,
}: {
  snapshot: ProgressSnapshot
  study: readonly string[]
  onMakeProgress: () => void
  onOpenTasklist: () => void
  onOpenSubject: (subject: Subject) => void
}) {
  const {
    exam,
    examCompletedSteps,
    examTotalSteps,
    examPercent,
    subjects,
    weakestSubject,
    tasks,
    focusMinutes,
    streak,
  } = snapshot

  return (
    <div className="mx-auto max-w-[928px] space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading kicker="Progress" title="Your progress">
          See where you stand, then jump to your checklist or tasklist.
        </SectionHeading>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onMakeProgress} className={primary}>
            Make your progress <Icon name="arrow" size={18} />
          </button>
          <button type="button" onClick={onOpenTasklist} className={outline}>
            Tasklist
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        <Metric
          icon="clock"
          caption="Focus time"
          value={`${focusMinutes} min`}
          detail="From Atlera sessions"
          tone="peach"
        />
        <Metric
          icon="clipboard"
          caption="Daily tasklist"
          value={`${tasks.completed} / ${tasks.total}`}
          detail={`${tasks.percent}% done today`}
          tone="green"
        />
        <Metric
          icon="flame"
          caption="Current streak"
          value={`${streak} days`}
          detail="Consecutive days"
          tone="sand"
        />
      </div>

      <section className={`${card} p-4 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/80 pb-6">
          <div>
            <h2 className="text-xl leading-7 font-bold tracking-[-.02em] text-ink">Syllabus by subject</h2>
            <p className="mt-1 text-sm leading-5 text-muted">Summary of your {exam} checklist.</p>
          </div>
          <div className="flex items-center gap-4">
            <ProgressRing percent={examPercent} size={56} stroke={6} labelText={`${exam} syllabus completion`} />
            <div className="text-xs leading-4">
              <div className="font-bold tracking-[0.06em] text-deep uppercase">{exam} overall</div>
              <div className="mt-1 text-muted tabular-nums">
                {examCompletedSteps}/{examTotalSteps} steps
              </div>
            </div>
          </div>
        </div>

        <div className="divide-y divide-line/70">
          {subjects.map((item) => (
            <div key={item.name} className="py-4">
              <div className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  className="min-h-8 rounded text-left text-sm leading-5 font-bold text-ink hover:text-deep hover:underline"
                  onClick={() => onOpenSubject(item.name)}
                >
                  {item.name}
                </button>
                <span className="text-xs leading-4 font-semibold tabular-nums text-muted">
                  {item.completedSteps}/{item.totalSteps} · {item.percent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${item.name} completion`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={item.percent}
                className="mt-2 h-2 overflow-hidden rounded-full bg-tint"
              >
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-500"
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {weakestSubject && weakestSubject.percent < 100 ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-line/80 pt-4">
            <p className="text-sm leading-5 text-muted">
              Next focus: <strong className="text-ink">{weakestSubject.name}</strong> ({weakestSubject.percent}%)
            </p>
            <button
              type="button"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-deep hover:underline"
              onClick={() => onOpenSubject(weakestSubject.name)}
            >
              Open checklist <Icon name="arrow" size={16} />
            </button>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-line/80 pt-4">
            <p className="text-sm leading-5 text-muted">All subjects complete.</p>
            <button
              type="button"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-deep hover:underline"
              onClick={onOpenTasklist}
            >
              Open tasklist <Icon name="arrow" size={16} />
            </button>
          </div>
        )}
      </section>

      <Week study={study} />
    </div>
  )
}
