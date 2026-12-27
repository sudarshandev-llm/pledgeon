const SOUND_KEY = 'pledgeon:mc-sound:v1'
const LEVEL_UP_URL = '/sounds/minecraft-level-up.mp3'

let audioCtx: AudioContext | null = null
let levelUpAudio: HTMLAudioElement | null = null

function getContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      audioCtx = new Ctx()
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume()
    }
    return audioCtx
  } catch {
    return null
  }
}

function getLevelUpAudio(): HTMLAudioElement | null {
  try {
    if (!levelUpAudio) {
      levelUpAudio = new Audio(LEVEL_UP_URL)
      levelUpAudio.preload = 'auto'
      levelUpAudio.volume = 0.85
    }
    return levelUpAudio
  } catch {
    return null
  }
}

export function isMcSoundEnabled(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}

export function setMcSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off')
  } catch {
    // Ignore storage errors.
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
) {
  const start = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

function playFallbackChime(): void {
  const ctx = getContext()
  if (!ctx) return
  playTone(ctx, 523.25, 0.0, 0.38, 'triangle', 0.14)
  playTone(ctx, 659.25, 0.08, 0.42, 'triangle', 0.13)
  playTone(ctx, 783.99, 0.16, 0.52, 'triangle', 0.14)
  playTone(ctx, 1046.5, 0.25, 0.72, 'sine', 0.12)
}

/**
 * Plays the user-selected Minecraft Level Up sound (/sounds/minecraft-level-up.mp3).
 */
export function playAdvancementSound(): void {
  if (!isMcSoundEnabled()) return
  const audio = getLevelUpAudio()
  if (!audio) {
    playFallbackChime()
    return
  }
  try {
    audio.currentTime = 0
    void audio.play().catch(() => {
      playFallbackChime()
    })
  } catch {
    playFallbackChime()
  }
}

/**
 * Soft XP-orb reminder chime.
 */
export function playReminderSound(): void {
  if (!isMcSoundEnabled()) return
  const ctx = getContext()
  if (!ctx) return

  const start = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(660, start)
  osc.frequency.exponentialRampToValueAtTime(1046.5, start + 0.11)

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + 0.3)

  playTone(ctx, 1318.5, 0.08, 0.22, 'triangle', 0.06)
}

/**
 * Crisp woody Minecraft GUI button click.
 */
export function playClickSound(): void {
  if (!isMcSoundEnabled()) return
  const ctx = getContext()
  if (!ctx) return
  playTone(ctx, 420, 0.0, 0.045, 'square', 0.04)
}
