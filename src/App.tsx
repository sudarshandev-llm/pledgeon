import { useEffect, useRef, useState, type CSSProperties } from 'react'
import AtleraConnectModal, { type AtleraLaunchContext } from './components/AtleraConnectModal'
import CherryBlossomBg from './components/CherryBlossomBg'
import MinecraftToastHost, { pushMinecraftToast } from './components/MinecraftToastHost'
import { Icon, Logo, RealisticFlame } from './components/Icons'
import LiveClock from './components/LiveClock'
import Login from './components/Login'
import Setup from './components/Setup'
import { StreakPill } from './components/UI'
import {
  clearAuthUser,
  consumePendingOnboarding,
  firstName,
  loadAuthUser,
  saveAuthUser,
  type AuthUser,
} from './data/auth'
import { buildProgressSnapshot } from './data/progress'
import { loadSmartPlan, saveSmartPlan, type SmartPlanState } from './data/smartPlan'
import {
  computeSubjectProgress,
  createInitialState,
  dateKey,
  exams,
  examSubjects,
  loadPersistedState,
  nav,
  pastDay,
  savePersistedState,
  steps,
  tasks,
  type Chapter,
  type ChapterFilter,
  type Exam,
  type PersistedState,
  type Subject,
  type View,
} from './data/syllabus'
import {
  pullPledgeonState,
  pullSmartPlan,
  pushPledgeonState,
  pushSmartPlan,
} from './services/pledgeonSync'
import { extractClickLabel, setBanHandler, trackEvent } from './services/analytics'
import { getSupabase, isSupabaseConfigured } from './services/supabaseClient'
import CalendarView from './views/CalendarView'
import ProgressView from './views/ProgressView'
import SmartHubView from './views/SmartHubView'
import StreaksView from './views/StreaksView'
import TodayView from './views/TodayView'
import TrackerView from './views/TrackerView'

const viewSlug = (view: View) => view.toLowerCase().replace(/\s+/g, '-')
const viewIndex = (view: View) => nav.findIndex((item) => item.name === view)
const viewFromHash = (): View | undefined => {
  const hash = window.location.hash.toLowerCase().replace(/^#/, '')
  return nav.find((item) => viewSlug(item.name) === hash || item.name.toLowerCase().replace(/\s+/g, '') === hash)?.name
}

function WorkspaceNav({
  mobile = false,
  view,
  onSelect,
}: {
  mobile?: boolean
  view: View
  onSelect: (view: View) => void
}) {
  return (
    <nav
      aria-label={mobile ? 'Mobile workspace' : 'Workspace'}
      className={
        mobile
          ? 'fixed inset-x-0 bottom-0 z-20 border-t border-line/90 bg-white/95 px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_-14px_rgba(11,21,56,0.12)] backdrop-blur-md md:hidden'
          : 'mt-6'
      }
    >
      <div
        className={`relative isolate grid ${mobile ? 'grid-cols-6 gap-1' : 'grid-cols-1 gap-2'}`}
        style={{ '--nav-index': viewIndex(view) } as CSSProperties}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 -z-10 transition-transform duration-400 ease-liquid ${
            mobile
              ? 'h-full w-[calc((100%-1.25rem)/6)] translate-x-[calc(var(--nav-index)*(100%+.25rem))]'
              : 'h-12 w-full translate-y-[calc(var(--nav-index)*3.5rem)] [--stretch-x:.98] [--stretch-y:1.12]'
          }`}
        >
          <span key={view} className="block size-full animate-liquid rounded-xl bg-tint" />
        </span>
        {nav.map(({ name, shortName, icon }) => {
          const active = view === name
          return (
            <button
              key={name}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onSelect(name)}
              className={`flex min-w-0 items-center rounded-xl font-semibold ${
                mobile
                  ? 'h-14 flex-col justify-center gap-1 px-0 text-[11px] leading-4'
                  : 'h-12 gap-3 px-4 text-left text-sm leading-5'
              } ${active ? 'text-deep' : 'text-muted hover:bg-tint/50 hover:text-ink'}`}
            >
              <span className={active ? 'animate-pop' : undefined}>
                {icon === 'flame' ? <RealisticFlame size={20} /> : <Icon name={icon} size={20} />}
              </span>
              <span className="truncate">{mobile ? shortName : name}</span>
              {!mobile && active && <span className="ml-auto size-1.5 rounded-full bg-accent" />}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

const THEME_STORAGE_KEY = 'pledgeon:theme:v1'
type AppTheme = 'classic' | 'cherry'

function loadTheme(): AppTheme {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'cherry' ? 'cherry' : 'classic'
  } catch {
    return 'classic'
  }
}

export default function App() {
  const [theme, setTheme] = useState<AppTheme>(() => loadTheme())
  const [user, setUser] = useState<AuthUser | null>(() => loadAuthUser())
  const [showLogin, setShowLogin] = useState<boolean>(
    () => window.location.hash.toLowerCase() === '#login' || loadAuthUser() === null,
  )
  const [authChecking, setAuthChecking] = useState<boolean>(
    () =>
      isSupabaseConfigured &&
      (new URLSearchParams(window.location.search).has('code') ||
        window.location.hash.includes('access_token=')),
  )
  const [needsExamUser, setNeedsExamUser] = useState<AuthUser | null>(null)
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null)
  const [isBanned, setIsBanned] = useState(false)
  const landing: View = 'Progress'
  const [view, setView] = useState<View>(() => viewFromHash() ?? landing)
  const [direction, setDirection] = useState(0)
  const [state, setState] = useState<PersistedState>(() => loadPersistedState())
  const [smartPlan, setSmartPlan] = useState<SmartPlanState>(() => loadSmartPlan(loadPersistedState().exam))
  const [setup, setSetup] = useState(false)
  const [filter, setFilter] = useState<ChapterFilter>('All chapters')
  const [atleraSession, setAtleraSession] = useState<AtleraLaunchContext | null>(null)
  const [syncNotice, setSyncNotice] = useState<string | null>(null)

  const mainRef = useRef<HTMLElement>(null)
  const railTriggerRef = useRef<HTMLButtonElement>(null)
  const headerTriggerRef = useRef<HTMLButtonElement>(null)
  const setupSourceRef = useRef<'rail' | 'header'>('header')
  const timerTriggerRef = useRef<HTMLButtonElement>(null)
  const lastToastedUserRef = useRef<string | null>(null)
  const visitTrackedRef = useRef(false)
  const identityRef = useRef({
    isAnonymous: true,
    displayName: null as string | null,
    exam: null as string | null,
  })

  useEffect(() => {
    identityRef.current = {
      isAnonymous: !user || user.isGuest,
      displayName: user?.name ?? null,
      exam: state.exam,
    }
  }, [user, state.exam])

  // Track visits, view changes, clicks, active usage duration, and enforce bans from Team Alum Admin.
  useEffect(() => {
    if (!isSupabaseConfigured) return
    setBanHandler(() => setIsBanned(true))
    if (!visitTrackedRef.current) {
      visitTrackedRef.current = true
      void trackEvent('visit', 'App Load', {
        isAnonymous: !user || user.isGuest,
        displayName: user?.name ?? null,
        exam: state.exam,
      })
    }

    let lastClickAt = 0
    const onClick = (event: MouseEvent) => {
      const now = Date.now()
      if (now - lastClickAt < 400) return
      const label = extractClickLabel(event.target)
      if (!label) return
      lastClickAt = now
      void trackEvent('click', label, identityRef.current)
    }

    let lastTick = Date.now()
    const flushUsage = () => {
      const now = Date.now()
      const elapsed = Math.round((now - lastTick) / 1000)
      lastTick = now
      if (elapsed >= 5 && elapsed <= 300) {
        void trackEvent('usage', 'Active session', identityRef.current, elapsed)
      }
    }

    const usageTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') flushUsage()
      else lastTick = Date.now()
    }, 30000)

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushUsage()
      else lastTick = Date.now()
    }

    document.addEventListener('click', onClick, true)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      setBanHandler(null)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearInterval(usageTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !user || showLogin || isBanned) return
    void trackEvent('view', view, identityRef.current)
  }, [view, user, showLogin, isBanned])

  useEffect(() => {
    savePersistedState(state)
  }, [state])

  useEffect(() => {
    saveSmartPlan(smartPlan)
  }, [smartPlan])

  // Debounced cloud push once the authenticated user's remote state has been pulled.
  useEffect(() => {
    const uid = user?.id
    if (!isSupabaseConfigured || !uid || user?.isGuest || hydratedUserId !== uid) return
    const timer = window.setTimeout(() => {
      void pushPledgeonState(uid, state)
    }, 600)
    return () => window.clearTimeout(timer)
  }, [state, user?.id, user?.isGuest, hydratedUserId])

  useEffect(() => {
    const uid = user?.id
    if (!isSupabaseConfigured || !uid || user?.isGuest || hydratedUserId !== uid) return
    const timer = window.setTimeout(() => {
      void pushSmartPlan(uid, smartPlan)
    }, 600)
    return () => window.clearTimeout(timer)
  }, [smartPlan, user?.id, user?.isGuest, hydratedUserId])

  // Hydrate Supabase session & handle Google OAuth return (including PKCE ?code=).
  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    let unsubscribe: (() => void) | undefined

    const isValidExam = (val: unknown): val is Exam =>
      typeof val === 'string' && (exams as readonly string[]).includes(val)

    const awardStarterToast = (nextUser: AuthUser) => {
      const identity = nextUser.id || nextUser.email.toLowerCase()
      if (!identity || lastToastedUserRef.current === identity) return
      lastToastedUserRef.current = identity
      const awardKey = `pledgeon:starter-awarded:v1:${nextUser.email.toLowerCase() || nextUser.id || 'user'}`
      let alreadyAwarded = false
      try {
        alreadyAwarded = window.localStorage.getItem(awardKey) === '1'
        window.localStorage.setItem(awardKey, '1')
      } catch {
        // Ignore storage errors.
      }
      window.setTimeout(() => {
        pushMinecraftToast({
          variant: 'advancement',
          title: alreadyAwarded ? 'Welcome Back!' : 'Advancement Made!',
          subtitle: alreadyAwarded ? `Signed in as ${firstName(nextUser)}` : 'Starter: First Step',
          icon: 'emerald',
        })
      }, 150)
    }

    const syncRemoteSession = async (supaUser: {
      id: string
      email?: string
      user_metadata?: Record<string, unknown>
    }) => {
      const supabase = await getSupabase()
      if (!active) return

      const meta = supaUser.user_metadata ?? {}
      const pending = consumePendingOnboarding()
      const metaName =
        (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
        (typeof meta.name === 'string' && meta.name.trim()) ||
        ''
      const displayName =
        pending?.name ||
        metaName ||
        supaUser.email?.split('@')[0]?.replace(/[._-]+/g, ' ') ||
        'Student'

      const nextUser: AuthUser = {
        id: supaUser.id,
        name: displayName,
        email: supaUser.email || '',
        isGuest: false,
      }

      const [remoteState, remotePlan] = await Promise.all([
        pullPledgeonState(supaUser.id),
        pullSmartPlan(supaUser.id),
      ])
      if (!active) return

      if (remoteState && typeof remoteState === 'object' && isValidExam(remoteState.exam)) {
        // Keep private "My Enemy" pledge & distraction check-ins strictly local to this device.
        setState((prev) => ({
          ...remoteState,
          distraction: prev.distraction,
          distractionDate: prev.distractionDate,
          distractionPledge: prev.distractionPledge,
        }))
      }
      if (remotePlan && typeof remotePlan === 'object' && Array.isArray(remotePlan.topics)) {
        setSmartPlan(remotePlan)
      }

      const metaExam = isValidExam(meta.preferred_exam) ? meta.preferred_exam : null
      const resolvedExam = pending?.exam ?? metaExam ?? (remoteState && isValidExam(remoteState.exam) ? remoteState.exam : null)

      // Save chosen onboarding data back into Supabase user_metadata if coming from Create Account Step 3.
      if (pending && supabase) {
        void supabase.auth.updateUser({
          data: { full_name: pending.name, preferred_exam: pending.exam },
        })
      }

      saveAuthUser(nextUser)
      setUser(nextUser)
      setHydratedUserId(supaUser.id)

      if (resolvedExam) {
        if (!remoteState) {
          setState((prev) => ({
            ...prev,
            exam: resolvedExam,
            subject: resolvedExam === prev.exam ? prev.subject : examSubjects[resolvedExam][0],
          }))
        }
        setNeedsExamUser(null)
        setShowLogin(false)
        const params = new URLSearchParams(window.location.search)
        if (params.has('code')) {
          params.delete('code')
          const nextSearch = params.toString()
          const targetHash = window.location.hash.toLowerCase() === '#login' ? '#progress' : window.location.hash || '#progress'
          window.history.replaceState(null, '', `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${targetHash}`)
        } else if (window.location.hash.toLowerCase() === '#login') {
          window.history.replaceState(null, '', '#progress')
        }
      } else {
        // Brand-new Google user who hasn't picked an exam yet: show the crisp final step.
        setNeedsExamUser(nextUser)
        setShowLogin(true)
      }
      setAuthChecking(false)
    }

    void getSupabase().then(async (supabase) => {
      if (!supabase || !active) {
        setAuthChecking(false)
        return
      }
      const { data } = await supabase.auth.getSession()
      if (!active) return
      if (data.session?.user) {
        await syncRemoteSession(data.session.user)
      } else {
        setAuthChecking(false)
      }

      const sub = supabase.auth.onAuthStateChange((event, session) => {
        if (!active) return
        if (event === 'SIGNED_IN' && session?.user) {
          void syncRemoteSession(session.user).then(() => {
            const authUser: AuthUser = {
              id: session.user.id,
              name:
                (typeof session.user.user_metadata?.full_name === 'string' && session.user.user_metadata.full_name) ||
                session.user.email?.split('@')[0] ||
                'Student',
              email: session.user.email || '',
              isGuest: false,
            }
            awardStarterToast(authUser)
          })
        } else if (event === 'SIGNED_OUT') {
          setHydratedUserId(null)
          setNeedsExamUser(null)
        }
      })
      unsubscribe = () => sub.data.subscription.unsubscribe()
    })

    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage errors.
    }
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = theme === 'cherry' ? '#FCE7F3' : '#F4F7FC'
  }, [theme])

  // Receive completed focus sessions sent back from Atlera Timer.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('atlera_done') !== '1') return

    const minutesRaw = Number(params.get('minutes'))
    const completedMinutes = Number.isFinite(minutesRaw) && minutesRaw > 0 ? Math.min(240, Math.round(minutesRaw)) : 0
    const taskLabel = params.get('task')?.trim() || 'Focus session'
    const taskIndexRaw = params.get('taskIndex')
    const taskIndex = taskIndexRaw !== null ? Number(taskIndexRaw) : -1
    const planTopicId = params.get('planTopicId')?.trim() || ''
    const todayStr = dateKey(pastDay(0))

    if (completedMinutes > 0) {
      setState((prev) => {
        const pledge: [boolean, boolean, boolean] = [prev.pledge[0], prev.pledge[1], prev.pledge[2]]
        if (Number.isInteger(taskIndex) && taskIndex >= 0 && taskIndex < pledge.length) {
          pledge[taskIndex] = true
        }
        return {
          ...prev,
          focusMinutes: prev.focusMinutes + completedMinutes,
          pledge,
          pledgeDate: todayStr,
          timerCompletedDate: todayStr,
          study: prev.study.includes(todayStr) ? prev.study : [...prev.study, todayStr],
        }
      })
      if (planTopicId) {
        setSmartPlan((prev) => ({
          ...prev,
          topics: prev.topics.map((row) => (row.id === planTopicId ? { ...row, done: true } : row)),
        }))
      }
      setSyncNotice(`Synced +${completedMinutes}m from Atlera (${taskLabel}).`)
    }

    params.delete('atlera_done')
    params.delete('minutes')
    params.delete('task')
    params.delete('taskIndex')
    params.delete('planTopicId')
    const nextSearch = params.toString()
    const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`
    window.history.replaceState(null, '', cleanUrl)
  }, [])

  const today = dateKey(pastDay(0))
  const subjectList: readonly Subject[] = examSubjects[state.exam]
  const activeSubject: Subject = subjectList.includes(state.subject) ? state.subject : subjectList[0]

  const hasStep = (onSubject: Subject, chapter: Chapter, stepIndex: number) =>
    state.edits[`${state.exam}:${onSubject}:${chapter.name}:${stepIndex}`] ?? chapter.marks[stepIndex]

  const chapterCount = (onSubject: Subject, chapter: Chapter) =>
    steps.filter((_, i) => hasStep(onSubject, chapter, i)).length

  const toggleStep = (chapter: Chapter, stepIndex: number) =>
    setState((prev) => {
      const key = `${prev.exam}:${activeSubject}:${chapter.name}:${stepIndex}`
      const current = prev.edits[key] ?? chapter.marks[stepIndex]
      return { ...prev, edits: { ...prev.edits, [key]: !current } }
    })

  const progress = computeSubjectProgress(activeSubject, chapterCount)
  const snapshot = buildProgressSnapshot(state, today, chapterCount)
  const { examPercent, streak } = snapshot

  const selectView = (next: View) => {
    if (next === view) return
    window.history.pushState(null, '', `#${viewSlug(next)}`)
    setDirection(Math.sign(viewIndex(next) - viewIndex(view)))
    setView(next)
    window.scrollTo(0, 0)
  }

  const selectSubject = (nextSubject: Subject) => {
    setState((prev) => ({ ...prev, subject: nextSubject }))
    setFilter('All chapters')
  }

  const handleAuth = (nextUser: AuthUser, chosenExam: Exam) => {
    saveAuthUser(nextUser)
    setUser(nextUser)
    if (nextUser.id) setHydratedUserId(nextUser.id)
    setNeedsExamUser(null)
    setState((prev) => ({
      ...prev,
      exam: chosenExam,
      subject: chosenExam === prev.exam ? prev.subject : examSubjects[chosenExam][0],
    }))
    setShowLogin(false)
    if (window.location.hash.toLowerCase() === '#login') {
      window.history.replaceState(null, '', `#${viewSlug(view)}`)
    }
    if (!nextUser.isGuest) {
      const identity = nextUser.id || nextUser.email.toLowerCase()
      if (identity && lastToastedUserRef.current !== identity) {
        lastToastedUserRef.current = identity
        const awardKey = `pledgeon:starter-awarded:v1:${nextUser.email.toLowerCase() || 'user'}`
        let alreadyAwarded = false
        try {
          alreadyAwarded = window.localStorage.getItem(awardKey) === '1'
          window.localStorage.setItem(awardKey, '1')
        } catch {
          // Ignore storage errors.
        }
        window.setTimeout(() => {
          pushMinecraftToast({
            variant: 'advancement',
            title: alreadyAwarded ? 'Welcome Back!' : 'Advancement Made!',
            subtitle: alreadyAwarded ? `Signed in as ${firstName(nextUser)}` : 'Starter: First Step',
            icon: 'emerald',
          })
        }, 150)
      }
    }
  }

  const handleCompleteOAuthExam = async (chosenExam: Exam) => {
    if (isSupabaseConfigured) {
      const supabase = await getSupabase()
      if (supabase) {
        await supabase.auth.updateUser({ data: { preferred_exam: chosenExam } })
      }
    }
    const targetUser = needsExamUser ?? user
    if (targetUser) {
      handleAuth(targetUser, chosenExam)
    }
  }

  const handleGuest = (chosenExam: Exam, guestName?: string) => {
    setHydratedUserId(null)
    handleAuth({ name: guestName?.trim() || 'Guest', email: '', isGuest: true }, chosenExam)
  }

  const handleSignOut = () => {
    if (isSupabaseConfigured) {
      void getSupabase().then((supabase) => supabase?.auth.signOut())
    }
    clearAuthUser()
    lastToastedUserRef.current = null
    setUser(null)
    setHydratedUserId(null)
    setNeedsExamUser(null)
    setSetup(false)
    setAtleraSession(null)
    setShowLogin(true)
    window.history.pushState(null, '', '#login')
  }

  useEffect(() => {
    const onPopState = () => {
      if (window.location.hash.toLowerCase() === '#login') {
        setSetup(false)
        setAtleraSession(null)
        setShowLogin(true)
        return
      }
      const next = viewFromHash() ?? landing
      setSetup(false)
      setAtleraSession(null)
      if (user) setShowLogin(false)
      if (next === view) return
      setDirection(Math.sign(viewIndex(next) - viewIndex(view)))
      setView(next)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [user, view])

  const openSetup = (source: 'rail' | 'header') => {
    setupSourceRef.current = source
    setSetup(true)
  }

  const closeSetup = () => {
    setSetup(false)
    requestAnimationFrame(() => {
      const ref = setupSourceRef.current === 'rail' ? railTriggerRef.current : headerTriggerRef.current
      if (ref && ref.offsetParent !== null) {
        ref.focus()
      } else {
        mainRef.current?.focus()
      }
    })
  }

  const closeAtleraModal = () => {
    setAtleraSession(null)
    requestAnimationFrame(() => timerTriggerRef.current?.focus())
  }

  const togglePledgeTask = (index: number) => {
    const nextPledge: [boolean, boolean, boolean] = [state.pledge[0], state.pledge[1], state.pledge[2]]
    nextPledge[index] = !nextPledge[index]
    const allDone = nextPledge.every(Boolean)
    if (allDone && !state.pledge.every(Boolean)) {
      pushMinecraftToast({
        variant: 'advancement',
        title: 'Advancement Made!',
        subtitle: 'Full Pledge',
        icon: 'clock',
      })
    }
    setState((prev) => {
      const updated: [boolean, boolean, boolean] = [prev.pledge[0], prev.pledge[1], prev.pledge[2]]
      updated[index] = !updated[index]
      const shouldKeepToday = updated.every(Boolean) || prev.timerCompletedDate === today
      const study = shouldKeepToday
        ? prev.study.includes(today)
          ? prev.study
          : [...prev.study, today]
        : prev.study.filter((day) => day !== today)
      return { ...prev, pledge: updated, pledgeDate: today, study }
    })
  }

  const saveExam = (chosen: Exam) => {
    setState((prev) => ({
      ...prev,
      exam: chosen,
      subject: chosen === prev.exam ? prev.subject : examSubjects[chosen][0],
    }))
    if (isSupabaseConfigured && user?.id && !user.isGuest) {
      void getSupabase().then((supabase) => supabase?.auth.updateUser({ data: { preferred_exam: chosen } }))
    }
    setFilter('All chapters')
    closeSetup()
  }

  const resetDemo = () => {
    setState(createInitialState(today))
    setFilter('All chapters')
    closeSetup()
  }

  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
  const currentLabel =
    view === 'Tracker' ? 'Syllabus tracker' : view === 'Streaks' ? 'Study streaks' : view === 'Smart Hub' ? 'Smart Hub' : view

  if (isBanned) {
    return (
      <main className="pledgeon-canvas grid min-h-dvh place-items-center bg-paper px-4 py-12 text-center">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 flex justify-center">
            <Logo />
          </div>
          <h1 className="text-2xl font-bold tracking-[-.025em] text-ink">Access restricted</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Your access to Pledgeon has been paused by Team Alum administrators. If you believe this is a mistake,
            reach out through Team Alum.
          </p>
          <a
            href="https://team-alum.vercel.app"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:opacity-95"
          >
            Contact Team Alum
          </a>
        </div>
      </main>
    )
  }

  if (authChecking) {
    return (
      <main className="pledgeon-canvas grid min-h-dvh place-items-center bg-paper px-4">
        <div className="flex flex-col items-center gap-3">
          <Logo />
          <p className="text-sm font-semibold text-muted">Signing you in to Pledgeon…</p>
        </div>
      </main>
    )
  }

  if (showLogin || !user || needsExamUser) {
    return (
      <Login
        defaultExam={state.exam}
        needsExamFor={needsExamUser}
        onAuth={handleAuth}
        onCompleteExam={handleCompleteOAuthExam}
        onGuest={handleGuest}
      />
    )
  }

  if (setup) {
    return <Setup exam={state.exam} onBack={closeSetup} onSave={saveExam} onResetDemo={resetDemo} />
  }

  return (
    <div className="pledgeon-canvas relative min-h-dvh bg-paper text-ink">
      {theme === 'cherry' && <CherryBlossomBg />}
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-[224px] flex-col overflow-y-auto border-r border-line/80 bg-white/85 px-4 py-6 backdrop-blur-sm md:flex xl:w-[240px]">
        <div className="flex items-center gap-3 px-2">
          <Logo />
          <span className="text-[22px] leading-none font-extrabold tracking-[-.04em] text-ink">Pledgeon</span>
        </div>

        <div className="mt-10 px-4 text-[11px] leading-4 font-bold tracking-[.14em] text-muted/80 uppercase">
          Workspace
        </div>
        <WorkspaceNav view={view} onSelect={selectView} />

        <div className="mt-auto space-y-2 border-t border-line/80 pt-4">
          <button
            ref={railTriggerRef}
            type="button"
            onClick={() => openSetup('rail')}
            className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left hover:bg-paper"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-tint text-deep">
              <Icon name="cap" size={16} />
            </span>
            <span className="flex-1 text-sm leading-5 font-semibold">
              {state.exam}
              <span className="block text-[11px] leading-4 font-normal text-muted">Exam settings</span>
            </span>
            <Icon name="chevron" size={14} className="shrink-0 text-muted" />
          </button>
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper text-xs font-bold text-deep ring-1 ring-line">
              {user.isGuest ? <Icon name="user" size={14} /> : firstName(user).charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs leading-4 font-semibold text-ink">{user.isGuest ? 'Guest' : user.name}</div>
              <div className="truncate text-[11px] leading-4 text-muted">{user.isGuest ? 'Local mode' : user.email}</div>
            </div>
            <button
              type="button"
              aria-label={user.isGuest ? 'Sign in' : 'Sign out'}
              title={user.isGuest ? 'Sign in' : 'Sign out'}
              onClick={handleSignOut}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
            >
              <Icon name={user.isGuest ? 'user' : 'logout'} size={16} />
            </button>
          </div>
        </div>
      </aside>

      <div className="relative z-[1] min-w-0 overflow-x-clip pb-[calc(96px+env(safe-area-inset-bottom))] max-md:[padding-inline:env(safe-area-inset-left)_env(safe-area-inset-right)] md:ml-[224px] md:pb-0 xl:ml-[240px]">
        <header className="sticky top-0 z-10 border-b border-line/80 bg-white/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 md:hidden">
              <Logo />
              <span className="text-[20px] leading-none font-extrabold tracking-[-.04em] text-ink">Pledgeon</span>
            </div>
            <div className="hidden items-center gap-4 text-sm whitespace-nowrap md:flex">
              <span className="font-bold text-ink">{currentLabel}</span>
              <LiveClock />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-pressed={theme === 'cherry'}
                aria-label={theme === 'cherry' ? 'Switch to Classic theme' : 'Switch to Cherry Blossom theme'}
                title={theme === 'cherry' ? 'Cherry Blossom theme active' : 'Try Cherry Blossom theme'}
                onClick={() => setTheme((prev) => (prev === 'cherry' ? 'classic' : 'cherry'))}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  theme === 'cherry'
                    ? 'border-tint-strong bg-tint text-deep'
                    : 'border-line bg-white text-muted hover:border-tint-strong hover:text-ink'
                }`}
              >
                <span aria-hidden="true">{theme === 'cherry' ? '🌸' : '🎨'}</span>
                <span className="hidden sm:inline">{theme === 'cherry' ? 'Cherry' : 'Theme'}</span>
              </button>
              <span className="hidden sm:inline-flex">
                <StreakPill days={streak} />
              </span>
              <button
                ref={headerTriggerRef}
                type="button"
                onClick={() => openSetup('header')}
                aria-label={`Change exam, current ${state.exam} Preparation`}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-xs font-semibold whitespace-nowrap hover:border-tint-strong hover:bg-paper sm:text-sm"
              >
                <Icon name="cap" size={16} className="shrink-0 text-deep" />
                <span>{state.exam}</span>
                <Icon name="down" size={14} className="shrink-0 text-muted" />
              </button>
              <button
                type="button"
                aria-label={user.isGuest ? 'Sign in' : 'Sign out'}
                title={user.isGuest ? 'Sign in' : 'Sign out'}
                onClick={handleSignOut}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-white text-muted hover:border-tint-strong hover:bg-paper hover:text-ink md:hidden"
              >
                <Icon name={user.isGuest ? 'user' : 'logout'} size={16} />
              </button>
            </div>
          </div>
        </header>

        <main
          ref={mainRef}
          tabIndex={-1}
          key={view}
          className="mx-auto max-w-[1200px] animate-glide px-4 pt-8 pb-12 outline-none sm:px-6 lg:px-8"
          style={{ '--enter-x': `${direction * 16}px` } as CSSProperties}
        >
          {syncNotice && (
            <div
              role="status"
              className="mx-auto mb-5 flex max-w-[900px] items-center justify-between gap-3 rounded-xl border border-[#b7e4cc] bg-mint/75 px-4 py-2.5 text-sm font-semibold text-[#166534]"
            >
              <span>{syncNotice}</span>
              <button
                type="button"
                aria-label="Dismiss sync notice"
                onClick={() => setSyncNotice(null)}
                className="grid size-7 place-items-center rounded-lg hover:bg-white/60"
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          )}

          {view === 'Tracker' && (
            <TrackerView
              exam={state.exam}
              subjectList={subjectList}
              activeSubject={activeSubject}
              examPercent={examPercent}
              streak={streak}
              progress={progress}
              filter={filter}
              onSelectSubject={selectSubject}
              onFilterChange={setFilter}
              hasStep={hasStep}
              chapterCount={chapterCount}
              onToggleStep={toggleStep}
              onOpenProgress={() => selectView('Progress')}
            />
          )}

          {view === 'Today' && (
            <TodayView
              greetingName={firstName(user)}
              dateLabel={dateLabel}
              pledge={state.pledge}
              timerTriggerRef={timerTriggerRef}
              onToggleTask={togglePledgeTask}
              onStartTimer={(task, minutes) =>
                setAtleraSession({
                  taskName: tasks[task]?.name ?? 'Open study session',
                  minutes,
                  exam: state.exam,
                  streak,
                  progress: examPercent,
                  tasksDone: snapshot.tasks.completed,
                  tasksTotal: snapshot.tasks.total,
                  taskIndex: task,
                })
              }
            />
          )}

          {view === 'Calendar' && (
            <CalendarView
              userId={user.isGuest ? undefined : user.id}
              study={state.study}
              examTimeISO={smartPlan.examTimeISO}
              exam={state.exam}
              onToggleStudyDay={(dayKey) =>
                setState((prev) => ({
                  ...prev,
                  study: prev.study.includes(dayKey)
                    ? prev.study.filter((item) => item !== dayKey)
                    : [...prev.study, dayKey],
                }))
              }
            />
          )}

          {view === 'Smart Hub' && (
            <SmartHubView
              exam={state.exam}
              plan={smartPlan}
              onChange={setSmartPlan}
              onStartTopic={(planTopicId, label, minutes) =>
                setAtleraSession({
                  taskName: label,
                  minutes,
                  exam: state.exam,
                  streak,
                  progress: examPercent,
                  tasksDone: snapshot.tasks.completed,
                  tasksTotal: snapshot.tasks.total,
                  planTopicId,
                })
              }
            />
          )}

          {view === 'Streaks' && (
            <StreaksView
              isSignedIn={!user.isGuest}
              study={state.study}
              streak={streak}
              completedChapters={snapshot.subjects.reduce((sum, s) => sum + s.completedChapters, 0)}
              examPercent={examPercent}
              completedTasksToday={snapshot.tasks.completed}
              totalTasksToday={snapshot.tasks.total}
              distraction={state.distraction}
              distractionPledge={state.distractionPledge}
              onSetDistraction={(status) => {
                setState((prev) => ({ ...prev, distractionDate: today, distraction: status }))
                if (status === 'avoided') {
                  pushMinecraftToast({
                    variant: 'advancement',
                    title: 'Advancement Made!',
                    subtitle: 'Self Control',
                    icon: 'potion',
                  })
                }
              }}
              onSavePledge={(text) => setState((prev) => ({ ...prev, distractionPledge: text }))}
            />
          )}

          {view === 'Progress' && (
            <ProgressView
              snapshot={snapshot}
              study={state.study}
              onMakeProgress={() => {
                if (snapshot.weakestSubject) {
                  selectSubject(snapshot.weakestSubject.name)
                }
                selectView('Tracker')
              }}
              onOpenTasklist={() => selectView('Today')}
              onOpenSubject={(subject) => {
                selectSubject(subject)
                selectView('Tracker')
              }}
            />
          )}
          <footer className="mt-12 border-t border-line/70 pt-6 text-center text-xs font-medium text-muted">
            © 2026 <strong className="font-bold text-ink">Pledgeon</strong> · Production by{' '}
            <strong className="font-bold text-ink">Team Alum</strong>
          </footer>
        </main>
      </div>

      <WorkspaceNav mobile view={view} onSelect={selectView} />

      {atleraSession && (
        <AtleraConnectModal
          session={atleraSession}
          onClose={closeAtleraModal}
        />
      )}
      <MinecraftToastHost />
    </div>
  )
}
