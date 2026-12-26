"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useMotionValueEvent } from "framer-motion"
import { runWhileVisible } from "@/lib/run-while-visible"
import { useProgress } from "@/lib/use-progress"

const stats = [
  { value: "2014", label: "Founded", text: "Established with a vision" },
  { value: "500+", label: "Employees", text: "Growing team worldwide" },
  { value: "5", label: "Countries", text: "Global presence" },
  { value: "100+", label: "Clients", text: "Trusted partnerships" },
]
const DOTS = 500
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const TAU = Math.PI * 2
type Rgb = [number, number, number]
const BLUE: Rgb = [20, 102, 216], ORANGE: Rgb = [255, 107, 0], NAVY: Rgb = [6, 38, 74], SKY: Rgb = [120, 184, 250]

/** 500 dots: an eye for the vision, then 500 people, then 5 worlds, then 100 partners around one centre. */
function startDots(canvas: HTMLCanvasElement, step: { current: number }) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}
  const dots = Array.from({ length: DOTS }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 0, person: 0, c: [...BLUE] as Rgb, speed: 0.045 + ((i * 37) % 100) / 1600 }))
  const mouse = { x: -999, y: -999 }
  let w = 0, h = 0, links = 0, last = 0, placed = false
  const fit = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * ratio
    canvas.height = h * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  const observer = new ResizeObserver(fit)
  observer.observe(canvas)
  const move = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    mouse.x = e.clientX - box.left
    mouse.y = e.clientY - box.top
  }
  window.addEventListener("pointermove", move, { passive: true })

  const draw = (now: number) => {
    if (!w) return
    const f = Math.min(3, (now - last) / 16.7) // 1 on a 60 Hz screen, less on faster ones: the same speed everywhere
    last = now
    const t = now / 1000, wide = w > 940 || w > h * 1.25, s = step.current
    // beside the text, or in the space between the text and the buttons
    const above = w > 600 ? 465 : h < 640 ? 284 : 306, below = h - 90
    const cx = wide ? w * 0.73 : w / 2, cy = wide ? h * 0.52 : (above + below) / 2
    const R = wide ? Math.min(w * 0.235, h * 0.4) : Math.min(w * 0.43, (below - above) * 0.48)
    links += ((s === 3 ? 1 : 0) - links) * 0.05 * f
    ctx.clearRect(0, 0, w, h)

    if (links > 0.02) {
      ctx.lineWidth = 1.2
      ctx.strokeStyle = `rgb(20 102 216 / ${0.2 * links})`
      ctx.beginPath()
      for (let i = 0; i < 100; i++) { ctx.moveTo(cx, cy); ctx.lineTo(dots[i].x, dots[i].y) }
      ctx.stroke()
      ctx.fillStyle = "#ff6b00"
      ctx.beginPath()
      ctx.arc(cx, cy, R * 0.15 * links * (1 + 0.05 * Math.sin(t * 2.5)), 0, TAU)
      ctx.fill()
    }

    for (let i = 0; i < DOTS; i++) {
      const d = dots[i]
      let x = 0, y = 0, r = 3, c = BLUE, person = 0
      if (s === 0) {
        const open = 1 - 0.94 * Math.max(0, Math.sin(t * 0.9 + 1.2) - 0.985) / 0.015 // a short blink every few seconds
        if (i < 180) {
          // lids: three lines above, three below
          const row = Math.floor(i / 30) % 3, side = i < 90 ? -1 : 1, k = ((i % 30) + 0.5) / 15 - 1
          x = k * (1.02 + row * 0.05)
          y = side * (1 - k * k) * (0.6 + row * 0.085) * open
          c = row === 1 ? SKY : NAVY
          r = R * (row === 0 ? 0.022 : 0.014)
        } else {
          // iris and pupil look at the cursor
          const n = i - 180, a = n * GOLDEN + t * 0.12, far = Math.sqrt((n + 0.5) / 320) * 0.5
          const lx = mouse.x < 0 ? Math.sin(t * 0.7) * 0.5 : (mouse.x - cx) / w, ly = mouse.x < 0 ? 0 : (mouse.y - cy) / h
          x = Math.cos(a) * far + Math.max(-0.26, Math.min(0.26, lx * 0.55))
          y = Math.sin(a) * far + Math.max(-0.09, Math.min(0.09, ly * 0.3))
          const lid = Math.max(0, 1 - x * x) * 0.6 * open
          y = Math.max(-lid, Math.min(lid, y))
          c = far < 0.2 ? NAVY : far < 0.36 ? ORANGE : BLUE
          r = R * (far < 0.2 ? 0.021 : 0.017)
        }
      } else if (s === 1) {
        const a = i * GOLDEN, far = Math.sqrt((i + 0.5) / DOTS)
        x = Math.cos(a) * far
        y = Math.sin(a) * far + Math.sin(t * 2.2 - far * 7) * 0.014
        c = i % 5 === 0 ? ORANGE : i % 3 ? BLUE : NAVY
        r = R * 0.021
        person = 1
      } else if (s === 2) {
        // each world: 100 points on a turning ball
        const world = i % 5, n = Math.floor(i / 5), up = 1 - (2 * (n + 0.5)) / 100, ring = Math.sqrt(1 - up * up)
        const a = n * GOLDEN + t * (world % 2 ? -0.55 : 0.55), size = world === 0 ? 0.36 : 0.27
        const place = world === 0 ? [0, 0] : [Math.cos(world * TAU / 4 + 0.78 + t * 0.07) * 0.76, Math.sin(world * TAU / 4 + 0.78 + t * 0.07) * 0.76]
        const near = Math.sin(a) * ring
        x = place[0] + Math.cos(a) * ring * size
        y = place[1] + up * size
        r = R * (0.008 + 0.014 * (near + 1) * 0.5)
        c = world === 0 ? ORANGE : near > 0 ? BLUE : SKY
      } else {
        const n = i % 100, ring = n < 18 ? 0 : n < 48 ? 1 : 2, count = [18, 30, 52][ring], k = n - [0, 18, 48][ring]
        const a = (k / count) * TAU + t * [0.12, -0.08, 0.05][ring], far = [0.42, 0.7, 0.98][ring]
        x = Math.cos(a) * far
        y = Math.sin(a) * far
        r = R * (n % 4 ? 0.026 : 0.034)
        c = n % 4 ? (ring === 1 ? NAVY : BLUE) : ORANGE
      }
      let tx = cx + x * R, ty = cy + y * R
      const away = Math.hypot(tx - mouse.x, ty - mouse.y), reach = R * 0.3
      if (s && away < reach) {
        const push = (1 - away / reach) * reach * 0.45
        tx += ((tx - mouse.x) / (away || 1)) * push
        ty += ((ty - mouse.y) / (away || 1)) * push
      }
      if (!placed) { d.x = cx + (d.x - 0.5) * w; d.y = cy + (d.y - 0.5) * h }
      // a little sideways pull makes the crowd swirl instead of sliding straight
      const dx = tx - d.x, dy = ty - d.y
      d.x += (dx - dy * 0.55) * d.speed * f
      d.y += (dy + dx * 0.55) * d.speed * f
      d.r += (r - d.r) * 0.08 * f
      d.person += (person - d.person) * 0.07 * f
      for (let k = 0; k < 3; k++) d.c[k] += (c[k] - d.c[k]) * 0.07 * f
      ctx.fillStyle = `rgb(${d.c[0] | 0} ${d.c[1] | 0} ${d.c[2] | 0})`
      ctx.beginPath()
      ctx.arc(d.x, d.y - d.person * d.r * 0.9, d.r * (1 - d.person * 0.28), 0, TAU)
      if (d.person > 0.05) {
        const b = d.r * 1.25 * d.person
        ctx.moveTo(d.x + b, d.y + d.r * 1.3)
        ctx.arc(d.x, d.y + d.r * 1.3, b, 0, Math.PI, true)
      }
      ctx.fill()
    }
    placed = true
  }
  // the first drawing takes longest: do it before the section is scrolled into view
  const early = setTimeout(() => draw(performance.now()), 4000)
  const stop = runWhileVisible(canvas, draw)
  return () => {
    clearTimeout(early)
    stop()
    observer.disconnect()
    window.removeEventListener("pointermove", move)
  }
}

export function StatsSection() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef(0)
  const [step, setStep] = useState(0)
  const progress = useProgress(section)
  useMotionValueEvent(progress, "change", (p) => {
    live.current = Math.min(3, Math.floor(p * 4))
    setStep(live.current)
  })
  useEffect(() => (canvas.current ? startDots(canvas.current, live) : undefined), [])

  const jump = (i: number) => {
    const el = section.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ((i + 0.5) / 4) * (el.offsetHeight - window.innerHeight), behavior: "smooth" })
  }
  const now = stats[step]
  return (
    <section data-nav="Our Impact" ref={section} className="relative h-[380vh]" aria-label="Numbers That Speak">
      <dl className="sr-only">{stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}, {s.text}</dd></div>)}</dl>
      <div className="sticky top-0 h-svh p-3 sm:p-5">
        <div className="relative mx-auto h-full max-w-[1560px] overflow-hidden rounded-[40px] bg-white/[0.95] shadow-[0_40px_90px_-40px_rgb(6_38_74/0.6)] sm:rounded-[56px]">
          <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
          <div className="pointer-events-none relative flex h-full flex-col justify-between p-6 pb-28 pt-[76px] sm:p-12 sm:pb-28 sm:pt-20 lg:px-20 [@media(max-height:560px)]:pt-[68px]">
            <div className="max-w-md">
              <p className="font-semibold text-brand-orange-ink">Our Impact</p>
              <h2 className="mt-1 text-[clamp(1.25rem,6.4vw,1.65rem)] leading-tight font-extrabold tracking-[-0.035em] text-[#06264a] sm:text-4xl [@media(max-height:560px)]:text-2xl">Numbers That Speak</h2>
              <p className="mt-2 hidden leading-relaxed text-muted-foreground sm:block [@media(max-height:560px)]:hidden">A decade of excellence in digital transformation and talent solutions across the globe.</p>
            </div>
            <div aria-hidden className="absolute left-6 top-[136px] sm:left-12 sm:top-[232px] lg:left-20 lg:top-1/2 lg:-translate-y-[38%] [@media(max-height:560px)]:top-[128px] [@media(max-height:560px)]:translate-y-0">
              {/* all four numbers sit on one reel behind a window one line high, so they can never overlap, however fast the page scrolls */}
              <div className="grid h-[1.05em] w-max overflow-hidden [mask-image:linear-gradient(transparent,black_13%,black_87%,transparent)] text-[clamp(4.6rem,24vw,6.5rem)] font-extrabold leading-[1.05] tracking-[-0.07em] text-[#06264a] sm:text-[8.5rem] lg:text-[clamp(8rem,min(14vw,30vh),15rem)] [@media(max-height:560px)]:text-[5.5rem]">
                {stats.map((s, row) => (
                  <span key={s.value} className="flex [grid-area:1/1]">
                    {[...s.value].map((c, i) => (
                      <span key={i} style={{ transform: `translateY(${(row - step) * 1.25}em)`, transitionDelay: `${i * 30}ms` }} className={`pr-[0.07em] transition-transform duration-700 ease-[cubic-bezier(0.3,0.9,0.2,1)] ${c === "+" ? "text-[#ff6b00]" : ""}`}>{c}</span>
                    ))}
                  </span>
                ))}
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.25 }}>
                  <p className="text-2xl font-bold sm:text-4xl [@media(max-height:560px)]:text-2xl">{now.label}</p>
                  <p className="mt-1 text-muted-foreground sm:text-xl [@media(max-height:560px)]:mt-0 [@media(max-height:560px)]:text-base">{now.text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          <div className="absolute bottom-6 left-5 flex gap-1.5 sm:left-12 sm:gap-2 lg:left-20">
            {stats.map((s, i) => (
              <button suppressHydrationWarning key={s.label} type="button" aria-label={`Show ${s.label}`} aria-current={i === step} onClick={() => jump(i)} className={`min-h-11 cursor-pointer min-w-9 rounded-full px-3 font-bold max-[359px]:px-2 max-[359px]:text-sm transition-colors duration-500 sm:px-6 ${i === step ? "bg-[#1466d8] text-white" : "bg-[#e6f0fc] text-[#06264a] hover:bg-[#cfe4ff]"}`}>{s.value}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
