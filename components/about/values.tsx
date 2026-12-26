"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { useInView } from "framer-motion"
import { Reveal } from "@/components/reveal"
import { BLUE, gear, NAVY, ORANGE, PEACH, SKY, WHITE } from "./shapes"
import styles from "./about.module.css"

/** Outlines with the same number of corners, so the browser can turn one into another. */
const outline = (r: (angle: number) => number) => `polygon(${Array.from({ length: 120 }, (_, i) => {
  const a = (i / 120) * Math.PI * 2, far = r(a)
  return `${(50 + Math.cos(a) * far).toFixed(2)}% ${(50 + Math.sin(a) * far).toFixed(2)}%`
}).join(",")})`
const forms = [
  outline((a) => 45.5 + 4.5 * Math.cos(a * 8)),
  outline((a) => 44 * (Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5) ** -0.2),
  outline((a) => 43 + 7 * Math.cos(a * 4 + Math.PI)),
  outline((a) => 47.5 + 2.5 * Math.cos(a * 15)),
]

const values: { title: string; text: string; back: string; picture: ReactNode }[] = [
  { title: "Innovation", text: "Continuously pushing boundaries with cutting-edge technologies and methodologies.", back: BLUE, picture: <>
    <g className={styles.rays}>{Array.from({ length: 9 }, (_, i) => <path key={i} d="M0 -118V-140" transform={`translate(200 178) rotate(${(i - 4) * 30})`} stroke={PEACH} strokeWidth="13" strokeLinecap="round" />)}</g>
    <path d="M200 84C146 84 110 124 110 174C110 210 130 232 148 250C158 260 160 272 160 284H240C240 272 242 260 252 250C270 232 290 210 290 174C290 124 254 84 200 84Z" fill={WHITE} />
    <path className={styles.spark} d="M170 284V206L200 226L230 206V284" fill="none" stroke={ORANGE} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="156" y="284" width="88" height="22" rx="11" fill={NAVY} /><rect x="166" y="312" width="68" height="22" rx="11" fill={NAVY} />
  </> },
  { title: "Integrity", text: "Building trust through transparency, honesty, and ethical business practices.", back: PEACH, picture: <>
    <g className={styles.tilt}>
      <rect x="62" y="150" width="276" height="100" rx="26" fill={NAVY} /><rect x="106" y="174" width="188" height="52" rx="26" fill={SKY} />
      <path d="M170 174V226M230 174V226" stroke={NAVY} strokeWidth="5" /><ellipse className={styles.bubble} cx="200" cy="198" rx="25" ry="17" fill={WHITE} />
      <circle cx="84" cy="200" r="7" fill={ORANGE} /><circle cx="316" cy="200" r="7" fill={ORANGE} />
    </g>
    <path d="M200 262L226 306H174Z" fill={ORANGE} />
  </> },
  { title: "Excellence", text: "Delivering exceptional quality in every project and interaction.", back: ORANGE, picture: <>
    {[[118, WHITE], [90, BLUE], [62, WHITE], [32, NAVY]].map(([r, c]) => <circle key={r} cx="200" cy="200" r={r} fill={String(c)} />)}
    <g className={styles.arrow}><path d="M200 200L306 94" stroke={NAVY} strokeWidth="11" strokeLinecap="round" /><path d="M282 118L288 82L322 48L326 74L352 78L318 112Z" fill={ORANGE} stroke={NAVY} strokeWidth="8" strokeLinejoin="round" /></g>
  </> },
  { title: "Collaboration", text: "Working together with clients as true partners to achieve shared goals.", back: SKY, picture: <>
    {[[146, 164, 82, ORANGE, styles.turn], [264, 238, 82, BLUE, styles.back]].map(([x, y, r, c, turn], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${i ? 15 : 0})`}><path className={String(turn)} d={gear(12, Number(r), Number(r) * 0.76)} fill={String(c)} /><circle r="44" fill={WHITE} />
        <g transform={`rotate(${i ? -15 : 0})`}><circle cx="-14" cy="-4" r="6.500" fill={NAVY} /><circle cx="14" cy="-4" r="6.500" fill={NAVY} /><path d="M-13 13Q0 25 13 13" fill="none" stroke={NAVY} strokeWidth="6" strokeLinecap="round" /></g></g>
    ))}
  </> },
]

/** Four living shapes: they keep changing form, and turn under the cursor. */
export function Values() {
  const list = useRef<HTMLUListElement>(null)
  const seen = useInView(list, { amount: 0.2 })
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    if (!seen) return
    const timer = setInterval(() => setTurn((t) => t + 1), 2800)
    return () => clearInterval(timer)
  }, [seen])
  return (
    <section data-nav="Our Values" className="relative overflow-clip py-28 text-[#06264a] lg:py-40">
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgb(255_255_255/0.94)_12%,rgb(255_255_255/0.94)_88%,transparent)]" />
      <div className="relative mx-auto max-w-[1560px] px-6 sm:px-10 lg:px-16">
        <Reveal y={30}>
          <p className="font-semibold text-brand-orange-ink">Our Values</p>
          <h2 className="mt-3 text-[clamp(2.8rem,8vw,8rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">What We Stand For</h2>
        </Reveal>
        <ul ref={list} className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {values.map((v, i) => (
            <li key={v.title} className={i % 2 ? "lg:mt-24" : ""}>
              <Reveal y={60} delay={i * 0.12}>
                <div className="group relative mx-auto aspect-square w-full max-w-[22rem]">
                  <div style={{ clipPath: forms[(i + turn) % 4], background: v.back }} className="absolute inset-0 transition-[clip-path,rotate] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:rotate-45" />
                  <svg aria-hidden viewBox="0 0 400 400" className="relative h-full w-full transition-[scale] duration-500 ease-[cubic-bezier(0.3,1.6,0.5,1)] group-hover:scale-110">{v.picture}</svg>
                </div>
                <h3 className="mt-6 text-3xl font-extrabold tracking-[-0.045em] lg:text-[clamp(1.8rem,2.6vw,2.7rem)]">{v.title}</h3>
                <p className="mt-2 max-w-[22rem] text-lg leading-relaxed">{v.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
