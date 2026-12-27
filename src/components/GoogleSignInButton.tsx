import { useEffect, useRef, useState } from 'react'
import { getSupabase, isSupabaseConfigured } from '../services/supabaseClient'
import { GoogleMark } from './GooglePickerModal'
import { outline } from './UI'

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string
            nonce?: string
            callback: (response: { credential?: string }) => void
            auto_select?: boolean
            cancel_on_tap_outside?: boolean
            ux_mode?: 'popup' | 'redirect'
          }) => void
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: 'standard' | 'icon'
              theme?: 'outline' | 'filled_blue' | 'filled_black'
              size?: 'large' | 'medium' | 'small'
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
              shape?: 'rectangular' | 'pill' | 'circle' | 'square'
              logo_alignment?: 'left' | 'center'
              width?: number
            },
          ) => void
        }
      }
    }
  }
}

const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || ''

async function createNoncePair(): Promise<{ rawNonce: string; hashedNonce: string }> {
  const bytes = new Uint8Array(24)
  crypto.getRandomValues(bytes)
  const rawNonce = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawNonce))
  const hashedNonce = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  return { rawNonce, hashedNonce }
}

export const isDirectGoogleConfigured = Boolean(isSupabaseConfigured && googleClientId)

export default function GoogleSignInButton({
  text = 'continue_with',
  compact = false,
  disabled = false,
  onSignedIn,
  onFallbackClick,
  onError,
}: {
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
  compact?: boolean
  disabled?: boolean
  onSignedIn: (user: { id: string; email?: string; user_metadata?: Record<string, unknown> }) => Promise<void> | void
  onFallbackClick: () => void
  onError: (message: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const onSignedInRef = useRef(onSignedIn)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onSignedInRef.current = onSignedIn
    onErrorRef.current = onError
  }, [onSignedIn, onError])

  useEffect(() => {
    if (!isDirectGoogleConfigured) return
    let cancelled = false
    let pollTimer: number | undefined

    const mount = async () => {
      const gis = window.google?.accounts?.id
      const el = containerRef.current
      if (!gis || !el) return false

      try {
        const { rawNonce, hashedNonce } = await createNoncePair()
        if (cancelled) return true

        gis.initialize({
          client_id: googleClientId,
          nonce: hashedNonce,
          ux_mode: 'popup',
          callback: async (response) => {
            if (!response.credential) {
              onErrorRef.current('Google sign-in did not return a credential. Please try again.')
              return
            }
            setBusy(true)
            try {
              const supabase = await getSupabase()
              if (!supabase) {
                onErrorRef.current('Supabase client failed to load. Please refresh and try again.')
                return
              }
              const { data, error } = await supabase.auth.signInWithIdToken({
                provider: 'google',
                token: response.credential,
                nonce: rawNonce,
              })
              if (error) {
                onErrorRef.current(error.message)
                return
              }
              if (data.user) {
                await onSignedInRef.current({
                  id: data.user.id,
                  email: data.user.email,
                  user_metadata: (data.user.user_metadata as Record<string, unknown> | undefined) ?? {},
                })
              }
            } catch {
              onErrorRef.current('Could not complete Google sign-in. Please try again.')
            } finally {
              setBusy(false)
            }
          },
        })

        const measured = Math.floor(el.parentElement?.clientWidth || (compact ? 180 : 340))
        const buttonWidth = Math.max(160, Math.min(compact ? 220 : 380, measured))
        el.innerHTML = ''
        gis.renderButton(el, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text,
          shape: 'rectangular',
          logo_alignment: 'left',
          width: buttonWidth,
        })
        setReady(true)
        return true
      } catch {
        return false
      }
    }

    let attempts = 0
    const tryMount = async () => {
      if (cancelled) return
      const mounted = await mount()
      if (!mounted && attempts < 20) {
        attempts += 1
        pollTimer = window.setTimeout(() => void tryMount(), 250)
      }
    }

    void tryMount()
    return () => {
      cancelled = true
      if (pollTimer) window.clearTimeout(pollTimer)
    }
  }, [compact, text])

  if (!isDirectGoogleConfigured) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onFallbackClick}
        className={`${outline} min-h-11 w-full hover:border-tint-strong disabled:opacity-60 ${compact ? 'text-xs' : ''}`}
      >
        <GoogleMark size={compact ? 16 : 18} />
        {compact ? 'Google' : 'Continue with Google'}
      </button>
    )
  }

  return (
    <div className="relative flex min-h-11 w-full items-center justify-center">
      <div
        ref={containerRef}
        className={`flex w-full items-center justify-center ${busy || disabled ? 'pointer-events-none opacity-60' : ''}`}
      />
      {!ready && (
        <button
          type="button"
          disabled={disabled || busy}
          onClick={onFallbackClick}
          className={`${outline} absolute inset-0 min-h-11 w-full hover:border-tint-strong disabled:opacity-60 ${compact ? 'text-xs' : ''}`}
        >
          <GoogleMark size={compact ? 16 : 18} />
          {compact ? 'Google' : 'Continue with Google'}
        </button>
      )}
    </div>
  )
}
