import { useEffect, useRef } from 'react'

type Petal = {
  x: number
  y: number
  size: number
  speedX: number
  speedY: number
  phase: number
  spin: number
  color: string
  opacity: number
}

type Cloud = {
  x: number
  y: number
  w: number
  h: number
  speed: number
}

const PETAL_COLORS = ['#FBCFE8', '#F9A8D4', '#F472B6', '#FDF2F8', '#FDE2E4']

function drawVoxelTree(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  groundY: number,
  scale: number,
  sway: number,
) {
  const b = Math.max(6, Math.round(10 * scale))
  const snap = (v: number) => Math.round(v / 2) * 2

  // Curved Minecraft cherry log trunk
  const trunk = [
    [0, -1],
    [0, -2],
    [0, -3],
    [1, -4],
    [1, -5],
    [2, -6],
    [2, -7],
  ]
  ctx.fillStyle = '#3D1E26'
  for (const [tx, ty] of trunk) {
    ctx.fillRect(snap(baseX + tx * b + sway * (Math.abs(ty) / 7)), snap(groundY + ty * b), b, b + 1)
  }
  ctx.fillStyle = '#5B2E3A'
  for (const [tx, ty] of trunk) {
    ctx.fillRect(
      snap(baseX + tx * b + sway * (Math.abs(ty) / 7)),
      snap(groundY + ty * b),
      Math.max(2, b * 0.35),
      b + 1,
    )
  }

  // Secondary branch
  ctx.fillStyle = '#3D1E26'
  ctx.fillRect(snap(baseX - b + sway * 0.65), snap(groundY - 5 * b), b, b)
  ctx.fillRect(snap(baseX - 2 * b + sway * 0.75), snap(groundY - 6 * b), b, b)

  // Blocky voxel cherry canopy layers
  const canopyOffsets: Array<[number, number, number, string]> = [
    // Deep pink underside
    [-3, -6, 9, '#DB6B97'],
    [-2, -5, 7, '#DB6B97'],
    // Mid cherry pink
    [-4, -7, 11, '#F48FB1'],
    [-3, -8, 10, '#F9A8D4'],
    [-2, -9, 8, '#F9A8D4'],
    // Sunlit top highlights
    [-1, -10, 6, '#FBCFE8'],
    [-3, -8, 3, '#FCE7F3'],
    [1, -9, 3, '#FDF2F8'],
    [4, -7, 3, '#FCE7F3'],
    // Hanging blossom tufts (classic Minecraft cherry look)
    [-4, -6, 1, '#F9A8D4'],
    [5, -6, 1, '#F9A8D4'],
    [6, -5, 1, '#FBCFE8'],
    [-3, -4, 1, '#FBCFE8'],
    [2, -4, 1, '#F48FB1'],
  ]

  for (const [cx, cy, span, color] of canopyOffsets) {
    ctx.fillStyle = color
    ctx.fillRect(
      snap(baseX + cx * b + sway * (Math.abs(cy) / 8)),
      snap(groundY + cy * b),
      span * b,
      b + 1,
    )
  }
}

export default function CherryBlossomBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let frameId = 0
    let petals: Petal[] = []
    let clouds: Cloud[] = []
    let startTime = performance.now()
    let paused = document.hidden

    const seedScene = () => {
      const petalCount = Math.min(58, Math.max(24, Math.round(width / 24)))
      petals = Array.from({ length: petalCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 3 + Math.floor(Math.random() * 4),
        speedX: 16 + Math.random() * 24,
        speedY: 14 + Math.random() * 26,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 2.4,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        opacity: 0.65 + Math.random() * 0.35,
      }))

      clouds = Array.from({ length: 5 }, (_, i) => ({
        x: (i / 5) * width + Math.random() * 80,
        y: height * (0.09 + (i % 3) * 0.08),
        w: 72 + (i % 3) * 34,
        h: 16 + (i % 2) * 8,
        speed: 4 + (i % 3) * 2.2,
      }))
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seedScene()
    }

    const drawFrame = (elapsedSec: number) => {
      const isCompact = width < 768

      // Pastel Minecraft cherry-grove sunrise sky
      const sky = ctx.createLinearGradient(0, 0, 0, height)
      sky.addColorStop(0, '#BAE6FD')
      sky.addColorStop(0.36, '#E0E7FF')
      sky.addColorStop(0.66, '#FCE7F3')
      sky.addColorStop(1, '#FBCFE8')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, width, height)

      // Soft blocky sun + warm halo
      const sunX = width * (isCompact ? 0.72 : 0.78)
      const sunY = height * (isCompact ? 0.24 : 0.2)
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, isCompact ? 110 : 190)
      sunGlow.addColorStop(0, 'rgba(255, 251, 235, 0.92)')
      sunGlow.addColorStop(0.35, 'rgba(253, 230, 138, 0.35)')
      sunGlow.addColorStop(1, 'rgba(251, 207, 232, 0)')
      ctx.fillStyle = sunGlow
      ctx.fillRect(0, 0, width, height)

      const sunSize = isCompact ? 30 : 44
      ctx.fillStyle = '#FFFBEB'
      ctx.fillRect(Math.round(sunX - sunSize / 2), Math.round(sunY - sunSize / 2), sunSize, sunSize)

      // Subtle diagonal sun shafts
      ctx.save()
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
      for (let i = 0; i < 3; i++) {
        const rx = sunX - 180 - i * 160 + Math.sin(elapsedSec * 0.25 + i) * 18
        ctx.beginPath()
        ctx.moveTo(rx, 0)
        ctx.lineTo(rx + 68, 0)
        ctx.lineTo(rx - 140, height)
        ctx.lineTo(rx - 220, height)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()

      // Drifting Minecraft-style flat blocky clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
      for (const cloud of clouds) {
        const cx = ((cloud.x + elapsedSec * cloud.speed) % (width + cloud.w + 80)) - cloud.w
        ctx.fillRect(Math.round(cx), Math.round(cloud.y), cloud.w, cloud.h)
        ctx.fillRect(Math.round(cx + cloud.w * 0.2), Math.round(cloud.y - cloud.h * 0.45), cloud.w * 0.55, cloud.h * 0.5)
      }

      // Distant misty voxel mountains
      const horizonY = height * (isCompact ? 0.68 : 0.74)
      ctx.fillStyle = 'rgba(196, 181, 253, 0.34)'
      const step = isCompact ? 28 : 42
      for (let x = 0; x < width + step; x += step) {
        const peak = Math.sin(x * 0.008) * 26 + Math.cos(x * 0.017) * 18
        ctx.fillRect(x, Math.round(horizonY - 56 - peak), step + 1, height)
      }

      // Rolling sunlit cherry-grove hills (voxel stepped)
      ctx.fillStyle = '#9CD3A2'
      for (let x = 0; x < width + 24; x += 24) {
        const hill = Math.sin(x * 0.006 + 1.2) * 18 + Math.cos(x * 0.012) * 10
        ctx.fillRect(x, Math.round(horizonY - 12 - hill), 25, height)
      }

      // Foreground grass blocks
      const groundY = height * (isCompact ? 0.84 : 0.85)
      ctx.fillStyle = '#75B87E'
      ctx.fillRect(0, Math.round(groundY), width, height - groundY)
      ctx.fillStyle = '#5B9A65'
      ctx.fillRect(0, Math.round(groundY + 12), width, height - groundY)

      // Scattered pink fallen petal blocks on the grass
      ctx.fillStyle = '#F9A8D4'
      for (let x = 16; x < width; x += 48) {
        const jitter = ((x * 37) % 18)
        ctx.fillRect(x + jitter, Math.round(groundY + 2 + (x % 3) * 3), 8, 4)
        ctx.fillStyle = x % 96 === 0 ? '#FCE7F3' : '#F9A8D4'
      }

      // Iconic blocky cherry blossom trees
      const sway = Math.sin(elapsedSec * 0.9) * 3.5
      if (isCompact) {
        drawVoxelTree(ctx, width * 0.2, groundY + 4, 0.78, sway)
        drawVoxelTree(ctx, width * 0.82, groundY + 6, 0.62, -sway * 0.8)
      } else {
        drawVoxelTree(ctx, width * 0.14, groundY + 6, 1.12, sway)
        drawVoxelTree(ctx, width * 0.86, groundY + 4, 1.24, -sway * 0.85)
        drawVoxelTree(ctx, width * 0.68, groundY + 2, 0.72, sway * 0.6)
      }

      // Falling drifting pixel petals
      for (const p of petals) {
        const dt = elapsedSec
        const px = ((p.x + p.speedX * dt + Math.sin(dt * 1.4 + p.phase) * 20) % (width + 20)) - 10
        const py = ((p.y + p.speedY * dt) % (height + 20)) - 10
        ctx.save()
        ctx.translate(px, py)
        ctx.rotate(dt * p.spin + p.phase)
        ctx.globalAlpha = p.opacity
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.72)
        ctx.restore()
      }
    }

    const loop = (now: number) => {
      if (paused) return
      drawFrame((now - startTime) / 1000)
      frameId = window.requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      paused = document.hidden
      if (!paused && !reducedMotion) {
        startTime = performance.now()
        frameId = window.requestAnimationFrame(loop)
      }
    }

    resize()
    drawFrame(0)
    if (!reducedMotion) {
      frameId = window.requestAnimationFrame(loop)
    }

    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[50dvh] overflow-hidden md:h-full"
    >
      <canvas ref={canvasRef} className="block size-full" />
      {/* Soft fade into blush surface at the bottom of the Android half-cut backdrop */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-[#FFF7FA] md:bg-linear-to-b md:from-white/15 md:via-transparent md:to-white/30" />
    </div>
  )
}
