import { HeroArt, Icon, RealisticFlame } from '../components/Icons'
import { card, Mastery, Metric, outline, SectionHeading, Tick } from '../components/UI'
import {
  chapterFilters,
  deriveSmartInsight,
  steps,
  type Chapter,
  type ChapterFilter,
  type Exam,
  type Subject,
  type SubjectProgress,
} from '../data/syllabus'

export default function TrackerView({
  exam,
  subjectList,
  activeSubject,
  examPercent,
  streak,
  progress,
  filter,
  onSelectSubject,
  onFilterChange,
  hasStep,
  chapterCount,
  onToggleStep,
  onOpenProgress,
}: {
  exam: Exam
  subjectList: readonly Subject[]
  activeSubject: Subject
  examPercent: number
  streak: number
  progress: SubjectProgress
  filter: ChapterFilter
  onSelectSubject: (subject: Subject) => void
  onFilterChange: (filter: ChapterFilter) => void
  hasStep: (onSubject: Subject, chapter: Chapter, stepIndex: number) => boolean
  chapterCount: (onSubject: Subject, chapter: Chapter) => number
  onToggleStep: (chapter: Chapter, stepIndex: number) => void
  onOpenProgress: () => void
}) {
  const visible = progress.chapters.filter(
    (chapter) =>
      filter === 'All chapters' ||
      (filter === 'Completed'
        ? chapterCount(activeSubject, chapter) === steps.length
        : chapterCount(activeSubject, chapter) < steps.length),
  )

  const insight = deriveSmartInsight(activeSubject, progress, hasStep, chapterCount)

  return (
    <div className="mx-auto max-w-[1024px] space-y-8">
      <div className="flex items-center justify-between gap-6">
        <SectionHeading kicker="Checklist" title={activeSubject}>
          Track each chapter step and test score.
        </SectionHeading>
        <div className="hidden w-[184px] shrink-0 lg:block">
          <HeroArt />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Subject"
          className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white p-1"
        >
          {subjectList.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={activeSubject === name}
              onClick={() => onSelectSubject(name)}
              className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors ${
                activeSubject === name ? 'bg-tint text-deep' : 'text-muted hover:bg-paper hover:text-ink'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <span
          aria-label={`${streak} day study streak`}
          className="inline-flex h-8 items-center gap-2 rounded-full border border-[#FED7AA] bg-linear-to-r from-[#FFF7ED] to-[#FEF3C7] px-3 text-xs font-bold text-[#9A3412] tabular-nums"
        >
          <RealisticFlame size={14} />
          {streak}d streak
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        <Metric
          icon="book"
          caption="Chapters"
          value={progress.chapters.length}
          detail={`In ${activeSubject}`}
          tone="peach"
        />
        <Metric
          icon="clipboard"
          caption="Completed"
          value={
            <>
              {progress.completedChapters}
              <span className="text-base font-medium text-muted"> / {progress.chapters.length}</span>
            </>
          }
          detail="All 5 steps done"
          tone="green"
        />
        <Metric
          icon="target"
          caption="Progress"
          value={`${progress.percent}%`}
          detail={`${progress.completedSteps}/${progress.totalSteps} steps (${exam}: ${examPercent}%)`}
          tone="sand"
        />
      </div>

      <section className={`${card} overflow-hidden`} aria-labelledby="chapter-title">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
          <div>
            <h2 id="chapter-title" className="text-xl leading-7 font-bold tracking-[-.02em] text-ink">
              Chapter checklist
            </h2>
            <p className="mt-1 text-sm leading-5 text-muted">Check off your study steps and review your test scores.</p>
          </div>
          <div
            role="group"
            aria-label="Filter chapters"
            className="inline-flex shrink-0 flex-wrap items-center gap-1 rounded-[10px] border border-line bg-paper p-1"
          >
            {chapterFilters.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={filter === option}
                onClick={() => onFilterChange(option)}
                className={`min-h-8 rounded-[7px] px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  filter === option ? 'bg-white text-deep shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                {option === 'All chapters' ? 'All' : option}
              </button>
            ))}
          </div>
        </div>

        <div key={activeSubject} className="divide-y divide-line border-y border-line bg-paper/60 md:hidden">
          {visible.map((chapter) => {
            const done = chapterCount(activeSubject, chapter)
            const pct = Math.round((done / steps.length) * 100)
            return (
              <details key={chapter.name} className="group">
                <summary className="flex min-h-15 list-none items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold focus-visible:-outline-offset-2">
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{chapter.name}</div>
                    <div className="mt-1.5 h-1.5 w-full max-w-[160px] overflow-hidden rounded-full bg-tint">
                      <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <span className="flex shrink-0 items-center gap-2 text-deep tabular-nums">
                    {done}/{steps.length}
                    <Icon name="down" size={16} className="transition-transform group-open:rotate-180" />
                  </span>
                </summary>
                <div className="animate-rise px-4 pb-4">
                  <div className="grid grid-cols-2 gap-2">
                    {steps.map((step, i) => (
                      <button
                        key={step}
                        type="button"
                        aria-pressed={hasStep(activeSubject, chapter, i)}
                        onClick={() => onToggleStep(chapter, i)}
                        className="flex min-h-12 items-center gap-2 rounded-[10px] border border-line bg-white px-2.5 text-left text-sm font-semibold hover:bg-tint"
                      >
                        <Tick checked={hasStep(activeSubject, chapter, i)} />
                        {step}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
                    <span className="flex items-center gap-2">
                      Test 1 <Mastery score={chapter.tests?.[0]} />
                    </span>
                    <span className="flex items-center gap-2">
                      Test 2 <Mastery score={chapter.tests?.[1]} />
                    </span>
                  </div>
                </div>
              </details>
            )
          })}
          {!visible.length && (
            <div className="flex flex-col items-center gap-2 p-6 text-center text-sm text-muted">
              <p>{`No chapters match "${filter}".`}</p>
              <button type="button" className={outline} onClick={() => onFilterChange('All chapters')}>
                Show all chapters
              </button>
            </div>
          )}
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-label="Chapter checklist table, scroll for all study steps"
          className="hidden overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-deep md:block"
        >
          <table className="w-full min-w-[590px] border-collapse text-sm">
            <thead className="border-y border-line bg-paper text-muted">
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-[1] w-[26%] min-w-36 bg-paper py-3 pr-2.5 pl-5 text-left font-semibold"
                >
                  Chapter
                </th>
                {steps.map((name) => (
                  <th scope="col" key={name} className="px-1 py-3 text-center text-xs font-semibold lg:px-2 lg:text-sm">
                    {name}
                  </th>
                ))}
                <th scope="col" className="px-1.5 py-3 text-center text-xs font-semibold whitespace-nowrap lg:px-2 lg:text-sm">
                  Test 1
                </th>
                <th scope="col" className="px-1.5 py-3 pr-5 text-center text-xs font-semibold whitespace-nowrap lg:px-2 lg:text-sm">
                  Test 2
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((chapter) => {
                const done = chapterCount(activeSubject, chapter)
                const pct = Math.round((done / steps.length) * 100)
                return (
                  <tr key={chapter.name} className="group border-b border-line transition-colors hover:bg-[#FAF8FD]">
                    <th
                      scope="row"
                      className="sticky left-0 z-[1] bg-white py-3 pr-3 pl-5 text-left leading-5 font-semibold group-hover:bg-[#FAF8FD]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span>{chapter.name}</span>
                        <span className="text-xs font-semibold tabular-nums text-muted">
                          {done}/{steps.length}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-tint">
                        <div
                          className="h-full rounded-full bg-accent transition-[width] duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </th>
                    {steps.map((step, i) => {
                      const checked = hasStep(activeSubject, chapter, i)
                      return (
                        <td key={step} className="p-0 text-center">
                          <button
                            type="button"
                            aria-label={`${chapter.name}: ${step}`}
                            aria-pressed={checked}
                            onClick={() => onToggleStep(chapter, i)}
                            className="mx-auto grid size-11 place-items-center rounded-[9px] hover:bg-mint/50"
                          >
                            <Tick checked={checked} />
                          </button>
                        </td>
                      )
                    })}
                    <td className="px-1 text-center">
                      <Mastery score={chapter.tests?.[0]} />
                    </td>
                    <td className="px-1 pr-5 text-center">
                      <Mastery score={chapter.tests?.[1]} />
                    </td>
                  </tr>
                )
              })}
              {!visible.length && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted">
                    <p className="mb-3">{`No chapters match "${filter}".`}</p>
                    <button type="button" className={outline} onClick={() => onFilterChange('All chapters')}>
                      Show all chapters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 text-xs font-medium text-muted sm:px-5 sm:text-sm">
          <span>
            Showing {visible.length} of {progress.chapters.length} chapters
          </span>
          <span className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#16A34A]" /> Strong (75%+)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#bd842d]" /> Developing
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#d9532f]" /> Needs review
            </span>
          </span>
        </div>
      </section>

      <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-tint-strong bg-linear-to-r from-tint to-[#F3EFFC] p-3.5 sm:px-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-white text-deep shadow-xs">
          <Icon name="spark" size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold tracking-[0.06em] text-deep">SMART INSIGHT</div>
          <p className="mt-0.5 text-sm leading-5 text-ink">
            <strong>{insight.headline}</strong> {insight.body}
          </p>
        </div>
        <button
          type="button"
          aria-label="Open progress"
          onClick={onOpenProgress}
          className="grid size-11 shrink-0 place-items-center rounded-[10px] text-deep hover:bg-tint-strong"
        >
          <Icon name="arrow" size={19} />
        </button>
      </div>
    </div>
  )
}
