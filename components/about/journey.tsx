"use client"

import { useRef, useState, type ReactNode } from "react"
import { useMotionValueEvent } from "framer-motion"
import { useProgress } from "@/lib/use-progress"
import { BLUE, Guy, NAVY, ORANGE, PEACH, SKY, WHITE } from "./shapes"
import styles from "./about.module.css"

const years = [
  { year: "2014", event: "Founded in Bangalore with a vision to transform IT consulting" },
  { year: "2016", event: "Expanded operations to Hyderabad and started international projects" },
  { year: "2018", event: "Opened offices in USA and Canada to serve North American clients" },
  { year: "2020", event: "Launched AI-driven recruitment platform and expanded to UAE" },
  { year: "2022", event: "Crossed 500+ employees and served 100+ enterprise clients" },
  { year: "2024", event: "Celebrating 10 years of digital transformation excellence" },
]
const zoom = [1.75, 1.6, 1.38, 1.2, 1.07, 1]
const people = [NAVY, BLUE, ORANGE]
const leaf = "M21.79 13L16 17L17 19L13 18.25V22H11V18.25L7 19L8 17L2.21 13L3.21 12L2.21 9L4.71 9.5L5.71 8L8.71 11L7.71 5L9.71 6L12 2L14.29 6L16.29 5L15.29 11L18.29 8L19.29 9.5L21.79 9L20.79 12Z"

/* What stands on each floor. A floor is 400 wide and 112 high, its top left corner is 0,0. */
const floors: { wall: string; inside: ReactNode }[] = [
  { wall: WHITE, inside: <>
    <rect x="24" y="38" width="118" height="54" rx="8" fill={SKY} /><g transform="translate(66 92) scale(.5)"><Guy body={BLUE} /></g><g transform="translate(102 92) scale(.5)"><Guy body={NAVY} /></g>
    <rect x="170" y="36" width="60" height="76" rx="8" fill={BLUE} /><circle cx="218" cy="78" r="4" fill={WHITE} />
    <rect x="258" y="38" width="118" height="54" rx="8" fill={SKY} /><g transform="translate(316 92) scale(.5)"><Guy body={ORANGE} /></g>
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 41 - 5} 4H${i * 41 + 36}V20A20.500 14 0 0 1 ${i * 41 - 5} 20Z`} fill={i % 2 ? WHITE : ORANGE} />)}
  </> },
  { wall: BLUE, inside: <>
    {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${22 + i * 74} 18)`}><path d="M0 78V34C0 14 18 12 30 0C42 12 60 14 60 34V78Z" fill={i === 2 ? PEACH : "#d6e8fd"} /><g transform="translate(30 78) scale(.52)"><Guy body={people[i % 3]} /></g></g>)}
  </> },
  { wall: ORANGE, inside: <>
    {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${64 + i * 91} 56)`}><circle r="36" fill={WHITE} />{i % 2 ? <path d={leaf} transform="translate(-26 -26) scale(2.150)" fill={ORANGE} /> : <path d="M0 -26L7 -8L26 -8L11 4L16 23L0 12L-16 23L-11 4L-26 -8L-7 -8Z" fill={BLUE} />}</g>)}
  </> },
  { wall: SKY, inside: <>
    <rect x="96" y="14" width="208" height="84" rx="26" fill={NAVY} />
    <g className={styles.scan}><circle cx="160" cy="52" r="16" fill={WHITE} /><circle cx="240" cy="52" r="16" fill={WHITE} /><circle cx="160" cy="52" r="7" fill={ORANGE} /><circle cx="240" cy="52" r="7" fill={ORANGE} /></g>
    <path d="M176 78Q200 92 224 78" fill="none" stroke={WHITE} strokeWidth="6" strokeLinecap="round" />
    {[28, 332].map((x) => <g key={x}>{[0, 1, 2].map((k) => <rect key={k} className={styles.blink} style={{ animationDelay: `${-(k + x / 100)}s` }} x={x} y={22 + k * 26} width="40" height="14" rx="7" fill={k % 2 ? ORANGE : BLUE} />)}</g>)}
  </> },
  { wall: WHITE, inside: <>
    <rect x="16" y="16" width="368" height="80" rx="12" fill="#d6e8fd" />
    {Array.from({ length: 22 }, (_, i) => <g key={i} transform={`translate(${i < 11 ? 42 + i * 32 : 26 + (i - 11) * 32 + 0} ${i < 11 ? 82 : 96}) scale(.5)`}><g className={styles.peek} style={{ animationDelay: `${-((i * 7) % 11) / 2}s` }}><Guy body={people[(i * 2 + Math.floor(i / 11)) % 3]} /></g></g>)}
  </> },
  { wall: ORANGE, inside: <>
    <text x="200" y="92" textAnchor="middle" fontSize="104" fontWeight="800" letterSpacing="-7" fill={WHITE}>10</text>
    {[34, 300].map((x) => [0, 1].map((k) => <rect key={x + k} x={x + k * 38} y="26" width="28" height="62" rx="14" fill={PEACH} />))}
  </> },
]

function Building({ step }: { step: number }) {
  return (
    <svg aria-hidden viewBox="0 0 700 900" className="h-full w-full overflow-visible" preserveAspectRatio="xMidYMax meet">
      <g className={`hidden wide:block ${styles.crane}`} style={{ opacity: step === 5 ? 0 : 1 }}>
        <path d="M610 900V90M640 900V90M610 860L640 800L610 740L640 680L610 620L640 560L610 500L640 440L610 380L640 320L610 260L640 200L610 140M660 110H250M625 50V110M625 50L290 108M625 50L660 108" fill="none" stroke={NAVY} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
        <g className={styles.hook}><path d="M330 112V176" stroke={NAVY} strokeWidth="5" /><path d="M318 178H342V192A12 12 0 0 1 318 192Z" fill={ORANGE} /></g>
      </g>
      <g className={styles.camera} style={{ transform: `scale(${zoom[step]})` }}>
        {floors.map((f, i) => (
          <g key={i} transform={`translate(150 ${788 - i * 112})`}>
            <g className={styles.floor} style={i <= step ? undefined : { transform: "translateY(-520px)", opacity: 0 }}>
              <rect width="400" height="112" fill={f.wall} />{f.inside}<rect x="-10" y="104" width="420" height="8" rx="4" fill={NAVY} />
            </g>
          </g>
        ))}
        {/* the party on the roof */}
        <g className={styles.party} style={{ opacity: step === 5 ? 1 : 0, transform: step === 5 ? "none" : "translateY(40px)" }}>
          <rect x="140" y="216" width="420" height="12" rx="6" fill={NAVY} />
          {[215, 275, 350, 425, 485].map((x, i) => <g key={x} transform={`translate(${x} 217) scale(.72)`}><g className={styles.jump} style={{ animationDelay: `${-i * 0.23}s` }}><Guy body={people[i % 3]} /></g></g>)}
          {[[190, 110, BLUE], [510, 90, ORANGE], [560, 140, SKY]].map(([x, y, c], i) => <g key={i} className={styles.peek} style={{ animationDelay: `${-i}s` }}><path d={`M${x} ${y}q-6 50 4 ${216 - Number(y)}`} fill="none" stroke={NAVY} strokeWidth="2.500" /><ellipse cx={x} cy={y} rx="25" ry="31" fill={String(c)} /></g>)}
          {step === 5 && Array.from({ length: 26 }, (_, i) => <rect key={i} className={styles.confetti} style={{ "--x": `${Math.round(Math.cos(i * 2.4) * (90 + (i % 5) * 45))}px`, animationDelay: `${-(i % 9) * 0.3}s` } as React.CSSProperties} x="345" y="120" width="11" height="18" rx="3" fill={[BLUE, ORANGE, WHITE, NAVY][i % 4]} />)}
        </g>
      </g>
    </svg>
  )
}

/** The company as a building: every milestone puts one more floor on top. */
export function Journey() {
  const section = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  useMotionValueEvent(useProgress(section), "change", (p) => setStep(Math.min(5, Math.floor(p * 6))))
  const jump = (i: number) => {
    const el = section.current
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / 6) * (el.offsetHeight - window.innerHeight), behavior: "smooth" })
  }
  return (
    <section data-nav="Our Journey" ref={section} className="relative h-[520vh] text-[#06264a]">
      <ol className="sr-only">{years.map((y) => <li key={y.year}>{y.year}: {y.event}</li>)}</ol>
      <div className="sticky top-0 h-svh p-3 sm:p-5">
        <div className="relative mx-auto h-full max-w-[1800px] overflow-hidden rounded-[40px] bg-[#cfe4ff] sm:rounded-[56px]">
          {/* the sun climbs with the years */}
          <span aria-hidden className="absolute bottom-0 right-[8%] h-[22vmin] w-[22vmin] rounded-full bg-[#ffc9a1] transition-transform duration-1000 ease-out wide:right-[4%]" style={{ transform: `translateY(${-14 - step * 6.8}svh)` }} />
          {["left-[47%] top-[13%] w-56", "right-[5%] top-[30%] w-36"].map((place, i) => (
            <svg key={place} aria-hidden viewBox="0 -65 412 216" className={`absolute hidden wide:block ${place} ${styles.cloud}`} style={{ animationDelay: `${-i * 7}s` }}><path d="M60 150a60 60 0 0 1-5-119A95 95 0 0 1 235-5a75 75 0 0 1 118 48A55 55 0 0 1 350 150Z" fill={WHITE} /></svg>
          ))}
          <div className="absolute inset-x-0 bottom-[84px] h-[47%] wide:bottom-[92px] [@media(max-height:600px)]:!bottom-14 wide:left-auto wide:right-[3%] wide:h-[calc(100%-120px)] [@media(max-height:600px)]:!h-[calc(100%-72px)] wide:w-[52%]"><Building step={step} /></div>

          <div className="relative p-6 pt-20 sm:px-12 wide:flex wide:h-[calc(100%-92px)] wide:w-[50%] wide:flex-col wide:justify-between wide:pb-10 wide:pl-20 wide:pt-24 [@media(max-height:600px)]:!h-[calc(100%-56px)] [@media(max-height:600px)]:!pb-3 [@media(max-height:600px)]:!pl-10 [@media(max-height:600px)]:!pt-14">
            <div>
              <p className="font-semibold text-brand-orange-ink">Our Journey</p>
              <h2 className="mt-1 text-2xl font-extrabold leading-tight tracking-[-0.04em] sm:text-4xl wide:text-5xl [@media(max-height:600px)]:!text-xl">Milestones That Define Us</h2>
            </div>
            <div aria-hidden>
              <p className="flex h-[1.02em] overflow-hidden text-[clamp(5.5rem,27vw,8rem)] font-extrabold leading-[1.02] tracking-[-0.075em] wide:text-[min(15.5vw,34vh)] [@media(max-height:600px)]:!text-[28vh]">
                20
                {[0, 1].map((d) => (
                  <span key={d} style={d ? undefined : { width: step < 3 ? "0.43em" : "0.62em" }} className="grid justify-items-start transition-[width] duration-700">
                    {years.map((y, i) => <span key={y.year} style={{ transform: `translateY(${(i - step) * 110}%)`, transitionDelay: `${d * 60}ms` }} className="transition-transform duration-700 ease-[cubic-bezier(0.3,0.9,0.2,1)] [grid-area:1/1]">{y.year[2 + d]}</span>)}
                  </span>
                ))}
              </p>
              <div className="grid wide:mt-3">
                {years.map((y, i) => <p key={y.year} className={`max-w-[34rem] text-balance text-lg font-bold leading-snug transition-[opacity,translate] duration-500 [grid-area:1/1] wide:text-3xl [@media(max-height:600px)]:!text-base ${i === step ? "delay-150" : `opacity-0 ${i < step ? "-translate-y-4" : "translate-y-4"}`}`}>{y.event}</p>)}
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex h-[84px] [@media(max-height:600px)]:!h-14 items-center bg-[#1466d8] pl-3 sm:gap-2 sm:pl-10 wide:h-[92px] wide:justify-start wide:pl-[4.4rem]">
            {years.map((y, i) => (
              <button suppressHydrationWarning key={y.year} type="button" onClick={() => jump(i)} aria-label={`Show ${y.year}`} aria-current={i === step} className={`h-11 cursor-pointer rounded-full px-1.5 text-sm font-bold outline-offset-2 outline-white transition-colors duration-300 sm:px-5 sm:text-base ${i === step ? "bg-[#ff7a1a] text-[#06264a]" : "text-white hover:bg-[#3b8bf2]"}`}>{y.year}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
