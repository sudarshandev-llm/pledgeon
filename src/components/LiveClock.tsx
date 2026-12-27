import { useEffect, useState } from 'react'

export default function LiveClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(id)
  }, [])

  const dateText = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
  const timeText = now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

  return (
    <span
      aria-label={`Current date and time: ${dateText}, ${timeText}`}
      className="hidden text-xs font-medium whitespace-nowrap text-muted tabular-nums lg:inline"
    >
      {dateText} · {timeText}
    </span>
  )
}
