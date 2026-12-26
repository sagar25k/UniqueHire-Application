"use client"
import { useEffect, useRef } from "react"
import { Check, Mail } from "lucide-react"
import { contactEmail } from "@/lib/site"
import { useCopy } from "@/lib/use-copy"
import { lead, people } from "./people"
import { Person } from "./person"
import { clamp, ease, useStage } from "./use-stage"
import styles from "./portals.module.css"

/** Scroll length of the section, counted in leaders. */
const LENGTH = people.length + 0.35
const rings = ["#ffa35c", "#d6e8fd", "#ff9a4d", "#4a8fe8"]

/** Four leaders step out of living portals. Scrolling dives into one after another until its colour fills the window. */
export function Portals() {
  const section = useRef<HTMLElement>(null), view = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLDivElement>(null), line = useRef<HTMLDivElement>(null)
  const gates = useRef<(HTMLElement | null)[]>([]), seats = useRef<(HTMLElement | null)[]>([]), worlds = useRef<(HTMLElement | null)[]>([])
  const mouse = useRef({ x: 0, y: 0, sx: 0, sy: 0 })
  const hovered = useRef(-1), swell = useRef(people.map(() => 0))
  const { copied, copy } = useCopy(contactEmail)

  useEffect(() => {
    const move = (e: PointerEvent) => { mouse.current.x = e.clientX / innerWidth - 0.5; mouse.current.y = e.clientY / innerHeight - 0.5 }
    window.addEventListener("pointermove", move, { passive: true })
    // Unpack the portraits early, so none of them stalls the scroll when it first appears.
    section.current?.querySelectorAll("img").forEach((img) => { img.decode().catch(() => {}) })
    return () => window.removeEventListener("pointermove", move)
  }, [])

  useStage(section, (p, time, dt) => {
    const m = mouse.current, box = view.current?.getBoundingClientRect(), row = line.current
    if (!box || !row) return
    const follow = 1 - Math.exp(-5 * dt), grow = 1 - Math.exp(-7.7 * dt)
    m.sx += (m.x - m.sx) * follow
    m.sy += (m.y - m.sy) * follow
    const at = p * LENGTH

    // Opening: the camera moves towards the first leader while the headline leaves.
    const near = ease(at / 0.75)
    row.style.visibility = at > 0.8 ? "hidden" : "" // covered by the first colour: its rings can rest
    if (at < 1.2) {
      const first = gates.current[0]
      if (first) row.style.transformOrigin = `${first.offsetLeft + first.offsetWidth / 2}px ${first.offsetTop + first.offsetHeight * 0.6}px`
      row.style.transform = `scale(${1 + near * 1.1})`
      if (title.current) {
        title.current.style.transform = `translate3d(0,${-near * 40}vh,0)`
        title.current.style.opacity = String(1 - clamp(at / 0.35))
      }
      gates.current.forEach((g, i) => {
        if (!g) return
        const goal = hovered.current < 0 ? 0 : hovered.current === i ? 1 : -0.45
        const s = (swell.current[i] += (goal - swell.current[i]) * grow)
        const calm = 1 - near
        g.style.transform = `translate3d(0,${Math.sin(time / 1300 + i * 1.5) * 7 * calm}px,0) scale(${1 + s * 0.09 * calm})`
        g.style.setProperty("--mx", String(m.sx * calm))
        g.style.setProperty("--my", String(m.sy * calm))
        if (i === 0) g.style.setProperty("--deep", String(1 - clamp(at / 0.12)))
        g.style.setProperty("--tag", String(1 - clamp(at / 0.1)))
      })
    }

    worlds.current.forEach((w, i) => {
      const seat = (i === 0 ? seats.current[0] : worlds.current[i - 1]?.querySelector("[data-next]"))?.getBoundingClientRect()
      if (!w || !seat) return
      const t = clamp((at - i - 0.12) / 0.62), e = t * t * t
      const x = seat.left + seat.width / 2 - box.left, y = seat.top + seat.height / 2 - box.top
      const far = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))
      const covered = at - i > 1.75
      w.style.visibility = t > 0 && !covered ? "visible" : "hidden"
      const inn = ease((at - i - 0.45) / 0.4)
      const find = (name: string) => w.querySelector<HTMLElement>(`[data-${name}]`)
      const set = (name: string, css: string, show = 1) => { const el = find(name); if (el) { el.style.transform = css; el.style.opacity = String(show) } }
      // The first leader is already standing in the opening, so only the colour behind is clipped.
      const cut = i === 0 ? find("colour") : w
      if (cut) cut.style.clipPath = t >= 1 ? "none" : `circle(${seat.width / 2 + (far - seat.width / 2) * e}px at ${x}px ${y}px)`
      set("name", `translate3d(${(1 - inn) * 30 - m.sx * 3}vw,${-m.sy * 14}px,0)`)
      set("words", `translate3d(0,${(1 - inn) * 80}px,0)`, inn)
      set("fact", `translate3d(${m.sx * 70}px,${(1 - inn) * 140 + m.sy * 40}px,0) rotate(${-6 + m.sx * 8}deg)`, inn)
      if (i === 0) {
        // Walks from the place in the line to the middle of the stage without a cut.
        const stand = gates.current[0]?.querySelector<HTMLElement>("[data-stand]"), spot = find("person"), body = spot?.firstElementChild as HTMLElement | null
        if (!stand || !spot || !body) return
        stand.style.visibility = t > 0 ? "hidden" : ""
        const from = stand.getBoundingClientRect(), k = ease((at - 0.12) / 0.66)
        const cx = spot.offsetLeft + body.offsetLeft + body.offsetWidth / 2, foot = spot.offsetTop + spot.offsetHeight
        const start = [from.left + from.width / 2 - box.left - cx, from.bottom - box.top - foot, from.width / body.offsetWidth]
        const end = [m.sx * 40, clamp(m.sy) * 0.02 * box.height, 1]
        const [dx, dy, s] = start.map((v, n) => v + (end[n] - v) * k)
        spot.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${s})`
      } else set("person", `translate3d(${m.sx * 40}px,${(1 - inn) * 18 + clamp(m.sy) * 2}vh,0) scale(${0.8 + inn * 0.2})`)
    })
  })

  const goTo = (i: number) => {
    const el = section.current
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + ((i + 1) / LENGTH) * (el.offsetHeight - innerHeight), behavior: "smooth" })
  }

  return (
    <section ref={section} className="relative h-[620vh]">
      <div ref={view} className="sticky top-0 h-svh overflow-hidden text-[#06264a]">
        <div className="flex h-full flex-col items-center px-4 pt-[max(88px,12svh)] lg:pt-[max(100px,12.5svh)]">
          <div ref={title} className={`soft-glow text-center ${styles.title}`}>
            <h1 className="text-[clamp(1.9rem,min(8.6vw,5.4svh),3.4rem)] font-extrabold leading-[0.98] tracking-[-0.055em] lg:whitespace-nowrap lg:text-[min(4.7vw,10.5svh)]">Meet the Visionaries <br className="lg:hidden" />Behind UniqueHire</h1>
            <p className="mx-auto mt-3 max-w-3xl text-[15px] font-medium leading-snug lg:mt-4 lg:text-lg">{lead}</p>
          </div>
          <div ref={line} className={`${styles.line} grid flex-1 grid-cols-2 place-content-evenly justify-items-center gap-x-[9vw] lg:flex lg:w-full lg:gap-0 lg:items-end lg:justify-evenly lg:pb-[9.5svh]`}>
            {people.map((p, i) => (
              <button
                key={p.first} type="button" suppressHydrationWarning ref={(g) => { gates.current[i] = g }}
                onClick={() => goTo(i)} aria-label={`${p.first} ${p.last}, ${p.role}: read more`}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") hovered.current = i }} onPointerLeave={() => { hovered.current = -1 }}
                style={{ ["--back" as string]: p.back, ["--ring" as string]: rings[i], ["--mark" as string]: i === 2 ? "#ff7a1a" : i === 1 ? "#1466d8" : p.back, ["--wait" as string]: `${0.15 + i * 0.16}s` }}
                className={styles.gate}
              >
                <span className={styles.hole}>
                  <span className={styles.wave} /><span className={styles.wave} />
                  <svg viewBox="0 0 200 200" className={styles.orbit} aria-hidden><circle cx="100" cy="100" r="97" pathLength="100" /></svg>
                  <span ref={(s) => { seats.current[i] = s }} className={styles.disc}>
                    <span className={styles.depth} /><span className={styles.depth} /><span className={styles.depth} />
                  </span>
                </span>
                <span data-stand className={styles.stand}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.cut} alt="" draggable={false} fetchPriority="high" />
                </span>
                <span className={styles.label}><span><b>{p.first} {p.last}</b>{p.role}</span></span>
              </button>
            ))}
          </div>
        </div>
        {people.map((p, i) => {
          const person = <div data-person className="pointer-events-none absolute inset-x-0 bottom-5 flex origin-bottom justify-center lg:bottom-[3svh]"><Person p={p} ring={rings[i]} className="w-[31svh] max-lg:[@media(max-height:700px)]:w-[22svh] lg:w-[54svh]" /></div>
          return (
            <article key={p.first} ref={(w) => { worlds.current[i] = w }} style={{ color: p.ink, visibility: "hidden" }} className="absolute inset-0 overflow-hidden">
              <div data-colour style={{ background: p.back }} className="absolute inset-0">
                <h2 data-name className="absolute left-0 top-[13%] w-full whitespace-nowrap text-center text-[19vw] font-extrabold leading-none tracking-[-0.075em] lg:top-[11%] lg:text-[length:var(--big)]" style={{ color: p.mark, ["--big" as string]: `min(${Math.min(23, 150 / p.first.length)}vw, 50vh)` }}>{p.first}</h2>
                {i > 0 && person}
                <div data-words className="absolute inset-x-5 top-[25%] lg:inset-x-auto lg:bottom-[9%] lg:left-[5vw] lg:top-auto lg:w-[26vw]">
                  <p className="text-3xl font-extrabold tracking-tight lg:text-5xl">{p.first} {p.last}</p>
                  <p className="mt-1 text-lg font-bold lg:text-xl">{p.role}</p>
                  <p className="mt-3 text-[15px] font-medium leading-relaxed lg:mt-4 lg:text-lg">{p.bio}</p>
                  <button type="button" suppressHydrationWarning onClick={copy} aria-label={copied ? "Copied" : `Email address for ${p.first} ${p.last}: copy to clipboard`} className="relative z-10 mt-3 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 font-bold text-[#06264a] transition-transform hover:scale-105 lg:mt-5">
                    {copied ? <Check className="h-4 w-4" /> : <Mail className="h-4 w-4" />}{copied ? "Copied" : "Email"}
                  </button>
                </div>
                <div data-fact className="absolute right-[7vw] top-[52%] hidden rounded-[2.5rem] bg-white px-8 py-6 text-[#06264a] lg:block"><p className="text-5xl font-extrabold tracking-[-0.05em]">{p.fact[0]}</p><p className="mt-1 max-w-[15rem] font-semibold">{p.fact[1]}</p></div>
                {people[i + 1] && (
                  <button type="button" suppressHydrationWarning data-next onClick={() => goTo(i + 1)} aria-label={`Next: ${people[i + 1].first} ${people[i + 1].last}`} style={{ background: people[i + 1].back }} className="absolute bottom-20 right-5 z-10 grid h-24 w-24 place-items-end overflow-hidden rounded-full ring-4 ring-white lg:bottom-[7%] lg:right-[7vw] lg:h-36 lg:w-36">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={people[i + 1].cut} alt="" className="mx-auto w-[86%]" />
                  </button>
                )}
              </div>
              {i === 0 && person}
            </article>
          )
        })}
      </div>
    </section>
  )
}
