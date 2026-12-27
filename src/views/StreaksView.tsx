import { useState } from 'react'
import { Icon, RealisticFlame } from '../components/Icons'
import Week, { button, card, SectionHeading } from '../components/UI'
import { defaultDistractionPledge, type DistractionStatus } from '../data/syllabus'
import AdvancementsSection from './AdvancementsSection'

export default function StreaksView({
  isSignedIn,
  study,
  streak,
  completedChapters,
  examPercent,
  completedTasksToday,
  totalTasksToday,
  distraction,
  distractionPledge,
  onSetDistraction,
  onSavePledge,
}: {
  isSignedIn: boolean
  study: readonly string[]
  streak: number
  completedChapters: number
  examPercent: number
  completedTasksToday: number
  totalTasksToday: number
  distraction: DistractionStatus
  distractionPledge: string
  onSetDistraction: (status: DistractionStatus) => void
  onSavePledge: (text: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(distractionPledge)

  return (
    <div className="mx-auto max-w-[896px] space-y-8">
      <SectionHeading kicker="Accountability" title="Study streaks">
        Make showing up a habit.
      </SectionHeading>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="grid gap-6">
          <Week study={study} stamps />
          <section className={`${card} flex flex-col items-center bg-linear-to-b from-white via-[#FFFDFB] to-[#FFF7ED] p-6 text-center`}>
            <div className="relative grid size-40 place-items-center rounded-full border border-[#FED7AA] bg-[radial-gradient(circle,rgba(251,146,60,0.16)_0%,transparent_68%)] before:absolute before:inset-2.5 before:rounded-full before:border before:border-dashed before:border-[#FB923C]/55 after:absolute after:inset-5 after:rounded-full after:border after:border-[#FDBA74]/60">
              <div className="relative z-[1] grid size-[96px] animate-pop place-items-center rounded-[32px] border border-[#7C2D12] border-b-4 bg-linear-to-b from-[#2B1218] via-[#451714] to-[#6B2314] shadow-[0_18px_36px_-10px_rgba(234,88,12,0.55),inset_0_1px_12px_rgba(251,146,60,0.22)]">
                <RealisticFlame size={62} embers />
              </div>
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-[-.025em] tabular-nums">{streak} day streak</h2>
            <p className="mt-1 text-sm text-muted">
              One day at a time. Finish your pledge or an Atlera session to keep the fire burning.
            </p>
          </section>
        </div>

        <section
          data-private="true"
          className="rounded-2xl border border-[#FECACA] bg-linear-to-b from-[#FEF2F2] to-[#FFF7F7] p-5 shadow-[0_1px_2px_rgba(146,45,45,0.05),0_8px_24px_-18px_rgba(146,45,45,0.2)] sm:p-6"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="inline-grid size-10 place-items-center rounded-[11px] bg-[#fee2e2] text-[#922d2d]">
              <Icon name="bolt" size={20} />
            </span>
            {!editing && (
              <button
                type="button"
                aria-label="Edit distraction pledge"
                onClick={() => {
                  setDraft(distractionPledge)
                  setEditing(true)
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#f5c7c7] bg-white/80 px-2.5 text-xs font-semibold text-[#852b2b] hover:bg-white"
              >
                <Icon name="edit" size={13} /> Edit
              </button>
            )}
          </div>
          <h2 className="mt-3 text-xl font-bold tracking-[-.02em] text-[#5c1d1d]">My Enemy</h2>
          <p className="mt-1 text-sm text-[#734343]">Your distraction pledge for today</p>

          {editing ? (
            <form
              className="mt-4 space-y-2"
              onSubmit={(e) => {
                e.preventDefault()
                const cleaned = draft.trim() || defaultDistractionPledge
                onSavePledge(cleaned.toUpperCase())
                setEditing(false)
              }}
            >
              <label className="sr-only" htmlFor="pledge-input">
                Your distraction pledge
              </label>
              <input
                id="pledge-input"
                type="text"
                maxLength={80}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="w-full rounded-[10px] border border-[#f2b8b8] bg-white px-3 py-2.5 text-sm font-bold tracking-wide text-[#922d2d]"
              />
              <div className="flex gap-2">
                <button type="submit" className={`${button} min-h-10 bg-[#922d2d] text-white hover:bg-[#772424]`}>
                  Save pledge
                </button>
                <button
                  type="button"
                  className={`${button} min-h-10 border border-[#e8b1b1] bg-white text-[#734343]`}
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-4 rounded-[11px] border border-[#FECACA] bg-white px-3.5 py-3 text-sm font-bold tracking-wide text-[#922d2d]">
              {distractionPledge}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={distraction === 'avoided'}
              onClick={() => onSetDistraction(distraction === 'avoided' ? null : 'avoided')}
              className={`${button} border-b-[3px] border-[#14532d] bg-[#16713a] text-white hover:bg-[#145e33]`}
            >
              <Icon name="check" size={17} /> I avoided it today
            </button>
            <button
              type="button"
              aria-pressed={distraction === 'slipped'}
              onClick={() => onSetDistraction(distraction === 'slipped' ? null : 'slipped')}
              className={`${button} border border-[#e8b1b1] bg-white/70 text-[#852b2b] hover:bg-[#fee2e2]`}
            >
              I slipped
            </button>
          </div>

          <p role="status" className="mt-3 text-sm font-medium text-[#734343]">
            {distraction === 'avoided'
              ? "Pledge kept. That's a win for today."
              : distraction === 'slipped'
                ? "A slip doesn't erase your work. Start fresh with your next study block."
                : 'Check in honestly with yourself.'}
          </p>
        </section>
      </div>

      <AdvancementsSection
        isSignedIn={isSignedIn}
        streak={streak}
        studiedDaysCount={study.length}
        completedChapters={completedChapters}
        examPercent={examPercent}
        completedTasksToday={completedTasksToday}
        totalTasksToday={totalTasksToday}
        avoidedDistraction={distraction === 'avoided'}
      />
    </div>
  )
}
