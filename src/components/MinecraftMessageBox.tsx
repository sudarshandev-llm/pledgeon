import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export type MinecraftMessageBoxVariant = 'classic' | 'dark'

export type MinecraftMessageBoxProps = {
  isOpen: boolean
  title: string
  message: string
  icon?: ReactNode
  variant?: MinecraftMessageBoxVariant
  confirmText: string
  cancelText?: string
  onConfirm: () => void
  onCancel?: () => void
}

export default function MinecraftMessageBox({
  isOpen,
  title,
  message,
  icon,
  variant = 'classic',
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
}: MinecraftMessageBoxProps) {
  const titleId = useId()
  const descId = useId()
  const confirmBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    confirmBtnRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (onCancel) onCancel()
        else onConfirm()
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onCancel, onConfirm])

  if (!isOpen) return null

  const isDark = variant === 'dark'

  return createPortal(
    <div
      className="mc-backdrop fixed inset-0 z-50 grid place-items-center p-4"
      role="presentation"
      onClick={() => {
        if (onCancel) onCancel()
        else onConfirm()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(e) => e.stopPropagation()}
        className={`mc-panel ${isDark ? 'mc-panel--dark' : 'mc-panel--classic'} w-full max-w-[520px] p-5 sm:p-6`}
      >
        <div className="flex items-start gap-4">
          {icon && (
            <div className="mc-slot grid size-12 shrink-0 place-items-center" aria-hidden="true">
              <div className="grid size-8 place-items-center">{icon}</div>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className={`${isDark ? 'mc-title--dark' : 'mc-title--classic'} text-[13px] leading-[1.6] break-words sm:text-[15px]`}
            >
              {title}
            </h2>
            <p
              id={descId}
              className={`${isDark ? 'mc-body--dark' : 'mc-body--classic'} mt-3 text-[11px] break-words sm:text-[12px]`}
            >
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {cancelText && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="mc-btn min-h-11 px-4 py-2 text-[11px] sm:text-[12px]"
            >
              <span>{cancelText}</span>
            </button>
          )}
          <button
            ref={confirmBtnRef}
            type="button"
            onClick={onConfirm}
            className="mc-btn min-h-11 px-5 py-2 text-[11px] sm:text-[12px]"
          >
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
