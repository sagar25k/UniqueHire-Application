"use client"
import { useEffect, useRef, type RefObject } from "react"
import { placeOf } from "@/lib/place"
import { runWhileVisible } from "@/lib/run-while-visible"

/** Calls `draw` every frame with how far the page has scrolled through `ref` (0..1, slightly smoothed), the time in ms and the seconds since the last frame. */
export function useStage(ref: RefObject<HTMLElement | null>, draw: (p: number, time: number, dt: number) => void) {
  const latest = useRef(draw)
  useEffect(() => { latest.current = draw })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let now = -1, last = 0
    return runWhileVisible(el, (time) => {
      const box = placeOf(el)
      const goal = Math.max(0, Math.min(1, -box.top / Math.max(1, box.height - window.innerHeight)))
      const dt = Math.min(0.05, (time - last) / 1000)
      last = time
      now = now < 0 || Math.abs(goal - now) > 0.5 ? goal : now + (goal - now) * (1 - Math.exp(-9 * dt))
      latest.current(now, time, dt)
    })
  }, [ref])
}
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t) }
