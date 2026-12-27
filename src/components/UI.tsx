import type { ReactNode } from 'react'
import { dateKey, lastSevenDays, type TestScore } from '../data/syllabus'
import { Icon, RealisticFlame, type IconName } from './Icons'

export const card =
  'rounded-2xl border border-line/90 bg-white shadow-[0_1px_2px_rgba(11,21,56,0.03),0_8px_24px_-20px_rgba(11,21,56,0.12)]'
export const button =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold'
export const outline = `${button} border border-line bg-white text-ink hover:bg-paper`
export const primary = `${button} border-b-2 border-deep bg-primary px-6 text-white hover:bg-deep`
export const label = 'text-xs leading-4 font-semibold tracking-[0.02em] text-muted'

const metricTones = {
  peach: 'bg-tint text-deep',
  green: 'bg-mint text-[#166534]',
  sand: 'bg-[#E8EFFB] text-[#28426E]',
} as const

export type MetricTone = keyof typeof metricTones

export function SectionHeading({
  kicker,
  title,
  children,
}: {
  kicker: string
  title: string
  children: ReactNode
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-[11px] leading-4 font-bold tracking-[.14em] text-accent uppercase">
        <span className="h-0.5 w-4 rounded bg-accent" />
        {kicker}
      </div>
      <h1 className="text-[32px] leading-[1.15] font-extrabold tracking-[-.03em] text-ink sm:text-[40px]">{title}</h1>
      <p className="mt-2 max-w-[52ch] text-sm leading-6 text-muted sm:text-[15px]">{children}</p>
    </div>
  )
}

export function Metric({
  icon,
  caption,
  value,
  detail,
  tone,
}: {
  icon: IconName
  caption: string
  value: ReactNode
  detail: string
  tone: MetricTone
}) {
  return (
    <div className={`${card} flex items-start gap-4 p-4 sm:p-6`}>
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-xl ${
          icon === 'flame' ? 'bg-linear-to-br from-[#FFF7ED] to-[#FFEDD5] ring-1 ring-[#FED7AA]' : metricTones[tone]
        }`}
      >
        {icon === 'flame' ? <RealisticFlame size={24} /> : <Icon name={icon} size={22} />}
      </span>
      <div className="min-w-0">
        <div className="text-[11px] leading-4 font-bold tracking-[0.08em] text-muted uppercase">{caption}</div>
        <div className="mt-2 text-[28px] leading-8 font-extrabold tracking-[-.03em] text-ink tabular-nums sm:text-[32px] sm:leading-9">
          {value}
        </div>
        <div className="mt-1 text-xs leading-4 font-medium text-muted">{detail}</div>
      </div>
    </div>
  )
}

export function ProgressRing({
  percent,
  size = 64,
  stroke = 6,
  children,
  labelText,
}: {
  percent: number
  size?: number
  stroke?: number
  children?: ReactNode
  labelText: string
}) {
  const clamped = Math.max(0, Math.min(100, percent))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <div
      role="progressbar"
      aria-label={labelText}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg aria-hidden="true" width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-tint)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <span className="absolute text-sm font-bold tabular-nums text-ink">{children ?? `${clamped}%`}</span>
    </div>
  )
}

export function Mastery({ score }: { score?: TestScore }) {
  if (!score || score.value < 0) {
    return (
      <span
        className="inline-flex min-w-13 justify-center rounded-full bg-[#f3f2f1] px-2.5 py-1 text-xs font-semibold text-muted"
        aria-label="Not tested"
      >
        —
      </span>
    )
  }
  const style =
    score.value >= 75
      ? 'bg-mint text-[#166534]'
      : score.value >= 60
        ? 'bg-[#f9ecd3] text-[#775110]'
        : 'bg-[#fce8df] text-[#993719]'
  return (
    <span className={`inline-flex min-w-13 justify-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${style}`}>
      {score.label}
    </span>
  )
}

export function Tick({ checked }: { checked: boolean }) {
  return (
    <span
      className={`grid size-[21px] shrink-0 place-items-center rounded-[6px] border transition-colors ${
        checked ? 'border-[#16A34A] bg-mint text-[#166534]' : 'border-[#8B849F] bg-white'
      }`}
    >
      {checked && <Icon name="check" size={14} className="animate-pop" />}
    </span>
  )
}

export function StreakPill({ days }: { days: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#FED7AA] bg-linear-to-r from-[#FFF7ED] to-[#FEF3C7] px-3 py-1.5 text-sm font-bold text-[#9A3412] shadow-[0_2px_10px_-4px_rgba(234,88,12,0.35)] tabular-nums">
      <RealisticFlame size={17} />
      {days}d streak
    </span>
  )
}

export function Week({ study, stamps = false }: { study: readonly string[]; stamps?: boolean }) {
  const days = lastSevenDays()
  const today = dateKey(days[days.length - 1])
  const count = days.filter((day) => study.includes(dateKey(day))).length

  return (
    <section className={`${card} p-4 sm:p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg leading-6 font-bold tracking-[-.02em]">{stamps ? 'Study stamps' : 'Weekly consistency'}</h2>
        {stamps ? (
          <span className="flex items-center gap-2 rounded-full bg-[#eaf1f7] px-3 py-1 text-xs leading-4 font-semibold text-[#315571]">
            <Icon name="freeze" size={14} />1 freeze pass left
          </span>
        ) : (
          <span className={`${label} tabular-nums`}>{count} of 7 days</span>
        )}
      </div>
      <p className="mt-1 text-sm leading-5 text-muted">Last 7 days, ending today.</p>
      <ul
        aria-label="Last 7 days of study"
        className="mt-4 grid grid-cols-7 gap-2 rounded-xl border border-line bg-paper p-2"
      >
        {days.map((day) => {
          const key = dateKey(day)
          const done = study.includes(key)
          const isToday = key === today
          const weekday = day.toLocaleDateString(undefined, { weekday: 'long' })
          const dateText = day.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
          const status = done ? 'complete' : isToday ? 'in progress today' : 'not complete'

          return (
            <li
              key={key}
              className={`flex min-w-0 flex-col items-center gap-1.5 rounded-[9px] px-0.5 py-2.5 text-xs font-semibold sm:text-sm ${
                done
                  ? 'bg-tint text-deep'
                  : isToday
                    ? 'bg-white text-ink ring-1 ring-accent/45'
                    : 'bg-white text-muted'
              }`}
            >
              <span className="sr-only">{`${weekday}, ${dateText}: ${status}`}</span>
              <span aria-hidden="true" className={stamps ? 'max-[380px]:hidden' : undefined}>
                {stamps ? weekday.slice(0, 3) : weekday[0]}
              </span>
              {stamps && (
                <span aria-hidden="true" className="hidden max-[380px]:inline">
                  {weekday[0]}
                </span>
              )}
              <span
                aria-hidden="true"
                className={`grid size-6 place-items-center rounded-full ${
                  done
                    ? 'bg-accent text-white shadow-[0_3px_8px_-3px_rgba(103,81,180,0.8)]'
                    : isToday
                      ? 'border-[1.5px] border-dashed border-accent bg-tint/40'
                      : 'border border-dashed border-[#8B849F]'
                }`}
              >
                {done && <Icon name="check" size={14} />}
              </span>
              <span aria-hidden="true" className={`text-[10px] leading-none font-bold ${isToday ? 'text-deep' : 'text-transparent'}`}>
                Today
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default Week
