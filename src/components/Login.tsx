import { useState, type CSSProperties, type FormEvent } from 'react'
import { savePendingOnboarding, type AuthUser } from '../data/auth'
import { examNames, exams, examSubjects, type Exam } from '../data/syllabus'
import { getSupabase, isSupabaseConfigured } from '../services/supabaseClient'
import GooglePickerModal from './GooglePickerModal'
import GoogleSignInButton from './GoogleSignInButton'
import { HeroArt, Icon, Logo } from './Icons'
import { card, outline, primary } from './UI'

type Mode = 'signin' | 'signup'
type OnboardingStep = 1 | 2 | 3

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Student'
  const words = local
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return 'Student'
  return words.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
}

function StepProgress({ step }: { step: OnboardingStep }) {
  const labels = ['Name', 'Exam', 'Account'] as const
  return (
    <div className="mt-5" aria-label={`Step ${step} of 3: ${labels[step - 1]}`}>
      <div className="flex items-center justify-between text-[11px] font-bold tracking-[0.06em] uppercase">
        <span className="text-deep">Step {step} of 3</span>
        <span className="text-muted">{labels[step - 1]}</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {labels.map((label, index) => {
          const num = index + 1
          const active = num <= step
          return (
            <span
              key={label}
              className={`h-1.5 rounded-full transition-colors duration-300 ${active ? 'bg-accent' : 'bg-line'}`}
            />
          )
        })}
      </div>
    </div>
  )
}

export default function Login({
  defaultExam = '11th JEE',
  needsExamFor = null,
  onAuth,
  onCompleteExam,
  onGuest,
}: {
  defaultExam?: Exam
  needsExamFor?: AuthUser | null
  onAuth: (user: AuthUser, exam: Exam, shouldUpdateMeta?: boolean) => void
  onCompleteExam?: (exam: Exam) => Promise<void> | void
  onGuest: (exam: Exam, guestName?: string) => void
}) {
  const [mode, setMode] = useState<Mode>('signin')
  const [step, setStep] = useState<OnboardingStep>(1)
  const [enterX, setEnterX] = useState(0)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [preferredExam, setPreferredExam] = useState<Exam>(defaultExam)
  const [showPassword, setShowPassword] = useState(false)
  const [showGooglePicker, setShowGooglePicker] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const trimmedName = name.trim()
  const displayFirst = trimmedName.split(/\s+/)[0] || 'there'

  const switchMode = (next: Mode) => {
    setMode(next)
    setStep(1)
    setEnterX(0)
    setError(null)
    setNotice(null)
  }

  const goToStep = (next: OnboardingStep) => {
    setEnterX(next > step ? 18 : -18)
    setStep(next)
    setError(null)
    setNotice(null)
  }

  const startGoogleOAuth = async (withOnboardingData: boolean) => {
    setError(null)
    setNotice(null)
    if (!isSupabaseConfigured) {
      setShowGooglePicker(true)
      return
    }
    setBusy(true)
    try {
      const supabase = await getSupabase()
      if (!supabase) {
        setShowGooglePicker(true)
        return
      }
      if (withOnboardingData && trimmedName.length >= 2) {
        savePendingOnboarding({ name: trimmedName, exam: preferredExam })
      }
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            prompt: 'select_account',
          },
        },
      })
      if (oauthError) {
        setError(oauthError.message)
      }
    } catch {
      setError('Could not connect to Google sign-in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleSignInSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmedEmail = email.trim().toLowerCase()
    if (!emailPattern.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setError(null)
    setNotice(null)

    if (!isSupabaseConfigured) {
      onAuth({ name: nameFromEmail(trimmedEmail), email: trimmedEmail, isGuest: false }, defaultExam)
      return
    }

    setBusy(true)
    try {
      const supabase = await getSupabase()
      if (!supabase) {
        setError('Supabase client failed to load. Please refresh and try again.')
        return
      }
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      })
      if (signInError) {
        setError(signInError.message)
        return
      }
      if (data.user) {
        const meta = data.user.user_metadata as Record<string, unknown> | undefined
        const metaName = typeof meta?.full_name === 'string' ? meta.full_name.trim() : ''
        const metaExam = typeof meta?.preferred_exam === 'string' ? meta.preferred_exam : ''
        const chosenExam: Exam = (exams as readonly string[]).includes(metaExam) ? (metaExam as Exam) : defaultExam
        onAuth(
          {
            id: data.user.id,
            name: metaName || nameFromEmail(trimmedEmail),
            email: data.user.email || trimmedEmail,
            isGuest: false,
          },
          chosenExam,
        )
      }
    } catch {
      setError('Unable to sign in right now. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleNameStep = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (trimmedName.length < 2) {
      setError('Please enter your name to continue.')
      return
    }
    goToStep(2)
  }

  const handleExamStep = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    goToStep(3)
  }

  const handleAccountStep = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmedEmail = email.trim().toLowerCase()
    if (!emailPattern.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setError(null)
    setNotice(null)

    if (!isSupabaseConfigured) {
      onAuth({ name: trimmedName, email: trimmedEmail, isGuest: false }, preferredExam)
      return
    }

    setBusy(true)
    try {
      const supabase = await getSupabase()
      if (!supabase) {
        setError('Supabase client failed to load. Please refresh and try again.')
        return
      }
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            full_name: trimmedName,
            preferred_exam: preferredExam,
          },
        },
      })
      if (signUpError) {
        setError(signUpError.message)
        return
      }
      if (data.session && data.user) {
        onAuth(
          {
            id: data.user.id,
            name: trimmedName,
            email: data.user.email || trimmedEmail,
            isGuest: false,
          },
          preferredExam,
        )
      } else {
        setNotice(
          `Check your inbox (${trimmedEmail}) and click the confirmation link to activate your Pledgeon account.`,
        )
      }
    } catch {
      setError('Unable to create account right now. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleFinishOAuthExam = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!onCompleteExam) return
    setBusy(true)
    setError(null)
    try {
      await onCompleteExam(preferredExam)
    } catch {
      setError('Could not save your exam preference. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const oauthFirst = needsExamFor?.name.trim().split(/\s+/)[0] || 'there'

  return (
    <main className="pledgeon-canvas grid min-h-dvh place-items-center bg-paper px-4 py-8 sm:py-12">
      <div className={`${card} grid w-full max-w-[920px] animate-rise overflow-hidden lg:grid-cols-[1.02fr_1fr]`}>
        <section className="relative hidden flex-col justify-between bg-linear-to-br from-tint via-[#EEF4FF] to-mint/65 p-9 lg:flex">
          <div>
            <div className="flex items-center gap-3">
              <Logo />
              <span className="text-[28px] leading-none font-extrabold tracking-[-.04em] text-ink">Pledgeon</span>
            </div>
            <h1 className="mt-8 text-[34px] leading-[1.12] font-bold tracking-[-.025em] text-ink">
              Calm, focused prep for big exams.
            </h1>
            <p className="mt-3 max-w-[36ch] text-sm leading-6 text-muted">
              Track every chapter step, protect your daily study streak, and run distraction-free focus blocks in one
              quiet space.
            </p>

            <ul className="mt-7 space-y-3 text-sm font-semibold text-ink">
              <li className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-deep shadow-xs">
                  <Icon name="tracker" size={16} />
                </span>
                Step-by-step syllabus mastery tracker
              </li>
              <li className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-deep shadow-xs">
                  <Icon name="flame" size={16} />
                </span>
                Daily pledge &amp; honest streak check-ins
              </li>
              <li className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-deep shadow-xs">
                  <Icon name="clock" size={16} />
                </span>
                Connects with Atlera timer for focus blocks
              </li>
            </ul>
          </div>

          <div className="mt-8">
            <div className="mx-auto max-w-[230px]">
              <HeroArt />
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {exams.map((exam) => (
                <span
                  key={exam}
                  className="rounded-full border border-tint-strong bg-white/85 px-2.5 py-0.5 text-[11px] font-bold tracking-[0.04em] text-deep"
                >
                  {exam}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-center bg-white p-6 sm:p-10">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <Logo />
            <span className="text-[24px] font-extrabold tracking-[-.04em] text-ink">Pledgeon</span>
          </div>

          {needsExamFor ? (
            <form key="oauth-pick-exam" onSubmit={handleFinishOAuthExam} noValidate className="animate-glide space-y-5">
              <div>
                <p className="text-[11px] font-bold tracking-[0.06em] text-deep uppercase">Final step</p>
                <h2 className="mt-2 text-2xl font-bold tracking-[-.025em] text-ink">
                  Welcome, {oauthFirst} — pick your exam
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  We&apos;ll sync your subjects and chapters to your Google account.
                </p>
              </div>

              <fieldset>
                <legend className="sr-only">Preferred exam</legend>
                <div className="grid grid-cols-3 gap-2">
                  {exams.map((item) => (
                    <label
                      key={item}
                      className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-xs font-bold transition-colors focus-within:ring-2 focus-within:ring-deep ${
                        preferredExam === item
                          ? 'border-accent bg-tint text-deep shadow-xs'
                          : 'border-line bg-white text-muted hover:border-tint-strong hover:bg-paper hover:text-ink'
                      }`}
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="oauth-exam"
                        value={item}
                        checked={preferredExam === item}
                        onChange={() => setPreferredExam(item)}
                      />
                      {item}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="rounded-xl border border-line bg-pane px-4 py-3">
                <p className="text-sm font-bold text-ink">{examNames[preferredExam]}</p>
                <p className="mt-0.5 text-xs text-muted">{examSubjects[preferredExam].join(' · ')}</p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm font-medium text-[#922d2d]"
                >
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className={`${primary} w-full disabled:opacity-60`}>
                {busy ? 'Saving…' : 'Start studying'}
                <Icon name="arrow" size={17} />
              </button>
            </form>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Account mode"
                className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-paper p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => switchMode('signin')}
                  className={`min-h-10 rounded-[9px] text-sm font-semibold transition-colors ${
                    mode === 'signin' ? 'bg-white text-deep shadow-xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => switchMode('signup')}
                  className={`min-h-10 rounded-[9px] text-sm font-semibold transition-colors ${
                    mode === 'signup' ? 'bg-white text-deep shadow-xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  Create account
                </button>
              </div>

              {mode === 'signin' ? (
                <div key="mode-signin" className="mt-6 animate-glide">
                  <h2 className="text-2xl font-bold tracking-[-.025em] text-ink">Welcome back</h2>
                  <p className="mt-1 text-sm text-muted">Sign in to pick up where your last session left off.</p>

                  <form onSubmit={handleSignInSubmit} noValidate className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="signin-email" className="mb-1.5 block text-sm font-semibold text-ink">
                        Email address
                      </label>
                      <input
                        id="signin-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="min-h-12 w-full rounded-[11px] border border-line bg-pane px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:min-h-11 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="signin-password" className="mb-1.5 block text-sm font-semibold text-ink">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="signin-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          placeholder="Enter your password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="min-h-12 w-full rounded-[11px] border border-line bg-pane pr-11 pl-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:min-h-11 sm:text-sm"
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
                        >
                          <Icon name={showPassword ? 'eyeOff' : 'eye'} size={17} />
                        </button>
                      </div>
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm font-medium text-[#922d2d]"
                      >
                        {error}
                      </p>
                    )}

                    <button type="submit" disabled={busy} className={`${primary} w-full disabled:opacity-60`}>
                      {busy ? 'Signing in…' : 'Sign in to study space'}
                      <Icon name="arrow" size={17} />
                    </button>
                  </form>

                  <div className="my-5 flex items-center gap-3 text-xs font-semibold text-muted">
                    <span className="h-px flex-1 bg-line" />
                    OR
                    <span className="h-px flex-1 bg-line" />
                  </div>

                  <div className="space-y-2.5">
                    <GoogleSignInButton
                      text="continue_with"
                      disabled={busy}
                      onFallbackClick={() => void startGoogleOAuth(false)}
                      onError={(msg) => setError(msg)}
                      onSignedIn={(supaUser) => {
                        const meta = supaUser.user_metadata ?? {}
                        const metaExam = typeof meta.preferred_exam === 'string' ? meta.preferred_exam : ''
                        if ((exams as readonly string[]).includes(metaExam)) {
                          const metaName =
                            (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
                            (typeof meta.name === 'string' && meta.name.trim()) ||
                            nameFromEmail(supaUser.email || 'student@pledgeon.app')
                          onAuth(
                            { id: supaUser.id, name: metaName, email: supaUser.email || '', isGuest: false },
                            metaExam as Exam,
                          )
                        }
                      }}
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onGuest(defaultExam)}
                      className={`${outline} min-h-11 w-full disabled:opacity-60`}
                    >
                      <Icon name="user" size={16} className="text-deep" />
                      Continue as guest
                    </button>
                  </div>
                </div>
              ) : (
                <div key="mode-signup">
                  <StepProgress step={step} />

                  {step === 1 && (
                    <form
                      key="signup-step-1"
                      onSubmit={handleNameStep}
                      noValidate
                      style={{ '--enter-x': `${enterX}px` } as CSSProperties}
                      className="mt-6 animate-glide space-y-5"
                    >
                      <div>
                        <h2 className="text-2xl font-bold tracking-[-.025em] text-ink">What&apos;s your name?</h2>
                        <p className="mt-1.5 text-sm text-muted">
                          Let&apos;s personalize your Pledgeon study space in three quick steps.
                        </p>
                      </div>

                      <div>
                        <label htmlFor="onboard-name" className="mb-1.5 block text-sm font-semibold text-ink">
                          Your name
                        </label>
                        <input
                          id="onboard-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          autoFocus
                          placeholder="Your full name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="min-h-12 w-full rounded-[11px] border border-line bg-pane px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:min-h-11 sm:text-sm"
                        />
                      </div>

                      {error && (
                        <p
                          role="alert"
                          className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm font-medium text-[#922d2d]"
                        >
                          {error}
                        </p>
                      )}

                      <button type="submit" className={`${primary} w-full`}>
                        Continue
                        <Icon name="arrow" size={17} />
                      </button>

                      <p className="text-center text-xs text-muted">
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => switchMode('signin')}
                          className="font-semibold text-deep hover:underline"
                        >
                          Sign in
                        </button>
                      </p>
                    </form>
                  )}

                  {step === 2 && (
                    <form
                      key="signup-step-2"
                      onSubmit={handleExamStep}
                      noValidate
                      style={{ '--enter-x': `${enterX}px` } as CSSProperties}
                      className="mt-6 animate-glide space-y-5"
                    >
                      <div>
                        <h2 className="text-2xl font-bold tracking-[-.025em] text-ink">
                          Hi, {displayFirst} — pick your exam
                        </h2>
                        <p className="mt-1.5 text-sm text-muted">
                          We&apos;ll load your matching subjects and a clean chapter list.
                        </p>
                      </div>

                      <fieldset>
                        <legend className="sr-only">Preferred exam</legend>
                        <div className="grid grid-cols-3 gap-2">
                          {exams.map((item) => (
                            <label
                              key={item}
                              className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-xs font-bold transition-colors focus-within:ring-2 focus-within:ring-deep ${
                                preferredExam === item
                                  ? 'border-accent bg-tint text-deep shadow-xs'
                                  : 'border-line bg-white text-muted hover:border-tint-strong hover:bg-paper hover:text-ink'
                              }`}
                            >
                              <input
                                className="sr-only"
                                type="radio"
                                name="preferred-exam"
                                value={item}
                                checked={preferredExam === item}
                                onChange={() => setPreferredExam(item)}
                              />
                              {item}
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <div className="rounded-xl border border-line bg-pane px-4 py-3">
                        <p className="text-sm font-bold text-ink">{examNames[preferredExam]}</p>
                        <p className="mt-0.5 text-xs text-muted">{examSubjects[preferredExam].join(' · ')}</p>
                      </div>

                      <div className="flex gap-2.5">
                        <button type="button" onClick={() => goToStep(1)} className={`${outline} min-h-11 px-4`}>
                          Back
                        </button>
                        <button type="submit" className={`${primary} flex-1`}>
                          Continue
                          <Icon name="arrow" size={17} />
                        </button>
                      </div>
                    </form>
                  )}

                  {step === 3 && (
                    <form
                      key="signup-step-3"
                      onSubmit={handleAccountStep}
                      noValidate
                      style={{ '--enter-x': `${enterX}px` } as CSSProperties}
                      className="mt-6 animate-glide space-y-4"
                    >
                      <div>
                        <h2 className="text-2xl font-bold tracking-[-.025em] text-ink">Create your account</h2>
                        <p className="mt-1 text-sm text-muted">
                          One last step to save your progress and earn your first badge.
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-xl border border-tint-strong bg-tint/60 px-3.5 py-2.5">
                        <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-deep">
                          <Icon name="user" size={15} />
                          <span className="truncate">
                            {displayFirst} · {preferredExam}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => goToStep(1)}
                          className="shrink-0 text-xs font-bold text-deep hover:underline"
                        >
                          Edit
                        </button>
                      </div>

                      <div>
                        <label htmlFor="onboard-email" className="mb-1.5 block text-sm font-semibold text-ink">
                          Email address
                        </label>
                        <input
                          id="onboard-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          autoFocus
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="min-h-12 w-full rounded-[11px] border border-line bg-pane px-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:min-h-11 sm:text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="onboard-password" className="mb-1.5 block text-sm font-semibold text-ink">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            id="onboard-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="At least 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="min-h-12 w-full rounded-[11px] border border-line bg-pane pr-11 pl-3.5 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:min-h-11 sm:text-sm"
                          />
                          <button
                            type="button"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            aria-pressed={showPassword}
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
                          >
                            <Icon name={showPassword ? 'eyeOff' : 'eye'} size={17} />
                          </button>
                        </div>
                      </div>

                      {error && (
                        <p
                          role="alert"
                          className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-sm font-medium text-[#922d2d]"
                        >
                          {error}
                        </p>
                      )}

                      {notice && (
                        <p
                          role="status"
                          className="rounded-[10px] border border-tint-strong bg-tint px-3 py-2 text-sm font-medium text-deep"
                        >
                          {notice}
                        </p>
                      )}

                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => goToStep(2)}
                          className={`${outline} min-h-11 px-4 disabled:opacity-60`}
                        >
                          Back
                        </button>
                        <button type="submit" disabled={busy} className={`${primary} flex-1 disabled:opacity-60`}>
                          {busy ? 'Creating…' : 'Start studying'}
                          <Icon name="arrow" size={17} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3 pt-1 text-xs font-semibold text-muted">
                        <span className="h-px flex-1 bg-line" />
                        OR
                        <span className="h-px flex-1 bg-line" />
                      </div>

                      <div className="space-y-2">
                        <GoogleSignInButton
                          text="signup_with"
                          disabled={busy}
                          onFallbackClick={() => void startGoogleOAuth(true)}
                          onError={(msg) => setError(msg)}
                          onSignedIn={async (supaUser) => {
                            const finalName =
                              trimmedName ||
                              (typeof supaUser.user_metadata?.full_name === 'string' &&
                                supaUser.user_metadata.full_name.trim()) ||
                              nameFromEmail(supaUser.email || 'student@pledgeon.app')
                            const supabase = await getSupabase()
                            if (supabase) {
                              await supabase.auth.updateUser({
                                data: { full_name: finalName, preferred_exam: preferredExam },
                              })
                            }
                            onAuth(
                              { id: supaUser.id, name: finalName, email: supaUser.email || '', isGuest: false },
                              preferredExam,
                            )
                          }}
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onGuest(preferredExam, trimmedName)}
                          className={`${outline} min-h-11 w-full text-xs disabled:opacity-60`}
                        >
                          <Icon name="user" size={15} className="text-deep" />
                          Continue in guest mode
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </>
          )}

          <p className="mt-5 text-center text-xs leading-5 text-muted">
            {isSupabaseConfigured
              ? 'Secured by Supabase Auth & Google OAuth.'
              : 'Local sign-in stored in your browser. Passwords are never saved.'}
          </p>
          <p className="mt-2 text-center text-[11px] font-semibold tracking-[0.04em] text-muted/85">
            © 2026 Pledgeon · Production by <span className="text-ink">Team Alum</span>
          </p>
        </section>
      </div>

      {showGooglePicker && (
        <GooglePickerModal
          defaultExam={mode === 'signup' ? preferredExam : defaultExam}
          initialName={mode === 'signup' ? trimmedName : ''}
          skipProfile={mode === 'signup' && step === 3}
          onClose={() => setShowGooglePicker(false)}
          onSelect={(user, chosenExam) => {
            setShowGooglePicker(false)
            onAuth(user, chosenExam)
          }}
        />
      )}
    </main>
  )
}
