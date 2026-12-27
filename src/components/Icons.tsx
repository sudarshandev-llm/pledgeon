import { useId, type CSSProperties } from 'react'

const icons = {
  book: (
    <>
      <path d="M12 6.5C9 4.2 5.8 4 2.7 5.1v13.3c3.1-1.1 6.3-.9 9.3 1.3 3-2.2 6.2-2.4 9.3-1.3V5.1C18.2 4 15 4.2 12 6.5v13.2" />
      <path d="M6.3 9.2a7 7 0 0 1 3 .6m-3 3a7 7 0 0 1 3 .6m5.4-3.6a7 7 0 0 1 3-.6m-3 4.2a7 7 0 0 1 3-.6" />
    </>
  ),
  today: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4m8-4v4M3 10h18m-13 5h3" />
    </>
  ),
  tracker: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M9 3v18m0-12h12m-12 6h12" />
    </>
  ),
  flame: (
    <path d="M12 22c-4.1 0-7-2.9-7-6.8 0-3.2 2-5.4 3.7-7.1.1 2 1.1 2.9 1.8 3.3 2-2.4 2.6-5.2 2.2-9.4 3.9 2.9 6.3 7.3 6.3 12 0 4.6-3 8-7 8Z" />
  ),
  chart: (
    <>
      <path d="M4 4v14a2 2 0 0 0 2 2h14M9 15v-3m5 3V8m5 7V5" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  check: <path d="m5 12 4 4L19 6" />,
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="5" width="14" height="16" rx="2" />
      <rect x="9" y="3" width="6" height="4" rx="1.5" fill="currentColor" stroke="none" />
      <path d="m9 14 2 2 4-4" />
    </>
  ),
  spark: (
    <path d="M12 2c.6 6.2 3.8 9.4 10 10-6.2.6-9.4 3.8-10 10-.6-6.2-3.8-9.4-10-10 6.2-.6 9.4-3.8 10-10Z" />
  ),
  sliders: (
    <>
      <path d="M4 7h16M4 17h16" />
      <circle cx="9" cy="7" r="2" fill="white" />
      <circle cx="15" cy="17" r="2" fill="white" />
    </>
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  play: <path d="M8 5.5 19 12 8 18.5z" fill="currentColor" strokeLinejoin="round" />,
  freeze: <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4l3 3 3-3m-6 16 3-3 3 3" />,
  bolt: <path d="m13 2-8 12h6l-1 8 9-12h-7z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  cap: <path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v5c3.5 2.7 8.5 2.7 12 0v-5m4-2v6" />,
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </>
  ),
  reset: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M10.6 10.6a2 2 0 1 0 2.8 2.8" />
      <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.1 4" />
      <path d="M6.6 6.6A17.8 17.8 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6" />
      <path d="m2 2 20 20" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.8-3.6 4.8-5 8-5s6.2 1.4 8 5" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <>
      <path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="3" />
      <path d="M8 2v4m8-4v4M3 10h18" />
    </>
  ),
  left: <path d="m15 6-6 6 6 6" />,
}

export type IconName = keyof typeof icons

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {icons[name]}
    </svg>
  )
}

export function Logo({ large = false }: { large?: boolean }) {
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-[11px] bg-white shadow-[0_6px_18px_-8px_rgba(0,68,229,0.4)] ring-1 ring-line ${
        large ? 'size-16 rounded-2xl p-2' : 'size-10 p-1.5'
      }`}
    >
      <img src="/pledgeon-logo.png" alt="" className="size-full object-contain" />
    </span>
  )
}

export function RealisticFlame({
  size = 20,
  embers = false,
  className,
}: {
  size?: number
  embers?: boolean
  className?: string
}) {
  const rawId = useId().replace(/:/g, '')
  const outerId = `flame-outer-${rawId}`
  const midId = `flame-mid-${rawId}`
  const coreId = `flame-core-${rawId}`
  const glowId = `flame-glow-${rawId}`

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="66%" r="48%">
          <stop offset="0%" stopColor="#FDBA74" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#F97316" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={outerId} x1="16" y1="29" x2="16" y2="3" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="28%" stopColor="#DC2626" />
          <stop offset="60%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>
        <linearGradient id={midId} x1="16" y1="28" x2="16" y2="9" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EA580C" />
          <stop offset="48%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <linearGradient id={coreId} x1="16" y1="27" x2="16" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="65%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>

      <circle cx="16" cy="20" r="14" fill={`url(#${glowId})`} />

      <g className="animate-flicker" style={{ transformOrigin: '16px 28px' }}>
        <path
          d="M16 29.2c-5.8 0-10-4-10-9.6 0-3.8 1.9-6.6 4-8.8.4-.4 1-.1.9.5-.1 1.7.7 3 1.7 3.5.3.2.7-.1.7-.5.2-3.5 1.8-7.4 4.8-10.7.4-.4 1-.1.9.4-.4 2.5.4 4.7 1.8 6.4 1.3-1 2.2-2.2 2.7-3.6.2-.5.9-.5 1 .1 1.1 3.7 1.5 6.9 1.5 10.6 0 7-4.3 11.7-10 11.7Z"
          fill={`url(#${outerId})`}
        />
        <path
          d="M16.1 28.4c-3.9 0-6.8-2.7-6.8-6.4 0-2.6 1.2-4.6 2.8-6.4.3-.3.8-.1.7.4-.1 1.2.4 2.2 1.2 2.6.2.1.5 0 .6-.3.3-2.5 1.5-5.1 3.3-7.1.3-.3.8-.1.7.3-.2 2.2.7 3.9 2.1 5.3 1.5 1.6 2.2 3.3 2.2 5.4 0 3.7-2.9 6.2-6.8 6.2Z"
          fill={`url(#${midId})`}
        />
        <g className="animate-flicker-inner" style={{ transformOrigin: '16px 27px' }}>
          <path
            d="M16 27.4c-2.2 0-3.8-1.5-3.8-3.6 0-1.9 1.3-3.5 2.7-5 .3-.3.7-.2.7.2.1 1.1.7 1.9 1.5 2.4.6-1 1-1.9 1.1-2.8 0-.4.5-.5.8-.2 1.2 1.4 1.9 3.1 1.9 4.9 0 2.4-2.1 4.1-4.9 4.1Z"
            fill={`url(#${coreId})`}
          />
          <ellipse cx="16" cy="25.2" rx="1.9" ry="1.4" fill="#FFFFFF" opacity="0.92" />
        </g>
      </g>

      {embers && (
        <>
          <circle
            cx="12"
            cy="12"
            r="1.1"
            fill="#FDE047"
            className="animate-ember"
            style={{ '--ember-x': '-3px' } as CSSProperties}
          />
          <circle
            cx="21"
            cy="14"
            r="0.9"
            fill="#FB923C"
            className="animate-ember"
            style={{ animationDelay: '0.9s', '--ember-x': '4px' } as CSSProperties}
          />
          <circle
            cx="16"
            cy="9"
            r="0.8"
            fill="#FEF08A"
            className="animate-ember"
            style={{ animationDelay: '1.6s', '--ember-x': '1px' } as CSSProperties}
          />
        </>
      )}
    </svg>
  )
}

export function HeroArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 260 144" className="h-auto w-full">
      <defs>
        <pattern id="pledgeon-paper-dot" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".8" fill="#6b93ef" opacity=".55" />
        </pattern>
      </defs>
      <path
        d="M46 108C35 86 51 49 82 30c37-23 82-21 115-1 30 18 31 53 9 76-24 25-131 39-160 3Z"
        fill="#ECF2FF"
      />
      <path
        d="M46 108C35 86 51 49 82 30c37-23 82-21 115-1 30 18 31 53 9 76-24 25-131 39-160 3Z"
        fill="url(#pledgeon-paper-dot)"
      />
      <ellipse cx="133" cy="118" rx="71" ry="7" fill="#D9E5FF" />
      <path
        d="M132 63c-20-18-42-27-69-24l-8 63c26-4 51 1 77 16 24-15 51-20 77-16l-8-63c-27-3-50 6-69 24Z"
        fill="#93B4F8"
        stroke="#1D4ED8"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M132 59c-20-18-42-27-64-25l-8 60c25-2 49 4 72 18 23-14 47-20 72-18l-8-60c-23-2-45 7-64 25Z"
        fill="#FAFBFD"
        stroke="#1D4ED8"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M132 59v53M73 75c15 0 32 5 46 13m-47-6c15 0 32 5 47 13m26-9c14-8 30-13 46-13m-46 20c14-8 30-13 47-13"
        fill="none"
        stroke="#6B93EF"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="m82 61 14-11 14 17z"
        fill="#D9E5FF"
        stroke="#1D4ED8"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="165" cy="62" r="13" fill="#DDF4EA" stroke="#1D4ED8" strokeWidth="1.3" />
      <path d="m156 70 18-17m-20 7 21 4" fill="none" stroke="#1D4ED8" strokeWidth="1" />
      <path
        d="M130 19c0 9 4 13 12 14-8 1-12 5-12 14-1-9-5-13-13-14 8-1 12-5 13-14ZM215 32c0 5 3 8 8 9-5 0-8 3-8 8-1-5-4-8-9-8 5-1 8-4 9-9ZM44 59c0 5 3 8 8 9-5 0-8 3-8 8-1-5-4-8-9-8 5-1 8-4 9-9Z"
        fill="#93B4F8"
        stroke="#1D4ED8"
        strokeWidth="1"
      />
      <circle cx="232" cy="68" r="3" fill="#1D4ED8" />
      <circle cx="92" cy="20" r="2.5" fill="#1D4ED8" />
    </svg>
  )
}

export default Icon
