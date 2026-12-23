"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

/**
 * Background — Animated dot grid (every page except home,
 * which has its own: TileBackground).
 * A full-page matrix of dots that fades in and out together, first orange,
 * then blue. A circular "lens" around the
 * cursor zooms + brightens the dots it passes over.
 * Brand palette only. Canvas, DPR-capped, pauses when hidden.
 * Runs even with prefers-reduced-motion: it is a slow colour fade and the
 * lens only answers the cursor, so nothing travels across the screen. Windows
 * reports that preference whenever its "Animation effects" setting is off.
 */
const BLUE = [4, 59, 115]
const ORANGE = [255, 107, 0]
const GAP = 30
const LENS = 150 // cursor zoom radius

export function ConstellationBackground() {
  return usePathname() === "/" ? null : <DotGrid />
}

function DotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    const DPR = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = 0, h = 0
    const mouse = { x: -9999, y: -9999 }

    const build = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.floor(w * DPR)
      canvas.height = Math.floor(h * DPR)
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
    }

    // total cycle: orange fades in->bright->out, then blue fades in->bright->out
    // (slow + smooth — full orange+blue loop spans 16s)
    const CYCLE = 16000

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)

      // one global colour + brightness for the WHOLE grid (no spatial mixing)
      const phase = (t % CYCLE) / CYCLE // 0..1
      const firstHalf = phase < 0.5
      const local = firstHalf ? phase / 0.5 : (phase - 0.5) / 0.5 // 0..1 within the colour
      const brightness = Math.sin(local * Math.PI) // 0 -> 1 -> 0 (in then out)
      const base = firstHalf ? ORANGE : BLUE
      const baseAlpha = 0.08 + brightness * 0.62
      const baseSize = 1.2 + brightness * 1.5

      const colour = base.join(",")

      // Dots away from the cursor all look alike, so they are painted as one shape
      ctx.fillStyle = `rgba(${colour},${baseAlpha})`
      ctx.beginPath()
      const underLens: [x: number, y: number, lens: number][] = []
      for (let x = GAP / 2; x < w; x += GAP) {
        for (let y = GAP / 2; y < h; y += GAP) {
          const dm = Math.hypot(x - mouse.x, y - mouse.y)
          if (dm < LENS) {
            underLens.push([x, y, Math.cos((dm / LENS) * (Math.PI / 2))])
            continue
          }
          ctx.moveTo(x + baseSize, y)
          ctx.arc(x, y, baseSize, 0, Math.PI * 2)
        }
      }
      ctx.fill()

      // circular cursor lens — local zoom + brighten (same colour)
      for (const [x, y, lens] of underLens) {
        ctx.fillStyle = `rgba(${colour},${Math.min(1, baseAlpha + lens * 0.5)})`
        ctx.beginPath()
        ctx.arc(x, y, baseSize + lens * 4.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    let raf = 0
    // The fade is too slow to need more than 30 frames a second; the lens gets every frame.
    let lastDraw = -Infinity
    let lensMoved = false
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (!lensMoved && t - lastDraw < 30) return
      lastDraw = t
      lensMoved = false
      draw(t)
    }
    const onResize = () => { build(); lastDraw = -Infinity }
    const onMove = (e: MouseEvent) => {
      // the canvas covers the viewport, so client coordinates are canvas coordinates
      mouse.x = e.clientX
      mouse.y = e.clientY
      lensMoved = true
    }
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; lensMoved = true }
    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf)
      else raf = requestAnimationFrame(loop)
    }

    build()
    raf = requestAnimationFrame(loop)
    window.addEventListener("resize", onResize)
    window.addEventListener("mousemove", onMove)
    document.documentElement.addEventListener("mouseleave", onLeave)
    document.addEventListener("visibilitychange", onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("mousemove", onMove)
      document.documentElement.removeEventListener("mouseleave", onLeave)
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* near-neutral light base so both orange and blue read */}
      <div className="absolute inset-0 bg-[#f7f9fc]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}

export default ConstellationBackground
