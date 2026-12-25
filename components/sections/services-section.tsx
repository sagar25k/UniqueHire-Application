"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useInView } from "framer-motion"
import { ArrowRight, ArrowUpRight, Check, Server, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Title } from "@/components/ui/section-title"

const spring = { type: "spring", stiffness: 320, damping: 28 } as const
const focus = "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#ff6b00]"

/** Runs `step` again and again while the demo is on screen, until the visitor takes over. */
function useAutoplay(step: () => void, every: number) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { amount: 0.4 })
  const [taken, setTaken] = useState(false)
  const latest = useRef(step)
  useEffect(() => { latest.current = step })
  useEffect(() => {
    if (!visible || taken) return
    const timer = setInterval(() => latest.current(), every)
    return () => clearInterval(timer)
  }, [visible, taken, every])
  return { ref, take: () => setTaken(true) }
}

/* Product Development: switch parts on, the code and the app change together */
const pieces = ["Chart", "List", "Button"] as const
function BuildDemo() {
  const [on, setOn] = useState([true, false, true])
  const [warm, setWarm] = useState(false)
  const turn = useRef(1)
  const { ref, take } = useAutoplay(() => {
    const n = turn.current++ % 4
    if (n === 3) setWarm((w) => !w)
    else setOn((o) => o.map((v, i) => (i === n ? !v : v)))
  }, 1700)
  const color = warm ? "#ff6b00" : "#1466d8"
  const lines = [`<App theme="${warm ? "orange" : "blue"}">`, ...pieces.filter((_, i) => on[i]).map((p) => `  <${p} />`), "</App>"]
  const chip = `min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors ${focus}`
  return (
    <div ref={ref} className="grid h-full gap-4 sm:grid-cols-[1fr_190px]">
      <div className="flex min-w-0 flex-col justify-between gap-4">
        <div aria-hidden className="h-[176px] rounded-3xl bg-[#edf4fd] p-5 font-mono text-[15px] leading-7 text-[#06264a]">
          <AnimatePresence initial={false} mode="popLayout">
            {lines.map((line) => (
              <motion.p key={line.trim()} layout initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 18 }} transition={spring} className="whitespace-pre">{line}</motion.p>
            ))}
          </AnimatePresence>
        </div>
        <div role="group" aria-label="Build the sample app" className="flex flex-wrap gap-2">
          {pieces.map((p, i) => (
            <button suppressHydrationWarning key={p} type="button" aria-pressed={on[i]} onClick={() => { take(); setOn((o) => o.map((v, n) => (n === i ? !v : v))) }} className={`${chip} ${on[i] ? "bg-[#06264a] text-white" : "bg-[#edf4fd] text-[#06264a] hover:bg-[#d7e7fb]"}`}>{p}</button>
          ))}
          <button suppressHydrationWarning type="button" onClick={() => { take(); setWarm((w) => !w) }} className={`${chip} flex items-center gap-2 bg-[#edf4fd] text-[#06264a] hover:bg-[#d7e7fb]`}>
            <span className="h-4 w-4 rounded-full transition-colors" style={{ background: color }} />Color
          </button>
        </div>
      </div>
      <div aria-hidden className="mx-auto h-[290px] w-[190px] overflow-hidden rounded-[34px] bg-white p-3 shadow-[0_24px_50px_-16px_rgb(6_38_74/0.45),0_0_0_7px_#06264a]">
        <motion.div layout className="flex h-full flex-col gap-2.5">
          <motion.div layout transition={spring} className="min-h-14 flex-1 rounded-[22px] p-4 text-white transition-colors duration-500" style={{ background: color }}>
            <div className="h-2.5 w-14 rounded-full bg-white" /><div className="mt-2 h-2 w-20 rounded-full bg-white/50" />
          </motion.div>
          <AnimatePresence initial={false} mode="popLayout">
            {on[0] && (
              <motion.div key="chart" layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring} className="flex h-[74px] shrink-0 items-end gap-1.5 rounded-[18px] bg-[#edf4fd] p-3">
                {[40, 65, 50, 85, 70, 100].map((h, i) => <motion.span key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ ...spring, delay: 0.1 + i * 0.05 }} className="flex-1 rounded-md transition-colors duration-500" style={{ background: i === 5 ? (warm ? "#1466d8" : "#ff6b00") : color }} />)}
              </motion.div>
            )}
            {on[1] && (
              <motion.div key="list" layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring} className="shrink-0 space-y-2 rounded-[18px] bg-[#edf4fd] p-3">
                {[70, 50].map((w) => <div key={w} className="flex items-center gap-2"><span className="h-4 w-4 rounded-full transition-colors duration-500" style={{ background: color }} /><span className="h-2 rounded-full bg-[#06264a]/25" style={{ width: `${w}%` }} /></div>)}
              </motion.div>
            )}
            {on[2] && <motion.div key="button" layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={spring} className="grid h-10 shrink-0 place-items-center rounded-full transition-colors duration-500" style={{ background: warm ? "#1466d8" : "#ff6b00" }}><span className="h-2 w-14 rounded-full bg-white" /></motion.div>}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

/* Application Management: cause a problem and watch it being repaired */
const BARS = 30
function HealthDemo() {
  const [state, setState] = useState<"fine" | "found" | "fixing">("fine")
  useEffect(() => {
    if (state === "fine") return
    const timer = setTimeout(() => setState(state === "found" ? "fixing" : "fine"), state === "found" ? 1500 : 1900)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <div className="flex h-full flex-col justify-between gap-5">
      <div aria-hidden className="flex h-40 items-center gap-[1.2%]">
        {Array.from({ length: BARS }, (_, i) => {
          const hurt = state === "found" && i > 9 && i < 21
          const tall = 46 + 40 * Math.abs(Math.sin(i * 0.9)) + (i % 3) * 5
          return <motion.span key={i} className="flex-1 rounded-full" animate={{ height: `${hurt ? 9 : tall}%`, backgroundColor: hurt ? "#ff8a33" : "#ffffff" }} transition={{ ...spring, delay: state === "fixing" ? Math.abs(i - 9) * 0.07 : Math.abs(i - 15) * 0.02 }} />
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="flex items-center gap-2.5 text-lg font-semibold">
          <span className={`h-3.5 w-3.5 rounded-full ${state === "fine" ? "bg-white" : "animate-ping bg-[#ffb27a]"}`} />
          {{ fine: "Running smoothly", found: "Problem found", fixing: "Repairing" }[state]}
        </p>
        <button suppressHydrationWarning type="button" disabled={state !== "fine"} onClick={() => setState("found")} className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-white px-5 font-semibold text-[#0b4ea8] transition hover:scale-105 disabled:cursor-default disabled:opacity-60 ${focus}`}>
          <Zap className="h-4 w-4" />Break something
        </button>
      </div>
    </div>
  )
}

/* Infrastructure: more visitors, more servers */
function ScaleDemo() {
  const [visitors, setVisitors] = useState(3)
  const way = useRef(1)
  const { ref, take } = useAutoplay(() => setVisitors((v) => {
    if (v + way.current * 2 > 10 || v + way.current * 2 < 1) way.current *= -1
    return v + way.current * 2
  }), 1500)
  const servers = visitors + 2
  return (
    <div ref={ref} className="flex h-full flex-col justify-between gap-5">
      <ul aria-label={`${servers} servers running`} className="grid h-40 grid-cols-6 content-center gap-2.5">
        <AnimatePresence initial={false}>
          {Array.from({ length: servers }, (_, i) => (
            <motion.li key={i} layout initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 40 }} transition={{ ...spring, delay: (i % 2) * 0.06 }} className="grid aspect-square place-items-center rounded-full bg-[#06264a] text-white">
              <Server aria-hidden className="h-[42%] w-[42%]" />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <label className="block font-semibold">
        <span className="flex justify-between text-lg"><span>Move the traffic</span><span aria-hidden>{servers} servers</span></span>
        <input suppressHydrationWarning type="range" min={1} max={10} value={visitors} onPointerDown={take} onChange={(e) => { take(); setVisitors(Number(e.target.value)) }} className={`mt-2 h-11 w-full cursor-grab accent-[#06264a] ${focus}`} />
      </label>
    </div>
  )
}

/* Staffing: choose a need, the right profile comes to the front */
const roles = [
  { need: "React", role: "React Developer", skills: ["React", "Angular", "Node.js"] },
  { need: "Cloud", role: "Cloud Engineer", skills: ["AWS", "Azure", "Kubernetes"] },
  { need: "Testing", role: "Test Engineer", skills: ["Automation", "Performance", "Quality"] },
  { need: "Data", role: "Data Engineer", skills: ["Python", "Pipelines", "Analytics"] },
  { need: "SAP", role: "SAP Consultant", skills: ["SAP", "Java", "Migration"] },
]
function MatchDemo() {
  const [pick, setPick] = useState(0)
  const { ref, take } = useAutoplay(() => setPick((p) => (p + 1) % roles.length), 2200)
  return (
    <div ref={ref} className="grid h-full items-center gap-5 sm:grid-cols-[150px_1fr]">
      <div role="group" aria-label="Who do you need?" className="flex flex-wrap gap-2 sm:flex-col">
        {roles.map((r, i) => (
          <button suppressHydrationWarning key={r.need} type="button" aria-pressed={i === pick} onClick={() => { take(); setPick(i) }} className={`relative min-h-11 cursor-pointer rounded-full px-5 text-left font-semibold ${focus} ${i === pick ? "text-white" : "text-[#06264a] hover:bg-[#fff1e6]"}`}>
            {i === pick && <motion.span layoutId="need" transition={spring} className="absolute inset-0 rounded-full bg-[#c24e00]" />}
            <span className="relative">{r.need}</span>
          </button>
        ))}
      </div>
      <div className="relative h-[270px]">
        {roles.map((r, i) => {
          const back = (i - pick + roles.length) % roles.length
          const front = back === 0
          return (
            <motion.div
              key={r.need}
              aria-hidden={!front}
              animate={{ x: `${back * 21 - 50}%`, y: back * 7, rotate: back * 5 - 4, scale: 1 - back * 0.07 }}
              transition={{ type: "spring", stiffness: 190, damping: 21 }}
              style={{ zIndex: 10 - back, background: front ? "#ff6b00" : ["", "#ffd5b5", "#cfe4ff", "#ffe6d3", "#e3effd"][back] }}
              className="absolute left-[37%] sm:left-[42%] top-3 flex h-[236px] w-[210px] flex-col justify-between rounded-[32px] p-5 text-[#06264a] shadow-[0_20px_44px_-18px_rgb(6_38_74/0.5)] transition-colors duration-500"
            >
              <span className="flex items-center justify-between">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-xl font-extrabold">{r.role.split(" ").map((w) => w[0]).join("")}</span>
                {front && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, delay: 0.25 }} className="grid h-10 w-10 place-items-center rounded-full bg-[#06264a] text-white"><Check className="h-5 w-5" strokeWidth={3} /></motion.span>}
              </span>
              <span>
                <span className="block text-2xl font-extrabold leading-tight tracking-tight">{r.role}</span>
                <span className="mt-3 flex flex-wrap gap-1.5">{r.skills.map((s) => <span key={s} className="rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold">{s}</span>)}</span>
              </span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

const services: { title: string; href: string; description: string; demo: ReactNode; look: string; text: string; from: number }[] = [
  { title: "Product Development", href: "/services#product-development", demo: <BuildDemo />, look: "bg-white text-[#06264a] lg:col-span-7", text: "text-[#3d4650]", from: -80,
    description: "End-to-end product development services from ideation to deployment, using cutting-edge technologies and agile methodologies." },
  { title: "Application Management", href: "/services#application-management", demo: <HealthDemo />, look: "bg-[#1466d8] text-white lg:col-span-5", text: "text-white", from: 80,
    description: "Comprehensive application lifecycle management, maintenance, and modernization services to keep your systems running smoothly." },
  { title: "Infrastructure Services", href: "/services#infrastructure-services", demo: <ScaleDemo />, look: "bg-[#ff7a1a] text-[#06264a] lg:col-span-5", text: "text-[#06264a]", from: -80,
    description: "Robust cloud and on-premise infrastructure solutions designed for scalability, security, and optimal performance." },
  { title: "Staffing Solutions", href: "/services#staffing-solutions", demo: <MatchDemo />, look: "bg-white text-[#06264a] lg:col-span-7", text: "text-[#3d4650]", from: 80,
    description: "Access top-tier IT talent through our specialized recruitment services, tailored to your unique business needs." },
]

export function ServicesSection() {
  return (
    <section data-nav="Our Services" className="overflow-clip py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Title label="What We Do" title="Our Services" text="Our collection of tech services spans various needs at every stage of the transformation process." />
        <ul className="mt-14 grid gap-4 lg:grid-cols-12 lg:gap-5">
          {services.map((s) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, x: s.from, y: 60 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.9, ease: [0.2, 0.9, 0.2, 1] }}
              className={`flex min-w-0 flex-col gap-7 overflow-hidden rounded-[40px] p-6 shadow-[0_36px_70px_-36px_rgb(6_38_74/0.55)] sm:p-9 ${s.look}`}
            >
              <div className="flex items-start justify-between gap-5">
                <div>
                  <h3 className="text-3xl font-extrabold tracking-[-0.035em] sm:text-4xl">{s.title}</h3>
                  <p className={`mt-3 max-w-lg leading-relaxed ${s.text}`}>{s.description}</p>
                </div>
                <Link href={s.href} aria-label={`Learn more about ${s.title}`} className={`group grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#06264a] text-white transition-transform hover:scale-110 ${focus}`}>
                  <ArrowUpRight className="h-6 w-6 transition-transform duration-300 group-hover:rotate-45" />
                </Link>
              </div>
              <div className="flex-1">{s.demo}</div>
            </motion.li>
          ))}
        </ul>
        <div className="mt-12 text-center">
          <Button asChild size="lg" variant="outline" className="group border-[#043b73] text-[#043b73] hover:bg-[#043b73] hover:text-white">
            <Link href="/services">View All Services<ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
