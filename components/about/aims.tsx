"use client"

import { useRef, useState } from "react"
import { Guy, NAVY, ORANGE, SKY, WHITE } from "./shapes"
import styles from "./about.module.css"

function Climb() {
  return (
    <svg aria-hidden viewBox="0 0 720 420" className="h-full w-full overflow-visible" preserveAspectRatio="xMinYMax meet">
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 130} y={350 - i * 58} width="131" height={90 + i * 58} fill={["#2f7fe6", "#5a9ff0", "#83bcf8", SKY, "#d6e8fd"][i]} />)}
      <g transform="translate(622 118)"><rect x="-4" y="-150" width="8" height="150" rx="4" fill={WHITE} /><path className={styles.flag} d="M4 -148C40 -170 70 -126 112 -148V-82C70 -60 40 -104 4 -82Z" fill={ORANGE} /></g>
      <g className={styles.climb}><g className={styles.hop}><Guy body={WHITE} eyes={NAVY} /></g></g>
    </svg>
  )
}

function Eye({ look }: { look: React.RefObject<SVGGElement | null> }) {
  return (
    <svg aria-hidden viewBox="0 0 640 400" className="h-full w-full overflow-visible" preserveAspectRatio="xMaxYMid meet">
      <defs><clipPath id="about-eye"><path className={styles.lid} d="M20 220C130 80 510 80 620 220C510 360 130 360 20 220Z" /></clipPath></defs>
      {[-58, -30, 0, 30, 58].map((a) => <path key={a} d="M0 -168V-210" transform={`translate(320 235) scale(1.25 1) rotate(${a})`} stroke={NAVY} strokeWidth="16" strokeLinecap="round" />)}
      <g clipPath="url(#about-eye)">
        <rect width="640" height="400" fill={WHITE} />
        <g ref={look} className="transition-transform duration-200 ease-out">
          <g transform="translate(320 220)">
            <circle r="98" fill="#1466d8" />
            <g fill="none" stroke={SKY} strokeWidth="5"><ellipse rx="40" ry="98" /><path d="M-98 0H98M-84 -50H84M-84 50H84M0 -98V98" /></g>
            {[[36, -20], [-52, -34], [-44, -64], [8, -14], [62, 44]].map(([x, y], i) => <circle key={i} className={styles.pin} style={{ animationDelay: `${i * 0.35}s` }} cx={x} cy={y} r="12" fill={ORANGE} stroke={WHITE} strokeWidth="4" />)}
          </g>
        </g>
      </g>
    </svg>
  )
}

const title = "text-[clamp(2.8rem,5.6vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.055em]"

/** Mission and vision share one stage. The slanted line between them gives room to the one being pointed at. */
export function Aims() {
  const [side, setSide] = useState<"mission" | "vision" | null>(null)
  const eye = useRef<SVGGElement>(null)
  const cut = side === "mission" ? 60 : side === "vision" ? 40 : 50
  return (
    <section data-nav="Mission & Vision" className="px-3 py-14 sm:px-5 lg:py-20">
      <div
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return
          const box = e.currentTarget.getBoundingClientRect(), x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height
          setSide(x < 0.5 ? "mission" : "vision")
          if (eye.current) eye.current.style.transform = `translate(${((x - 0.8) * 130).toFixed(1)}px, ${((y - 0.3) * 60).toFixed(1)}px)`
        }}
        onPointerLeave={() => { setSide(null); if (eye.current) eye.current.style.transform = "" }}
        className="relative mx-auto grid max-w-[1560px] gap-3 lg:block lg:h-[min(780px,88svh)] lg:min-h-[600px] lg:overflow-hidden lg:rounded-[56px]"
      >
        <article className="relative overflow-hidden rounded-[40px] bg-[#1466d8] p-7 text-white sm:p-12 lg:absolute lg:inset-0 lg:rounded-none lg:p-0">
          <div className="lg:absolute lg:left-[4.5%] lg:top-[8%] lg:w-[33%]">
            <h2 className={title}>Our Mission</h2>
            <p className="mt-3 text-xl font-bold lg:text-2xl">Transforming Organizations</p>
            <p className="mt-3 leading-relaxed sm:text-lg xl:text-xl xl:leading-relaxed">To empower organizations worldwide with transformative technology solutions and exceptional talent, enabling them to achieve their business objectives and stay ahead in the digital age.</p>
          </div>
          <div className="-mx-7 -mb-7 mt-16 h-60 sm:-mx-12 sm:-mb-12 lg:absolute lg:bottom-0 lg:left-0 lg:m-0 lg:h-[43%] lg:w-[46%]"><Climb /></div>
        </article>
        <article
          style={{ "--cut": `polygon(${cut + 5}% 0, 100% 0, 100% 100%, ${cut - 5}% 100%)` } as React.CSSProperties}
          className="relative overflow-hidden rounded-[40px] bg-[#ff7a1a] p-7 text-[#06264a] transition-[clip-path] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] sm:p-12 lg:absolute lg:inset-0 lg:rounded-none lg:p-0 lg:[clip-path:var(--cut)]"
        >
          <div className="mb-8 h-52 lg:absolute lg:right-[4.5%] lg:top-[7%] lg:mb-0 lg:h-[42%] lg:w-[33%]"><Eye look={eye} /></div>
          <div className="lg:absolute lg:bottom-[8%] lg:right-[4.5%] lg:w-[33%]">
            <h2 className={title}>Our Vision</h2>
            <p className="mt-3 text-xl font-bold lg:text-2xl">Trusted Global Partner</p>
            <p className="mt-3 font-medium leading-relaxed sm:text-lg xl:text-xl xl:leading-relaxed">To be the most trusted global partner for digital transformation, recognized for our innovative solutions, world-class talent network, and unwavering commitment to client success.</p>
          </div>
        </article>
      </div>
    </section>
  )
}
