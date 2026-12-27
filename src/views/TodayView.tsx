import type { RefObject } from 'react'
import { Icon } from '../components/Icons'
import { card, primary, SectionHeading, Tick } from '../components/UI'
import { tasks } from '../data/syllabus'

export default function TodayView({
  greetingName,
  dateLabel,
  pledge,
  timerTriggerRef,
  onToggleTask,
  onStartTimer,
}: {
  greetingName: string
  dateLabel: string
  pledge: readonly [boolean, boolean, boolean]
  timerTriggerRef: RefObject<HTMLButtonElement | null>
  onToggleTask: (index: number) => void
  onStartTimer: (taskIndex: number, minutes: number) => void
}) {
  const taskCount = pledge.filter(Boolean).length
  const pledgePercent = Math.round((taskCount / tasks.length) * 100)
  const nextTask = pledge.findIndex((done) => !done)

  return (
    <div className="mx-auto max-w-[600px] space-y-8">
      <SectionHeading kicker={dateLabel.toUpperCase()} title={`Hi, ${greetingName}`}>
        {"Today's tasklist."}
      </SectionHeading>

      <section className={`${card} p-4 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl leading-7 font-bold tracking-[-.02em] text-ink">Tasklist</h2>
            <p className="mt-1 text-sm leading-5 text-muted">Check off each task as you finish it.</p>
          </div>
          <span className="rounded-full bg-mint px-3 py-1 text-xs leading-4 font-bold text-[#166534] tabular-nums">
            {taskCount}/{tasks.length} done
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Tasklist completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pledgePercent}
          className="mt-4 h-2 overflow-hidden rounded-full bg-tint"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-400"
            style={{ width: `${pledgePercent}%` }}
          />
        </div>

        <div className="my-6 divide-y divide-line border-y border-line">
          {tasks.map((task, i) => (
            <div key={task.name} className="flex items-center gap-2 py-2">
              <button
                type="button"
                aria-pressed={pledge[i]}
                onClick={() => onToggleTask(i)}
                className="flex min-h-12 min-w-0 flex-1 items-center gap-4 rounded-xl px-2 text-left hover:bg-paper"
              >
                <Tick checked={pledge[i]} />
                <span className={`flex-1 text-sm leading-5 font-semibold ${pledge[i] ? 'text-muted line-through' : 'text-ink'}`}>
                  {task.name}
                </span>
                <span className="shrink-0 rounded-full bg-paper px-3 py-1 text-xs leading-4 font-semibold text-muted tabular-nums">
                  {task.minutes}m
                </span>
              </button>
              <button
                type="button"
                aria-label={`Open ${task.minutes}-minute session for ${task.name} in Atlera`}
                onClick={() => onStartTimer(i, task.minutes)}
                className="grid size-12 shrink-0 place-items-center rounded-xl text-deep hover:bg-tint"
              >
                <Icon name="play" size={16} />
              </button>
            </div>
          ))}
        </div>

        <button
          ref={timerTriggerRef}
          type="button"
          onClick={() => onStartTimer(nextTask, tasks[nextTask]?.minutes ?? 25)}
          className={`${primary} w-full`}
        >
          <Icon name="play" size={18} /> Open in Atlera
        </button>
      </section>
    </div>
  )
}
