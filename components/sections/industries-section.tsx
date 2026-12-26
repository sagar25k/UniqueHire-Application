"use client"

import { useEffect, useRef } from "react"
import { worlds } from "@/components/ui/technology-worlds"
import { placeOf } from "@/lib/place"
import { runWhileVisible } from "@/lib/run-while-visible"

// where the picture and the words stand in each world, so no two screens look the same
const places = [
  { picture: "wide:left-[44%] wide:top-[9%] wide:h-[74%] wide:w-[54%]", words: "wide:left-[6%] wide:top-[17%]" },
  { picture: "wide:left-[1%] wide:top-[13%] wide:h-[70%] wide:w-[50%]", words: "wide:left-[52%] wide:top-[26%]" },
  { picture: "wide:left-[42%] wide:top-[11%] wide:h-[72%] wide:w-[50%]", words: "wide:left-[7%] wide:top-[24%]" },
  { picture: "wide:left-[45%] wide:top-[8%] wide:h-[74%] wide:w-[53%]", words: "wide:left-[6%] wide:top-[28%]" },
  { picture: "wide:left-[4%] wide:top-[11%] wide:h-[70%] wide:w-[52%]", words: "wide:left-[55%] wide:top-[16%]" },
  { picture: "wide:left-[47%] wide:top-[10%] wide:h-[72%] wide:w-[51%]", words: "wide:left-[5%] wide:top-[22%]" },
]
const WAVE = 0.07 // how far the wavy border of a world reaches into the one before, in windows

/** Scrolling down travels sideways through six worlds, while a small person walks one road through all of them. */
export function IndustriesSection() {
  const section = useRef<HTMLElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const road = useRef<SVGSVGElement>(null)
  const walker = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = section.current!, box = view.current!, belt = track.current!, svg = road.current!, person = walker.current!
    const [start, ...stops] = [...belt.children].slice(0, worlds.length + 1) as HTMLElement[]
    const words = stops.map((s) => s.querySelector<HTMLElement>("[data-words]")!)
    let w = 0, h = 0, first = 0 // window width and height, width of the opening screen
    const high = (x: number) => h * 0.885 + Math.sin((x / w) * 5.2) * h * 0.022
    const lay = () => {
      if (!el.clientWidth || !box.clientHeight) return // leaving the page: nothing left to measure
      w = el.clientWidth
      h = box.clientHeight
      el.style.setProperty("--w", `${w}px`)
      first = start.offsetWidth
      const all = first + w * worlds.length
      let line = `M0 ${high(0)}`
      for (let x = 30; x < all + 30; x += 30) line += `L${x} ${high(x).toFixed(1)}`
      svg.setAttribute("viewBox", `0 0 ${all} ${h}`)
      svg.style.width = `${all}px`
      svg.children[0].setAttribute("d", `${line}V${h}H0Z`)
      svg.children[1].setAttribute("d", line)
      svg.children[2].setAttribute("d", line)
      // pictures end at the road
      stops.forEach((stop, i) => {
        const edge = Array.from({ length: 41 }, (_, k) => `${(k / 40) * w}px ${high(first + i * w + (k / 40) * w).toFixed(1)}px`)
        stop.querySelector<HTMLElement>("[data-picture]")!.style.clipPath = `polygon(0 0, ${edge.join(", ")}, 100% 0)`
      })
    }
    const observer = new ResizeObserver(lay)
    observer.observe(box)
    lay()

    // the pictures only move while they can be seen
    const play = (world: HTMLElement, on: boolean) => {
      if (on !== world.hasAttribute("data-rest")) return
      world.toggleAttribute("data-rest", !on)
      world.querySelectorAll("svg").forEach((s) => (on ? s.unpauseAnimations() : s.pauseAnimations()))
    }

    let now = -1, last = 0, before = 0, lean = 0, face = 1
    const stop = runWhileVisible(el, (time) => {
      const at = placeOf(el), goal = Math.max(0, Math.min(1, -at.top / (at.height - h)))
      const dt = Math.min(0.05, (time - last) / 1000)
      last = time
      // a little behind the scrolling, so the steps of a mouse wheel become one smooth walk
      now = now < 0 || Math.abs(goal - now) > 0.4 ? goal : now + (goal - now) * (1 - Math.exp(-9 * dt))
      const x = now * (first + w * (worlds.length - 1)), step = (x - before) / Math.max(dt * 60, 0.1) // per 1/60 second, whatever the screen does
      before = x
      belt.style.transform = `translate3d(${-x}px,0,0)`
      stops.forEach((s, i) => {
        const off = (first + i * w - x) / w // 0 when this world fills the window
        const shown = off > -1 && off < 1 + WAVE
        s.style.visibility = shown ? "visible" : "hidden"
        play(s, shown)
        words[i].style.transform = `translate3d(${off * w * 0.12}px,0,0)`
      })
      const spot = w * (0.3 + 0.35 * now)
      if (Math.abs(step) > 0.4) face = Math.sign(step)
      lean += (Math.max(-13, Math.min(13, step * 0.5)) - lean) * (1 - Math.exp(-13 * dt))
      const hop = Math.abs(Math.sin((x + spot) / 34)) * Math.min(18, Math.abs(step) * 1.6)
      person.style.transform = `translate3d(${spot}px,${high(x + spot) - hop}px,0) rotate(${lean}deg) scaleX(${face})`
    }, () => stops.forEach((s) => play(s, false)))
    return () => { stop(); observer.disconnect() }
  }, [])

  return (
    <section ref={section} data-nav="Technology Expertise" className="relative my-16 h-[520vh] lg:my-24">
      <div ref={view} className="sticky top-0 h-svh overflow-hidden rounded-[32px] sm:rounded-[48px]">
        <div ref={track} className="relative flex h-full w-max will-change-transform">
          <div className="flex w-[calc(var(--w,100vw)*0.88)] shrink-0 flex-col justify-center bg-white px-[7vw] pb-[12vh] text-[#06264a] wide:w-[calc(var(--w,100vw)*0.62)]">
            <p className="font-semibold text-[#8f3800]">GCC & Industries</p>
            <h2 className="mt-3 text-[clamp(2.4rem,min(11vw,17vh),4.5rem)] font-extrabold leading-[0.95] tracking-[-0.055em] lg:text-[clamp(4rem,6.2vw,7.5rem)]">Technology Expertise</h2>
            <p className="mt-6 max-w-md leading-relaxed lg:text-lg">UniqueHire supports organizations across various technology domains with specialized talent and solutions.</p>
          </div>
          {worlds.map((w, i) => (
            <article key={w.title} data-rest="" style={{ background: w.back, color: w.ink }} className="tp-world relative w-[var(--w,100vw)] shrink-0">
              <svg aria-hidden viewBox="0 0 100 1000" preserveAspectRatio="none" style={{ width: `calc(var(--w,100vw) * ${WAVE})` }} className="absolute right-[calc(100%-1px)] top-0 h-full"><path d="M100 0H60C0 120 90 210 50 340S-10 560 55 680S20 880 70 1000H100Z" fill={w.back} /></svg>
              <div data-picture className="absolute inset-0"><div className={`absolute inset-x-[7%] top-[13%] h-[35%] ${places[i].picture}`}><w.Picture /></div></div>
              <div data-words className={`absolute inset-x-[7%] top-[51%] wide:right-auto ${places[i].words}`}>
                <h3 className="text-[clamp(2.6rem,min(14vw,9vh),5.5rem)] font-extrabold leading-[0.88] tracking-[-0.06em] wide:text-[clamp(2.2rem,min(9.4vw,18.5vh),12rem)] wide:max-lg:text-[min(9vw,16vh)]">
                  <span className="sr-only">{w.title}</span>
                  {w.words.map((word) => <span key={word} aria-hidden className="block">{word}</span>)}
                </h3>
                <p className="mt-4 max-w-sm text-balance font-semibold wide:max-lg:mt-2 wide:max-lg:text-base leading-snug sm:text-lg lg:mt-6 lg:text-2xl">{w.text}</p>
              </div>
            </article>
          ))}
          <svg ref={road} aria-hidden preserveAspectRatio="none" className="pointer-events-none absolute left-0 top-0 h-full">
            <path fill="#06264a" opacity=".1" />
            <path fill="none" stroke="#06264a" className="[stroke-width:12] lg:[stroke-width:16]" />
            <path fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="26 22" />
          </svg>
        </div>
        <div ref={walker} aria-hidden className="absolute left-0 top-0 will-change-transform">
          <div className="absolute -left-5 bottom-1.5 h-24 w-10 origin-bottom scale-[0.62] lg:bottom-2 lg:scale-100">
            <span className="absolute bottom-0 left-1 h-[58px] w-8 rounded-b-md rounded-t-xl bg-[#06264a] ring-4 ring-white" />
            <span className="absolute left-0 top-0 h-10 w-10 rounded-full bg-[#06264a] ring-4 ring-white">
              <span className="person-eye absolute left-4 top-3.5 h-2.5 w-1.5 rounded-full bg-white" />
              <span className="person-eye absolute left-7 top-3.5 h-2.5 w-1.5 rounded-full bg-white" />
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
