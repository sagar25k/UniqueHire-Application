"use client"

import { useRef, type ReactNode } from "react"
import { useMotionValueEvent } from "framer-motion"
import { Reveal } from "@/components/reveal"
import { useScrollValue } from "@/lib/use-progress"
import { BLUE, NAVY, ORANGE, PEACH, SKY, WHITE } from "./shapes"
import styles from "./about.module.css"

/* Pictures are drawn into a window of 204 x 236 */
const stamps: { country: string; back: string; art: ReactNode }[] = [
  { country: "India", back: ORANGE, art: <><circle cx="102" cy="92" r="62" fill="#ffa35c" /><path d="M0 196H204V236H0Z" fill={NAVY} /><path fillRule="evenodd" d="M44 200V84H36V68H50V56H154V68H168V84H160V200ZM78 200H126V128A24 24 0 0 0 78 128Z" fill={WHITE} /><path d="M44 96H160V104H44Z" fill={PEACH} /><path d="M82 56V44H122V56Z" fill={WHITE} /></> },
  { country: "USA", back: SKY, art: <><circle cx="150" cy="60" r="28" fill={WHITE} /><path d="M0 176H204V236H0Z" fill={BLUE} /><path d="M-10 118Q24 150 54 52Q102 196 150 52Q180 150 214 118" fill="none" stroke={ORANGE} strokeWidth="6" /><path d="M22 124V160M38 100V160M70 96V160M86 118V160M102 124V160M118 118V160M134 96V160M166 100V160M182 124V160" stroke={ORANGE} strokeWidth="3" /><path d="M46 44H62V196H46ZM142 44H158V196H142ZM0 156H204V168H0Z" fill={ORANGE} /></> },
  { country: "Canada", back: WHITE, art: <><path d="M0 0H204V236H0Z" fill="#ffe9da" /><path transform="translate(12 24) scale(7.5)" d="M21.79 13L16 17L17 19L13 18.25V22H11V18.25L7 19L8 17L2.21 13L3.21 12L2.21 9L4.71 9.5L5.71 8L8.71 11L7.71 5L9.71 6L12 2L14.29 6L16.29 5L15.29 11L18.29 8L19.29 9.5L21.79 9L20.79 12Z" fill={ORANGE} /></> },
  { country: "UAE", back: PEACH, art: <><circle cx="52" cy="66" r="30" fill={ORANGE} /><path d="M99 10H105V50H112V88H120V126H128V164H138V214H66V164H76V126H84V88H92V50H99Z" fill={NAVY} /><path d="M0 196Q60 164 120 194T204 186V236H0Z" fill="#ff9a4d" /></> },
  { country: "Australia", back: BLUE, art: <><circle cx="158" cy="50" r="24" fill={ORANGE} /><path d="M0 184H204V236H0Z" fill={NAVY} /><path d="M22 178Q24 116 76 88Q84 142 68 178ZM66 178Q74 100 128 66Q136 134 114 178ZM112 178Q124 118 168 96Q174 146 156 178ZM154 178Q162 144 190 130Q194 158 186 178Z" fill={WHITE} /><path d="M10 176H196V188H10Z" fill={PEACH} /></> },
]
const numbers = [
  { value: "10+", label: "Years of Excellence", tone: "text-[#1466d8]" },
  { value: "500+", label: "Team Members", tone: "text-[#e85d00]" },
  { value: "100+", label: "Enterprise Clients", tone: "text-[#06264a]" },
]

function Stamp({ country, back, art }: (typeof stamps)[number]) {
  const id = `stamp-${country}`
  return (
    <svg viewBox="0 0 260 340" role="img" aria-label={country} className="block w-full">
      <defs>
        <mask id={id}><rect width="260" height="340" fill="#fff" /><rect width="260" height="340" fill="none" stroke="#000" strokeWidth="13" strokeDasharray="0 20" strokeLinecap="round" /></mask>
        <clipPath id={`${id}-in`}><rect width="204" height="236" /></clipPath>
      </defs>
      <g mask={`url(#${id})`}>
        <rect width="260" height="340" fill="#fff" />
        <g transform="translate(28 28)" clipPath={`url(#${id}-in)`}><rect width="204" height="236" fill={back} />{art}</g>
        <text x="28" y="302" fontSize="29" fontWeight="800" letterSpacing="-1" fill={NAVY}>{country}</text>
      </g>
    </svg>
  )
}

/** The company's way round the world: a pile of stamps that fans out while it is scrolled into view. */
export function Story() {
  const fan = useRef<HTMLUListElement>(null)
  const open = useScrollValue(fan, (box) => (window.innerHeight * 0.92 - box.top) / (window.innerHeight * 0.55))
  useMotionValueEvent(open, "change", (v) => fan.current?.style.setProperty("--open", (v * v * (3 - 2 * v)).toFixed(4)))
  return (
    <section data-nav="Our Story" className="relative overflow-clip py-24 text-[#06264a] lg:py-32">
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgb(255_255_255/0.94)_12%,rgb(255_255_255/0.94)_88%,transparent)]" />
      <div className="relative mx-auto max-w-[1500px] px-6 sm:px-10 lg:px-16">
        <Reveal y={30}>
          <p className="font-semibold text-brand-orange-ink">Our Story</p>
          <h2 className="mt-3 max-w-[15ch] text-[clamp(2.5rem,7vw,7rem)] font-extrabold leading-[0.96] tracking-[-0.055em] lg:max-w-none">A Decade of Excellence in Digital Transformation</h2>
        </Reveal>

        <ul ref={fan} className={styles.fan}>
          {stamps.map((s, i) => (
            <li key={s.country} style={{ "--n": i - 2, "--far": Math.abs(i - 2) ** 2, zIndex: 5 - Math.abs(i - 2) } as React.CSSProperties}><div><Stamp {...s} /></div></li>
          ))}
        </ul>

        <div className="grid gap-x-16 gap-y-6 text-lg font-medium leading-relaxed lg:grid-cols-2 lg:text-xl lg:leading-relaxed">
          <p>Founded in 2014 by recruitment leaders with extensive corporate and consulting experience, UniqueHire began with a simple yet powerful vision: to bridge the gap between exceptional talent and transformative technology.</p>
          <p>Over the years, we have grown from a small team in Bangalore to a global organization with offices across India, USA, Canada, UAE, and Australia. Our commitment to excellence and innovation has helped us serve over 100 enterprise clients worldwide.</p>
        </div>
        <dl className="mt-14 grid gap-8 sm:grid-cols-3 lg:mt-20">
          {numbers.map((n, i) => (
            <Reveal key={n.label} y={40} delay={i * 0.12} className="flex flex-col-reverse">
              <dt className="mt-2 text-lg font-bold lg:text-2xl">{n.label}</dt>
              <dd className={`text-[clamp(5rem,10vw,10rem)] font-extrabold leading-[0.85] tracking-[-0.07em] ${n.tone}`}>{n.value}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}
