import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import type { AuthUser } from '../data/auth'
import { examNames, exams, examSubjects, type Exam } from '../data/syllabus'
import { Icon } from './Icons'
import { button, card, outline, primary } from './UI'

export function GoogleMark({ size = 18 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.83Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.3V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.94-2.84 3.59-4.95 6.72-4.95Z"
      />
    </svg>
  )
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function GooglePickerModal({
  defaultExam,
  initialName = '',
  skipProfile = false,
  onSelect,
  onClose,
}: {
  defaultExam: Exam
  initialName?: string
  skipProfile?: boolean
  onSelect: (user: AuthUser, exam: Exam) => void
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState<1 | 2>(1)
  const [enterX, setEnterX] = useState(0)
  const [nameInput, setNameInput] = useState(initialName)
  const [emailInput, setEmailInput] = useState('')
  const [preferredExam, setPreferredExam] = useState<Exam>(defaultExam)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const el = dialogRef.current
    el?.showModal()
    return () => el?.close()
  }, [])

  const trimmedName = nameInput.trim()
  const displayFirst = trimmedName.split(/\s+/)[0] || 'there'

  const handleStepOne = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const cleanedEmail = emailInput.trim().toLowerCase()

    if (!skipProfile && trimmedName.length < 2) {
      setError('Please enter your name.')
      return
    }
    if (!emailPattern.test(cleanedEmail)) {
      setError('Enter a valid email address.')
      return
    }

    setError(null)
    if (skipProfile) {
      onSelect({ name: trimmedName || 'Student', email: cleanedEmail, isGuest: false }, preferredExam)
      return
    }
    setEnterX(16)
    setStep(2)
  }

  const handleStepTwo = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const cleanedEmail = emailInput.trim().toLowerCase()
    setError(null)
    onSelect({ name: trimmedName, email: cleanedEmail, isGuest: false }, preferredExam)
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="google-modal-title"
      className={`${card} fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm animate-rise overflow-y-auto p-6 text-left text-ink backdrop:bg-ink/45 backdrop:backdrop-blur-[2px]`}
    >
      <button
        type="button"
        aria-label="Close Google sign-in"
        onClick={onClose}
        className="absolute top-3 right-3 grid size-10 place-items-center rounded-xl text-muted hover:bg-paper hover:text-ink"
      >
        <Icon name="close" size={18} />
      </button>

      <div className="flex items-center gap-2.5 pr-8">
        <GoogleMark size={22} />
        <h2 id="google-modal-title" className="text-lg font-bold tracking-[-.02em]">
          Continue with Google
        </h2>
      </div>

      {!skipProfile && (
        <div className="mt-4 flex items-center gap-2" aria-label={`Step ${step} of 2`}>
          <div className="flex flex-1 gap-1.5">
            {[1, 2].map((index) => (
              <span
                key={index}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                  index <= step ? 'bg-accent' : 'bg-line'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-bold tracking-[0.04em] text-muted">Step {step} of 2</span>
        </div>
      )}

      {step === 1 ? (
        <form
          key="google-step-1"
          onSubmit={handleStepOne}
          noValidate
          style={{ '--enter-x': `${enterX}px` } as CSSProperties}
          className="mt-4 animate-glide space-y-3.5"
        >
          {skipProfile ? (
            <div className="flex items-center gap-2 rounded-xl border border-tint-strong bg-tint/60 px-3 py-2 text-xs font-semibold text-deep">
              <Icon name="user" size={14} />
              <span className="truncate">
                {displayFirst} · {preferredExam}
              </span>
            </div>
          ) : (
            <p className="text-xs leading-5 text-muted">
              Local sign-in until Supabase Google OAuth is connected. Let&apos;s set up your profile in 2 quick steps.
            </p>
          )}

          {!skipProfile && (
            <div>
              <label htmlFor="google-name" className="mb-1.5 block text-xs font-semibold text-ink">
                Your name
              </label>
              <input
                id="google-name"
                type="text"
                autoComplete="name"
                autoFocus
                placeholder="What should we call you?"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-line bg-pane px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:min-h-11 sm:text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="google-email" className="mb-1.5 block text-xs font-semibold text-ink">
              Google email
            </label>
            <input
              id="google-email"
              type="email"
              autoComplete="email"
              autoFocus={skipProfile}
              placeholder="you@gmail.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-line bg-pane px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:min-h-11 sm:text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#922d2d]">
              {error}
            </p>
          )}

          <button type="submit" className={`${primary} w-full`}>
            {skipProfile ? 'Start studying' : 'Continue'}
            <Icon name="arrow" size={16} />
          </button>
        </form>
      ) : (
        <form
          key="google-step-2"
          onSubmit={handleStepTwo}
          noValidate
          style={{ '--enter-x': `${enterX}px` } as CSSProperties}
          className="mt-4 animate-glide space-y-4"
        >
          <p className="text-xs leading-5 text-muted">
            Hi <span className="font-semibold text-ink">{displayFirst}</span>, pick the exam you are preparing for.
          </p>

          <fieldset>
            <legend className="mb-2 text-xs font-semibold text-ink">Preferred exam</legend>
            <div className="grid grid-cols-3 gap-1.5">
              {exams.map((item) => (
                <label
                  key={item}
                  className={`flex min-h-10 cursor-pointer items-center justify-center rounded-xl border px-1.5 text-[11px] font-bold transition-colors focus-within:ring-2 focus-within:ring-deep ${
                    preferredExam === item
                      ? 'border-accent bg-tint text-deep'
                      : 'border-line bg-white text-muted hover:border-tint-strong hover:bg-paper hover:text-ink'
                  }`}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="google-exam"
                    value={item}
                    checked={preferredExam === item}
                    onChange={() => setPreferredExam(item)}
                  />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="rounded-xl border border-line bg-pane px-3 py-2.5">
            <p className="text-xs font-bold text-ink">{examNames[preferredExam]}</p>
            <p className="mt-0.5 text-[11px] text-muted">{examSubjects[preferredExam].join(' · ')}</p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEnterX(-16)
                setStep(1)
              }}
              className={`${outline} min-h-11 px-4`}
            >
              Back
            </button>
            <button type="submit" className={`${primary} flex-1`}>
              Start studying
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </form>
      )}

      <button type="button" onClick={onClose} className={`${button} mt-2 min-h-10 w-full text-xs text-muted hover:bg-paper`}>
        Cancel
      </button>
    </dialog>
  )
}
