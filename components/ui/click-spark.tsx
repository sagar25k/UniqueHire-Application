"use client"

import { useEffect, useRef } from "react"

const COUNT = 8, LENGTH = 10, REACH = 15, DURATION = 400

/** Small orange sparks wherever the visitor clicks. The canvas is out of the page while nothing burns. */
export function ClickSpark() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    let sparks: { x: number; y: number; start: number }[] = [], raf = 0
    const draw = (now: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      sparks = sparks.filter((s) => now - s.start < DURATION)
      ctx.beginPath()
      for (const s of sparks) {
        const t = Math.max(0, (now - s.start) / DURATION), eased = t * (2 - t)
        const near = eased * REACH, far = near + LENGTH * (1 - eased)
        for (let i = 0; i < COUNT; i++) {
          const a = (2 * Math.PI * i) / COUNT
          ctx.moveTo(s.x + near * Math.cos(a), s.y + near * Math.sin(a))
          ctx.lineTo(s.x + far * Math.cos(a), s.y + far * Math.sin(a))
        }
      }
      ctx.stroke()
      raf = sparks.length ? requestAnimationFrame(draw) : 0
      if (!raf) canvas.style.display = "none"
    }
    const click = (e: MouseEvent) => {
      if (!raf) {
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = window.innerWidth * ratio
        canvas.height = window.innerHeight * ratio
        ctx.scale(ratio, ratio)
        ctx.strokeStyle = "#FF6B00"
        ctx.lineWidth = 2
        canvas.style.display = "block"
        raf = requestAnimationFrame(draw)
      }
      sparks.push({ x: e.clientX, y: e.clientY, start: performance.now() })
    }
    window.addEventListener("click", click)
    return () => {
      window.removeEventListener("click", click)
      cancelAnimationFrame(raf)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[99999] hidden h-screen w-screen" />
}
