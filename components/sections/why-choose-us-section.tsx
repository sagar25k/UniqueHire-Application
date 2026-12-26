"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useInView, useTransform, type MotionStyle, type MotionValue } from "framer-motion"
import { Check, Heart, User } from "lucide-react"
import { Loop } from "@/components/ui/loop"
import { Title } from "@/components/ui/section-title"
import { useProgress } from "@/lib/use-progress"

/* 50+: skills taken from our own service and job pages, sliding past */
const skills = [
  ["React", "Cloud migration", "SAP", "Python", "CI/CD", "Java"],
  ["AWS", "Machine learning", "Angular", "Test automation", "Azure"],
  ["Kubernetes", "Data pipelines", "Node.js", "Edge computing", "Analytics"],
]
function Skills() {
  return (
    <div className="absolute inset-y-0 -left-6 -right-24 lg:[mask-image:linear-gradient(to_right,transparent,black_22%)] flex -rotate-6 flex-col justify-center gap-4">
      {skills.map((row, r) => (
        <Loop key={r} className="flex w-max gap-4" x={r % 2 ? ["-50%", "0%"] : ["0%", "-50%"]} duration={26 + r * 6} ease="linear">
          {[...row, ...row, ...row, ...row].map((s, i) => (
            <span key={i} className={`whitespace-nowrap rounded-full px-7 py-4 text-2xl font-bold transition-[background-color,color,scale] duration-300 hover:scale-110 hover:bg-[#ff6b00] hover:text-[#06264a] sm:text-3xl ${(i + r) % 4 === 0 ? "bg-[#1466d8] text-white" : "bg-white text-[#06264a]"}`}>{s}</span>
          ))}
        </Loop>
      ))}
    </div>
  )
}

/* AI: follows the cursor and connects to the people that fit */
const crowd = Array.from({ length: 19 }, (_, i) => {
  const a = i * 2.4, far = 14 + 33 * Math.sqrt((i + 0.5) / 19)
  return { x: +(50 + Math.cos(a) * far).toFixed(2), y: +(50 + Math.sin(a) * far).toFixed(2) }
})
function Matching() {
  const box = useRef<HTMLDivElement>(null)
  const visible = useInView(box, { amount: 0.4 })
  const [eye, setEye] = useState({ x: 62, y: 40 })
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (!visible || held) return
    let n = 0
    const timer = setInterval(() => { n++; setEye({ x: 50 + Math.cos(n * 2) * 26, y: 50 + Math.sin(n * 2) * 26 }) }, 1500)
    return () => clearInterval(timer)
  }, [visible, held])
  const best = crowd.map((p, i) => ({ i, d: Math.hypot(p.x - eye.x, p.y - eye.y) })).sort((a, b) => a.d - b.d).slice(0, 4).map((p) => p.i)
  const spring = { type: "spring", stiffness: 160, damping: 20 } as const
  return (
    <div
      ref={box}
      className="absolute left-1/2 top-1/2 aspect-square h-[92%] max-w-full -translate-x-1/2 -translate-y-1/2"
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHeld(true); setEye({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }) }}
      onPointerLeave={() => setHeld(false)}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
        {best.map((p, i) => <motion.line key={i} stroke="#06264a" strokeWidth={i ? 0.6 : 1.3} strokeLinecap="round" initial={false} animate={{ x1: eye.x, y1: eye.y, x2: crowd[p].x, y2: crowd[p].y }} transition={spring} />)}
        <motion.circle r="3.400" fill="#06264a" initial={false} animate={{ cx: eye.x, cy: eye.y }} transition={spring} />
      </svg>
      {crowd.map((p, i) => {
        const rank = best.indexOf(i)
        return (
          <span key={i} className={`absolute grid h-[11%] w-[11%] place-items-center rounded-full transition-[scale,background-color,color] duration-300 ${rank === 0 ? "scale-150 bg-[#06264a] text-white" : rank > 0 ? "scale-110 bg-white text-[#06264a]" : "bg-[#ffa35c] text-[#06264a]"}`} style={{ left: `${p.x - 5.5}%`, top: `${p.y - 5.5}%` }}>
            {rank === 0 ? <Check className="h-1/2 w-1/2" strokeWidth={3.5} /> : <User className="h-1/2 w-1/2" />}
          </span>
        )
      })}
    </div>
  )
}

/* 24h: a day dial that shows the real time */
function Day() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    const first = setTimeout(tick), timer = setInterval(tick, 1000)
    return () => { clearTimeout(first); clearInterval(timer) }
  }, [])
  const hour = now ? now.getHours() : -1
  const two = (n: number) => String(n).padStart(2, "0")
  return (
    <div className="absolute left-1/2 top-1/2 aspect-square h-[94%] max-w-full -translate-x-1/2 -translate-y-1/2">
      <svg viewBox="-100 -100 200 200" className="h-full w-full">
        {Array.from({ length: 24 }, (_, i) => (
          <rect key={i} x="-6.500" y="-97" width="13" height={i === hour ? 40 : 27} rx="6.500" transform={`rotate(${i * 15})`} fill={i === hour ? "#ff6b00" : i < hour ? "#1466d8" : "#d6e6fa"} style={{ transition: "fill 0.6s" }} />
        ))}
        {now && <g style={{ transform: `rotate(${(Math.floor(now.getTime() / 1000) % 21600) * 6}deg)`, transition: "transform 0.5s cubic-bezier(0.3,1.6,0.5,1)" }}><circle cy="-61" r="4" fill="#ff6b00" /></g>}
      </svg>
      <p className="absolute inset-0 grid place-content-center text-center text-[#06264a]">
        <span className="text-3xl font-extrabold tabular-nums tracking-tight sm:text-5xl">{now ? `${two(hour)}:${two(now.getMinutes())}` : "--:--"}</span>
        <span className="font-medium">right now</span>
      </p>
    </div>
  )
}

/* 98%: one hundred hearts, 98 of them full */
function Hearts() {
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { once: true, amount: 0.5 })
  return (
    <div ref={box} className="absolute left-1/2 top-1/2 grid aspect-square h-[88%] max-w-full -translate-x-1/2 -translate-y-1/2 grid-cols-10 place-items-center">
      {Array.from({ length: 100 }, (_, i) => (
        <span key={i} className="grid h-full w-full place-items-center transition-[scale,rotate] duration-500 ease-out hover:rotate-12 hover:scale-[1.7] hover:duration-75">
          <Heart className="h-[70%] w-[70%] transition-[scale,fill]" strokeWidth={2.2} style={{ color: i < 98 ? "#fff" : "#a9cdfb", fill: seen && i < 98 ? (i % 7 === 3 ? "#ff7a1a" : "#fff") : "transparent", stroke: i < 98 && i % 7 === 3 ? "#ff7a1a" : undefined, scale: seen ? "1" : "0.2", transitionDuration: "500ms", transitionDelay: seen ? `${i * 14}ms` : "0ms" }} />
        </span>
      ))}
    </div>
  )
}

const reasons = [
  { title: "Experienced Consultants", number: "50+", label: "Technologies", Visual: Skills, look: "bg-[#cfe4ff] text-[#06264a]",
    text: "Our team consists of industry veterans with deep expertise across multiple technology domains and business verticals." },
  { title: "AI-Driven Hiring", number: "15+", label: "Industries", Visual: Matching, look: "bg-[#ff7a1a] text-[#06264a]",
    text: "Leveraging advanced AI and machine learning to match the right talent with the right opportunities efficiently." },
  { title: "Fast Recruitment Process", number: "24h", label: "Response Time", Visual: Day, look: "bg-white text-[#06264a]",
    text: "Streamlined processes and dedicated teams ensure rapid placement without compromising on quality." },
  { title: "Strong Client Relationships", number: "98%", label: "Client Satisfaction", Visual: Hearts, look: "bg-[#1466d8] text-white",
    text: "Building lasting partnerships through transparency, trust, and consistent delivery of exceptional results." },
]

function Poster({ reason: r, i, progress }: { reason: (typeof reasons)[number]; i: number; progress: MotionValue<number> }) {
  // on a screen too short for a whole poster they simply follow each other, so no text gets covered
  // posters underneath step back while the next one slides over them
  const scale = useTransform(progress, [i / 4, 1], [1, 1 - (3 - i) * 0.035])
  return (
    <motion.li style={{ scale, "--top": `calc(5.5rem + ${i * 16}px)` } as MotionStyle} className={`relative mb-8 grid min-h-[min(600px,calc(100svh-9.5rem))] origin-top overflow-hidden rounded-[40px] [@media(min-height:840px)]:sticky [@media(min-height:840px)]:top-[var(--top)] lg:[@media(min-height:640px)]:sticky lg:[@media(min-height:640px)]:top-[var(--top)] shadow-[0_-18px_60px_-30px_rgb(6_38_74/0.35)] sm:rounded-[56px] lg:grid-cols-2 ${r.look}`}>
      <div className="relative z-10 flex flex-col justify-between gap-5 p-7 sm:p-12 lg:p-14">
        <p>
          <span className="block text-[5.5rem] font-extrabold leading-[0.86] tracking-[-0.055em] sm:text-[8rem] lg:text-[clamp(8rem,13vw,12.5rem)]">{r.number}</span>
          <span className="mt-3 block text-xl font-bold sm:text-2xl">{r.label}</span>
        </p>
        <div className="max-w-md">
          <h3 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl">{r.title}</h3>
          <p className="mt-2 leading-relaxed sm:mt-3 sm:text-lg">{r.text}</p>
        </div>
      </div>
      <div aria-hidden className="relative h-[270px] overflow-hidden lg:h-auto"><r.Visual /></div>
    </motion.li>
  )
}

export function WhyChooseUsSection() {
  const list = useRef<HTMLOListElement>(null)
  const progress = useProgress(list, 88)
  return (
    <section data-nav="Why Choose Us" className="px-3 py-24 sm:px-5 lg:py-32">
      <div className="mx-auto max-w-7xl px-1 lg:px-8">
        <Title label="Why Choose Us" title="Your Trusted Partner in Digital Growth" text="We combine deep industry knowledge with cutting-edge technology to deliver transformative solutions that drive real business value." />
      </div>
      <ol ref={list} className="mx-auto mt-14 max-w-[1400px]">
        {reasons.map((r, i) => <Poster key={r.title} reason={r} i={i} progress={progress} />)}
      </ol>
    </section>
  )
}
