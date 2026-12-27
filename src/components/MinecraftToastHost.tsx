import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import PixelIcon, { type PixelIconKind } from './PixelIcons'
import { playAdvancementSound, playReminderSound } from '../utils/mcSounds'

export type McToastItem = {
  id: string
  variant: 'advancement' | 'reminder'
  title: string
  subtitle: string
  icon: PixelIconKind
  cornerIcon?: PixelIconKind
}

const TOAST_EVENT = 'pledgeon:mc-toast'
const DISPLAY_MS = 5200
const EXIT_MS = 280

export function pushMinecraftToast(toast: Omit<McToastItem, 'id'>, playSound = true): void {
  const payload: McToastItem = {
    ...toast,
    id: `mct-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
  }
  if (playSound) {
    if (toast.variant === 'advancement') playAdvancementSound()
    else playReminderSound()
  }
  window.dispatchEvent(new CustomEvent<McToastItem>(TOAST_EVENT, { detail: payload }))
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: McToastItem
  onDismiss: (id: string) => void
}) {
  const [exiting, setExiting] = useState(false)
  const [paused, setPaused] = useState(false)
  const remainingRef = useRef(DISPLAY_MS)
  const startedAtRef = useRef(Date.now())

  useEffect(() => {
    if (exiting || paused) return
    startedAtRef.current = Date.now()
    const timeout = window.setTimeout(() => {
      setExiting(true)
    }, remainingRef.current)
    return () => {
      window.clearTimeout(timeout)
      remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current))
    }
  }, [exiting, paused])

  useEffect(() => {
    if (!exiting) return
    const timeout = window.setTimeout(() => onDismiss(toast.id), EXIT_MS)
    return () => window.clearTimeout(timeout)
  }, [exiting, onDismiss, toast.id])

  const isAdv = toast.variant === 'advancement'

  return (
    <button
      type="button"
      onClick={() => setExiting(true)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-label={`${toast.title}: ${toast.subtitle}. Click to dismiss.`}
      className={`mc-toast pointer-events-auto relative flex w-full items-center gap-3.5 overflow-hidden px-4 py-3 text-left ${
        isAdv ? 'mc-toast--dark' : 'mc-toast--light'
      } ${exiting ? 'mc-toast--exit' : 'mc-toast--enter'}`}
    >
      {/* Subtle glint sweep on advancement toasts */}
      {isAdv && <span aria-hidden="true" className="mc-toast-glint" />}

      {/* Recessed pixel icon slot */}
      <div
        className={`relative grid size-11 shrink-0 place-items-center ${
          isAdv ? 'mc-toast-icon--dark' : 'mc-toast-icon--light'
        }`}
        aria-hidden="true"
      >
        <PixelIcon kind={toast.icon} size={30} />
        {toast.cornerIcon && (
          <span className="mc-toast-corner grid size-5 place-items-center">
            <PixelIcon kind={toast.cornerIcon} size={14} />
          </span>
        )}
      </div>

      {/* Crisp pixel title + subtitle */}
      <div className="min-w-0 flex-1 py-0.5">
        <div
          className={`text-[11px] leading-[1.45] font-normal tracking-[0.02em] break-words sm:text-[12px] ${
            isAdv ? 'mc-toast-title--adv' : 'mc-toast-title--rem'
          }`}
        >
          {toast.title}
        </div>
        <div
          className={`mt-1.5 text-[10px] leading-[1.5] break-words sm:text-[10.5px] ${
            isAdv ? 'mc-toast-sub--adv' : 'mc-toast-sub--rem'
          }`}
        >
          {toast.subtitle}
        </div>
      </div>

      {/* Subtle dismiss glyph */}
      <span
        aria-hidden="true"
        className={`self-start text-[10px] leading-none opacity-55 ${isAdv ? 'text-white' : 'text-[#3F3F3F]'}`}
      >
        ×
      </span>

      {/* Pixel countdown bar draining along the bottom edge */}
      <span
        aria-hidden="true"
        className={`mc-toast-timer ${isAdv ? 'mc-toast-timer--adv' : 'mc-toast-timer--rem'}`}
        style={{
          animationDuration: `${DISPLAY_MS}ms`,
          animationPlayState: paused || exiting ? 'paused' : 'running',
        }}
      />
    </button>
  )
}

export default function MinecraftToastHost() {
  const [toasts, setToasts] = useState<McToastItem[]>([])

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<McToastItem>).detail
      if (!detail) return
      setToasts((prev) => [...prev.slice(-2), detail])
    }

    window.addEventListener(TOAST_EVENT, onToast)
    return () => window.removeEventListener(TOAST_EVENT, onToast)
  }, [])

  if (toasts.length === 0) return null

  return createPortal(
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed top-4 right-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2.5"
    >
      {toasts.map((toast) => (
        <ToastCard
          key={toast.id}
          toast={toast}
          onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
        />
      ))}
    </div>,
    document.body,
  )
}
