"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { runWhileVisible } from "@/lib/run-while-visible"

interface Item { title: string; content: string; icon: ReactNode }

const RADIUS = 200, TOP = 270
const SPEED = 12.5 // degrees per second
const OPEN_RANGE = 15 // degrees either side of the top within which a passing item opens itself
const turn = (degrees: number) => ((degrees % 360) + 360) % 360
/** Shortest way from one angle to another, -180..180. */
const between = (from: number, to: number) => turn(to - from + 180) - 180

function look(angle: number) {
  const r = (angle * Math.PI) / 180
  return {
    transform: `translate(${(RADIUS * Math.cos(r)).toFixed(2)}px, ${(RADIUS * Math.sin(r)).toFixed(2)}px)`,
    opacity: (0.8 + 0.1 * (1 + Math.sin(r))).toFixed(3),
  }
}

/** Items circling a centre. The one at the top is open; choosing one brings it to the top and holds it there. */
export function RadialOrbitalTimeline({ items }: { items: Item[] }) {
  const orbit = useRef<HTMLDivElement>(null)
  const nodes = useRef<(HTMLDivElement | null)[]>([])
  const chosen = useRef<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [passing, setPassing] = useState<number | null>(null)
  const open = selected ?? passing
  const own = (i: number) => (i / items.length) * 360

  useEffect(() => {
    const el = orbit.current
    if (!el) return
    const count = items.length
    let angle = 0, last = 0, top: number | null = null
    // moved directly, without React, so it follows the screen's own rhythm
    return runWhileVisible(el, (time) => {
      const dt = Math.min(0.05, (time - last) / 1000), at = (i: number) => turn((i / count) * 360 + angle)
      last = time
      const pick = chosen.current
      angle = turn(angle + (pick === null ? SPEED * dt : between(at(pick), TOP) * (1 - Math.exp(-5 * dt))))
      let next: number | null = null
      nodes.current.forEach((node, i) => {
        if (!node) return
        const { transform, opacity } = look(at(i)), atTop = Math.abs(between(at(i), TOP)) <= OPEN_RANGE
        if (atTop) next = i
        node.style.transform = transform
        node.style.opacity = (pick === null ? atTop : pick === i) ? "1" : opacity
      })
      if (next !== top) setPassing((top = next))
    })
  }, [items.length])

  const choose = (i: number) => {
    chosen.current = chosen.current === i ? null : i
    setSelected(chosen.current)
  }

  return (
    <>
      {/* The orbit needs about 700px of width, so small screens get a plain list */}
      <ul className="space-y-4 md:hidden">
        {items.map((item) => (
          <li key={item.title} className="flex gap-4 rounded-2xl border bg-card p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#043b73] text-white">{item.icon}</div>
            <div>
              <h3 className="font-semibold text-[#043b73]">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.content}</p>
            </div>
          </li>
        ))}
      </ul>

      <div ref={orbit} className="relative mx-auto hidden h-[600px] w-full max-w-4xl items-center justify-center overflow-hidden md:flex">
        <div aria-hidden className="absolute z-10 flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-gradient-to-br from-[#043b73] to-[#FF6B00] shadow-lg shadow-[#043b73]/20">
          <div className="absolute h-20 w-20 animate-ping rounded-full border border-[#043b73]/30 opacity-70" />
          <div className="absolute h-24 w-24 animate-ping rounded-full border border-[#FF6B00]/30 opacity-50 [animation-delay:0.5s]" />
          <div className="h-8 w-8 rounded-full bg-background shadow-sm" />
        </div>
        <div aria-hidden className="absolute h-96 w-96 rounded-full border border-[#043b73]/20 bg-white/80" />

        {items.map((item, i) => {
          const isOpen = open === i
          const related = selected !== null && (selected + 1) % items.length === i
          return (
            <div key={item.title} ref={(node) => { nodes.current[i] = node }} style={look(own(i))} className={`absolute will-change-transform ${isOpen ? "z-[200]" : "z-[100]"}`}>
              <div aria-hidden className={`pointer-events-none absolute -left-5 -top-5 h-20 w-20 rounded-full bg-[radial-gradient(circle,rgb(11_94_215/0.15),transparent_70%)] ${related ? "animate-pulse" : ""}`} />
              <button
                suppressHydrationWarning
                type="button"
                aria-expanded={isOpen}
                onClick={() => choose(i)}
                className="relative block cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#043b73] focus-visible:ring-offset-4"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-[scale,color,background-color,border-color,box-shadow] duration-300 ${
                  isOpen
                    ? "scale-150 border-[#043b73] bg-[#043b73] text-white shadow-lg shadow-[#043b73]/20"
                    : related
                      ? "animate-pulse border-[#FF6B00] bg-[#e6ebf1] text-[#043b73]"
                      : "border-border bg-card text-foreground hover:border-[#043b73]/50"
                }`}>
                  {item.icon}
                </span>
                <span className={`absolute left-1/2 top-12 -translate-x-1/2 whitespace-nowrap text-xs font-semibold tracking-wider transition-[scale,color] duration-300 ${isOpen ? "scale-125 text-[#043b73]" : "text-foreground"}`}>
                  {item.title}
                </span>
              </button>

              <div aria-hidden={!isOpen} className={`absolute left-1/2 top-20 w-72 -translate-x-1/2 rounded-xl border border-[#043b73]/20 bg-card px-6 py-6 text-center shadow-xl shadow-black/5 transition-[opacity,translate,visibility] duration-300 ${isOpen ? "" : "invisible translate-y-2 opacity-0"}`}>
                <div className="absolute -top-3 left-1/2 h-3 w-px bg-[#043b73]/50" />
                <p className="mt-2 text-lg font-semibold leading-none text-[#043b73]">{item.title}</p>
                <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{item.content}</p>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
