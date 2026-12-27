import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from './Icons'
import { button, card, outline, primary } from './UI'

export const DEFAULT_ATLERA_URL = 'https://atlera-timer.vercel.app/'
const ATLERA_URL_KEY = 'pledgeon:atlera-url:v1'

export type AtleraLaunchContext = {
  taskName: string
  minutes: number
  exam?: string
  streak?: number
  progress?: number
  tasksDone?: number
  tasksTotal?: number
  taskIndex?: number
  planTopicId?: string
}

export function loadAtleraUrl(): string {
  try {
    return window.localStorage.getItem(ATLERA_URL_KEY)?.trim() || DEFAULT_ATLERA_URL
  } catch {
    return DEFAULT_ATLERA_URL
  }
}

export function saveAtleraUrl(url: string): void {
  try {
    const trimmed = url.trim()
    if (trimmed) window.localStorage.setItem(ATLERA_URL_KEY, trimmed)
    else window.localStorage.setItem(ATLERA_URL_KEY, DEFAULT_ATLERA_URL)
  } catch {
    // Ignore storage errors.
  }
}

export function buildAtleraLaunchUrl(baseUrl: string, ctx: AtleraLaunchContext): string | null {
  try {
    const parsed = new URL(baseUrl.trim())
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
    parsed.searchParams.set('source', 'pledgeon')
    parsed.searchParams.set('task', ctx.taskName)
    parsed.searchParams.set('minutes', String(ctx.minutes))
    if (ctx.exam) parsed.searchParams.set('exam', ctx.exam)
    if (typeof ctx.streak === 'number') parsed.searchParams.set('streak', String(ctx.streak))
    if (typeof ctx.progress === 'number') parsed.searchParams.set('progress', String(ctx.progress))
    if (typeof ctx.tasksDone === 'number') parsed.searchParams.set('tasksDone', String(ctx.tasksDone))
    if (typeof ctx.tasksTotal === 'number') parsed.searchParams.set('tasksTotal', String(ctx.tasksTotal))
    if (typeof ctx.taskIndex === 'number' && ctx.taskIndex >= 0) {
      parsed.searchParams.set('taskIndex', String(ctx.taskIndex))
    }
    if (ctx.planTopicId) parsed.searchParams.set('planTopicId', ctx.planTopicId)
    parsed.searchParams.set('returnUrl', window.location.origin)
    return parsed.toString()
  } catch {
    return null
  }
}

export default function AtleraConnectModal({
  session,
  onClose,
}: {
  session: AtleraLaunchContext
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [url, setUrl] = useState(() => loadAtleraUrl())
  const [editingUrl, setEditingUrl] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    const el = dialogRef.current
    el?.showModal()
    return () => el?.close()
  }, [])

  const launchUrl = buildAtleraLaunchUrl(url, session)

  const handleSave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = url.trim() || DEFAULT_ATLERA_URL
    if (!buildAtleraLaunchUrl(trimmed, session)) {
      setError('Enter a valid http:// or https:// URL for your Atlera timer app.')
      return
    }
    setUrl(trimmed)
    setError(null)
    saveAtleraUrl(trimmed)
    setSavedNotice(true)
    setEditingUrl(false)
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="atlera-connect-title"
      className={`${card} fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md animate-rise overflow-y-auto p-6 text-left text-ink backdrop:bg-ink/45 backdrop:backdrop-blur-[2px]`}
    >
      <button
        type="button"
        aria-label="Close Atlera connection dialog"
        onClick={onClose}
        className="absolute top-3 right-3 grid size-10 place-items-center rounded-[10px] text-muted hover:bg-paper hover:text-ink"
      >
        <Icon name="close" size={18} />
      </button>

      <div className="flex items-center gap-3">
        <span className="inline-grid size-11 shrink-0 place-items-center rounded-xl bg-tint text-deep">
          <Icon name="clock" size={22} />
        </span>
        <div>
          <h2 id="atlera-connect-title" className="text-lg font-bold tracking-[-.02em]">
            Open in Atlera
          </h2>
          <p className="text-xs font-medium text-muted">Syncs your Pledgeon task, streak &amp; progress</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-tint-strong bg-tint/55 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-[0.06em] text-deep uppercase">Ready to launch</span>
          <span className="rounded-full bg-mint px-2 py-0.5 text-[11px] font-bold text-[#166534]">Linked</span>
        </div>
        <div className="mt-1.5 text-sm font-bold text-ink">{session.taskName}</div>
        <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-xs font-medium text-muted tabular-nums">
          <span>{session.minutes} min</span>
          {session.exam && <span>· {session.exam}</span>}
          {typeof session.progress === 'number' && <span>· {session.progress}% syllabus</span>}
          {typeof session.streak === 'number' && <span>· {session.streak}d streak</span>}
        </div>
      </div>

      {editingUrl ? (
        <form onSubmit={handleSave} noValidate className="mt-4 space-y-2">
          <label htmlFor="atlera-url-input" className="block text-xs font-semibold text-ink">
            Atlera app URL
          </label>
          <div className="flex gap-2">
            <input
              id="atlera-url-input"
              type="url"
              placeholder={DEFAULT_ATLERA_URL}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                setSavedNotice(false)
                setError(null)
              }}
              className="min-h-11 min-w-0 flex-1 rounded-[10px] border border-line bg-pane px-3 text-base text-ink placeholder:text-muted/70 focus:border-accent sm:min-h-10 sm:text-sm"
            />
            <button type="submit" className={`${outline} min-h-11 px-3 text-xs sm:min-h-10`}>
              Save
            </button>
          </div>
          {error && (
            <p role="alert" className="text-xs font-medium text-[#922d2d]">
              {error}
            </p>
          )}
        </form>
      ) : (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
          <span className="truncate">{url}</span>
          <button
            type="button"
            onClick={() => setEditingUrl(true)}
            className="shrink-0 font-semibold text-deep hover:underline"
          >
            Change
          </button>
        </div>
      )}

      {savedNotice && (
        <p role="status" className="mt-2 text-xs font-semibold text-[#166534]">
          Atlera URL updated.
        </p>
      )}

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onClose} className={button}>
          Cancel
        </button>
        {launchUrl && (
          <a
            href={launchUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className={primary}
          >
            Launch Atlera <Icon name="arrow" size={16} />
          </a>
        )}
      </div>
    </dialog>
  )
}
