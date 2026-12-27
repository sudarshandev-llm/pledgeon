import { useEffect, useRef, useState } from 'react'
import { examNames, exams, examSubjects, type Exam } from '../data/syllabus'
import { Icon, Logo } from './Icons'
import { button, card, primary } from './UI'

export default function Setup({
  exam,
  onSave,
  onBack,
  onResetDemo,
}: {
  exam: Exam
  onSave: (exam: Exam) => void
  onBack: () => void
  onResetDemo: () => void
}) {
  const [chosen, setChosen] = useState<Exam>(exam)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [])

  return (
    <main className="pledgeon-canvas grid min-h-dvh place-items-center bg-paper px-4 py-10">
      <div className={`${card} w-full max-w-[500px] animate-rise p-6 text-center sm:p-10`}>
        <div className="mb-5 flex justify-center">
          <Logo large />
        </div>
        <div className="text-xs font-bold tracking-[.15em] text-deep">WELCOME TO PLEDGEON</div>
        <h1 ref={heading} tabIndex={-1} className="mt-2 text-3xl font-bold tracking-[-.025em] outline-none">
          Set your study goal
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Choose the exam you&apos;re preparing for. Pledgeon tailors your syllabus tracker and progress view to match.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSave(chosen)
          }}
        >
          <fieldset className="my-6">
            <legend className="mb-2.5 w-full text-left text-sm font-semibold">Your exam</legend>
            <div className="grid grid-cols-3 gap-2">
              {exams.map((item) => (
                <label
                  key={item}
                  className={`flex min-h-12 cursor-pointer touch-manipulation items-center justify-center rounded-xl border-[1.5px] px-2 text-sm font-bold transition-colors focus-within:ring-2 focus-within:ring-deep focus-within:ring-offset-2 ${
                    chosen === item
                      ? 'border-accent bg-tint text-deep shadow-[0_2px_10px_-4px_rgba(103,81,180,0.45)]'
                      : 'border-line bg-white hover:border-tint-strong hover:bg-paper'
                  }`}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="exam"
                    value={item}
                    checked={chosen === item}
                    onChange={() => setChosen(item)}
                  />
                  {item}
                </label>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-line bg-paper px-3.5 py-3 text-left">
              <div className="text-sm font-bold text-ink">{examNames[chosen]}</div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {examSubjects[chosen].map((subj) => (
                  <span key={subj} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-deep ring-1 ring-line">
                    {subj}
                  </span>
                ))}
              </div>
            </div>
          </fieldset>

          <button className={`${primary} w-full`} type="submit">
            Continue to study space <Icon name="arrow" size={17} />
          </button>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button className={`${button} text-muted hover:bg-paper`} type="button" onClick={onBack}>
              Back to study space
            </button>
            <button
              className={`${button} text-xs text-muted hover:bg-[#FEF2F2] hover:text-[#922d2d]`}
              type="button"
              onClick={onResetDemo}
            >
              <Icon name="reset" size={14} /> Reset progress
            </button>
          </div>
          <p className="mt-4 text-xs font-medium text-muted">
            © 2026 Pledgeon · Production by <strong className="text-ink">Team Alum</strong>
          </p>
        </form>
      </div>
    </main>
  )
}
