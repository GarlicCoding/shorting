import { useEffect, useRef } from 'react'
import type { Interest } from '../types'
import { INTEREST_STYLE } from '../data/options'

// A generated "video" for sample clips: an animated gradient with floating emoji.
// Seeded by clip id so every clip looks different but stable.
function rng(seed: string) {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296
}

const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function MotionScene({ seed, interest, active }: { seed: string; interest: Interest; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const { palette, emoji } = INTEREST_STYLE[interest]
    const rand = rng(seed)
    const hueShift = rand() * Math.PI * 2
    const parts = Array.from({ length: 16 }, () => ({ x: rand(), y: rand(), s: 0.03 + rand() * 0.05, v: 0.02 + rand() * 0.05, p: rand() * 6 }))
    let w = 0
    let h = 0
    let raf = 0
    const start = performance.now()

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.max(1, w * dpr)
      canvas.height = Math.max(1, h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      const t = (now - start) / 1000
      const a = t * 0.25 + hueShift
      const g = ctx.createLinearGradient(w / 2 + Math.cos(a) * w, h / 2 + Math.sin(a) * h, w / 2 - Math.cos(a) * w, h / 2 - Math.sin(a) * h)
      g.addColorStop(0, palette[0])
      g.addColorStop(1, palette[1])
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      // soft light blobs
      for (let i = 0; i < 3; i++) {
        const bx = w * (0.5 + 0.35 * Math.sin(t * 0.3 + i * 2 + hueShift))
        const by = h * (0.5 + 0.35 * Math.cos(t * 0.23 + i * 1.7))
        const r = Math.max(w, h) * 0.35
        const rg = ctx.createRadialGradient(bx, by, 0, bx, by, r)
        rg.addColorStop(0, 'rgba(255,255,255,0.28)')
        rg.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = rg
        ctx.fillRect(0, 0, w, h)
      }

      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const unit = Math.min(w, h)
      for (const p of parts) {
        const y = (((p.y - t * p.v) % 1) + 1) % 1
        const x = p.x + Math.sin(t + p.p) * 0.03
        ctx.globalAlpha = 0.55
        ctx.font = `${unit * p.s * 2}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`
        ctx.fillText(emoji, x * w, y * h * 1.1 - h * 0.05)
      }
      ctx.globalAlpha = 1
      ctx.font = `${unit * 0.32}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`
      ctx.fillText(emoji, w / 2, h * 0.42 + Math.sin(t * 1.6) * unit * 0.03)
    }

    const loop = (now: number) => {
      draw(now)
      raf = requestAnimationFrame(loop)
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      draw(performance.now())
    })
    ro.observe(canvas)
    if (active && !reduceMotion) raf = requestAnimationFrame(loop)
    else draw(start + 2000)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [seed, interest, active])

  return <canvas ref={ref} className="media" aria-hidden="true" />
}
