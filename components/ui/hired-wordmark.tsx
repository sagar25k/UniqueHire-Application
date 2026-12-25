"use client"

import { useEffect, useRef } from "react"
import { useInView } from "framer-motion"

const letters = [..."uniqueh"], after = [..."re"]
const HOP = 300 // ms per jump
// the browser's own animations: they also play where Windows animations are switched off
const play = (el: Element, frames: Keyframe[], duration: number, delay = 0) => el.animate(frames, { duration, delay, fill: "backwards" })

/**
 * The company name with one position open. The missing "i" is a person: it hops over the
 * other letters and takes the place that is right for it. Its eyes follow the cursor; a click makes it jump.
 */
export function HiredWordmark() {
  const word = useRef<HTMLDivElement>(null)
  const person = useRef<HTMLSpanElement>(null) // moves sideways
  const body = useRef<HTMLSpanElement>(null) // moves up and down
  const eyes = useRef<HTMLSpanElement>(null)
  const busy = useRef(false)
  const seen = useInView(word, { once: true, amount: 0.6 })

  useEffect(() => {
    const el = person.current, figure = body.current, all = word.current
    if (!el || !figure || !all) return
    if (!seen) {
      el.style.opacity = "0"
      return
    }
    const size = parseFloat(getComputedStyle(all).fontSize)
    const stops = [...all.querySelectorAll<HTMLElement>("[data-letter]")].slice(0, letters.length)
    const home = el.offsetLeft + el.offsetWidth / 2
    // the tops of the letters, from the line they stand on
    const tops = letters.map((c) => (c === "h" ? 0.74 : c === "i" ? 0.76 : 0.56) * size)
    const stay = [...stops.map((e, i) => ({ x: e.offsetLeft + e.offsetWidth / 2 - home, floor: tops[i] })), { x: 0, floor: 0 }]
    const total = stay.length * HOP
    let from = { x: -home - size * 0.3, floor: size * 0.5 }
    const sideways: Keyframe[] = [{ transform: `translateX(${from.x}px)` }]
    const upDown: Keyframe[] = [{ transform: `translateY(${-from.floor}px)`, easing: "cubic-bezier(0.2,0.7,0.5,1)" }]
    stay.forEach((to, i) => {
      sideways.push({ transform: `translateX(${to.x}px)`, offset: (i + 1) / stay.length })
      upDown.push(
        { transform: `translateY(${-(Math.max(from.floor, to.floor) + size * 0.2)}px)`, offset: (i + 0.5) / stay.length, easing: "cubic-bezier(0.5,0,0.8,0.3)" },
        { transform: `translateY(${-to.floor}px)`, offset: (i + 1) / stay.length, easing: "cubic-bezier(0.2,0.7,0.5,1)" },
      )
      from = to
    })
    busy.current = true
    el.style.opacity = "1"
    const runs = [
      play(el, sideways, total),
      play(figure, upDown, total),
      // each letter gives way under the landing
      ...stops.map((e, i) => play(e, [{ scale: "1 1" }, { scale: "1 0.86" }, { scale: "1 1.05" }, { scale: "1 1" }], 450, (i + 1) * HOP - 30)),
      // and all are glad when the place is taken
      ...[...all.querySelectorAll("[data-letter]")].map((e, i) => play(e, [{ translate: "0 0" }, { translate: "0 -0.07em", easing: "ease-in" }, { translate: "0 0" }], 450, total + Math.abs(i - 7.5) * 50)),
      play(figure, [{ scale: "1 1" }, { scale: "1.18 0.72" }, { scale: "0.95 1.12" }, { scale: "1 1" }], 550, total),
    ]
    const done = setTimeout(() => { busy.current = false }, total + 600)
    return () => {
      clearTimeout(done)
      runs.forEach((run) => run.cancel())
      busy.current = false
    }
  }, [seen])

  useEffect(() => {
    if (!seen) return
    const look = (e: PointerEvent) => {
      const el = eyes.current
      if (!el) return
      const r = el.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, far = Math.hypot(dx, dy) || 1
      const k = Math.min(1, far / 160) * 0.024
      el.style.transform = `translate(${(dx / far) * k}em, ${(dy / far) * k}em)`
    }
    window.addEventListener("pointermove", look, { passive: true })
    return () => window.removeEventListener("pointermove", look)
  }, [seen])

  const leap = () => {
    if (!body.current || busy.current) return
    busy.current = true
    play(body.current, [
      { translate: "0 0", rotate: "0deg", scale: "1 1" },
      { translate: "0 0", rotate: "0deg", scale: "1.15 0.75", offset: 0.18, easing: "cubic-bezier(0.2,0.7,0.5,1)" },
      { translate: "0 -0.45em", rotate: "180deg", scale: "1 1.05", offset: 0.58, easing: "cubic-bezier(0.5,0,0.8,0.3)" },
      { translate: "0 0", rotate: "360deg", scale: "1 1" },
    ].map((frame) => ({ ...frame, transformOrigin: "50% 50%" })), 950).onfinish = () => { busy.current = false }
  }
  const plain = (c: string, i: number, colour: string) => (
    <span key={i} data-letter className={`inline-block origin-[50%_82%] ${colour}`}>
      <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.3,1.8,0.5,1)] hover:-translate-y-[0.05em] hover:-rotate-3 hover:duration-150">{c}</span>
    </span>
  )
  return (
    <div aria-hidden className="[container-type:inline-size]">
      <div ref={word} className="relative flex select-none items-baseline justify-center whitespace-nowrap text-[18.2cqw] font-extrabold leading-none tracking-[-0.04em]">
        {letters.map((c, i) => plain(c, i, i < 6 ? "text-[#06264a]" : "text-white"))}
        <span ref={person} onClick={leap} className="relative mx-[0.035em] inline-block h-[0.77em] w-[0.19em] cursor-pointer text-white">
          <span ref={body} className="absolute inset-0 origin-bottom">
            <span className="absolute bottom-0 left-[0.012em] h-[0.545em] w-[0.166em] rounded-t-[0.05em] bg-current" />
            <span className="absolute left-1/2 top-0 h-[0.2em] w-[0.2em] -translate-x-1/2 rounded-full bg-current">
              <span ref={eyes} className="absolute inset-0 transition-transform duration-150 ease-out">
                {[0.052, 0.118].map((x) => <span key={x} className="person-eye absolute top-[0.075em] h-[0.042em] w-[0.03em] rounded-full bg-[#06264a]" style={{ left: `${x}em` }} />)}
              </span>
            </span>
          </span>
        </span>
        {after.map((c, i) => plain(c, i + 8, "text-white"))}
      </div>
    </div>
  )
}
