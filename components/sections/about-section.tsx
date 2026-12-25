"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { motion, useInView, useMotionValue, useTransform, type MotionValue } from "framer-motion"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { mountScene } from "@/lib/mount-scene"

/** Printed on the ribbon (ribbon-scene.ts). */
const strengths = ["Digital Transformation Experts", "Global Talent Network", "AI-Driven Solutions", "Agile Methodologies"]
const text = [
  "UniqueHire is a digital transformation IT consulting & services company established in 2014 by recruitment leaders with strong corporate and consulting experience.",
  "We help organizations build strong teams, scale globally, and compete in modern markets through technology and talent solutions.",
]

function Word({ children, from, to, lit }: { children: string; from: number; to: number; lit: MotionValue<number> }) {
  const opacity = useTransform(lit, [from, to], [0.22, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

/** 0 when the top of `ref` enters the lower part of the window, 1 when it is a little above the middle. */
function useLit(ref: RefObject<HTMLElement | null>) {
  const lit = useMotionValue(0)
  useEffect(() => {
    const read = () => {
      if (ref.current) lit.set(Math.max(0, Math.min(1, (window.innerHeight * 0.88 - ref.current.getBoundingClientRect().top) / (window.innerHeight * 0.42))))
    }
    read()
    window.addEventListener("scroll", read, { passive: true })
    window.addEventListener("resize", read)
    return () => {
      window.removeEventListener("scroll", read)
      window.removeEventListener("resize", read)
    }
  }, [ref, lit])
  return lit
}

/** The words light up one after the other as the page scrolls. */
function Story() {
  const ref = useRef<HTMLDivElement>(null)
  const lit = useLit(ref)
  const total = text.join(" ").split(" ").length
  return (
    <div ref={ref} className="max-w-xl space-y-5 text-lg font-medium leading-relaxed text-[#06264a] sm:text-xl sm:leading-relaxed">
      {text.map((part, p) => {
        const before = p ? text[0].split(" ").length : 0
        return <p key={p}>{part.split(" ").map((word, i) => <Word key={i} lit={lit} from={((before + i) / total) * 0.85} to={((before + i) / total) * 0.85 + 0.15}>{word}</Word>)}</p>
      })}
    </div>
  )
}

/** A word of the page that the ribbon can pass behind and in front of. */
const Ink = ({ children }: { children: string }) => <span data-ink className="inline-block">{children}</span>

export function AboutSection() {
  const section = useRef<HTMLElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const near = useInView(section, { margin: "700px", once: true })
  // "page": the words of the page show; "ribbon": the 3D scene draws them; "plain": no 3D on this device
  const [look, setLook] = useState<"page" | "ribbon" | "plain">("page")
  useEffect(() => {
    const el = section.current
    if (!near || !el || !box.current) return
    return mountScene(box.current, async (canvas) => (await import("@/components/ui/ribbon-scene")).startRibbon(canvas, el, strengths), {
      ready: () => setLook("ribbon"),
      failed: () => setLook("plain"),
    })
  }, [near])
  const ink = look === "ribbon" ? "opacity-0" : ""

  return (
    <section data-nav="About Us" ref={section} className="relative overflow-clip pb-28 pt-32 text-[#06264a] lg:pb-40 lg:pt-44">
      {/* the coloured floor fades to white here, so the type and the ribbon stand alone */}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgb(255_255_255/0.94)_12%,rgb(255_255_255/0.94)_88%,transparent)]" />
      <div ref={box} aria-hidden className="pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-[1500px] px-6 sm:px-10 lg:px-16">
        <p className="font-semibold text-brand-orange-ink sm:text-lg">About Us</p>
        <h2 className={`mt-3 text-[clamp(2.7rem,14vw,7.5rem)] font-extrabold leading-[0.98] tracking-[-0.055em] lg:text-[clamp(6rem,9.6vw,9.6rem)] ${ink}`}>
          <span className="block"><Ink>Building</Ink> <Ink>the</Ink></span>
          <span className="block lg:text-center"><Ink>Future</Ink> <Ink>of</Ink> <br className="lg:hidden" /><Ink>Digital</Ink></span>
          <span className="block lg:text-right"><Ink>Excellence</Ink></span>
        </h2>
        <div className="mt-32 grid items-center gap-x-16 gap-y-20 sm:mt-40 lg:mt-36 lg:grid-cols-[1fr_1.05fr]">
          <div className="text-center lg:order-last">
            <p className={`text-[clamp(10rem,46vw,20rem)] font-extrabold leading-[0.95] tracking-[-0.07em] lg:text-[clamp(16rem,25vw,24rem)] ${ink}`}><Ink>10+</Ink></p>
            <p className="mt-10 text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:mt-14">Years of Excellence</p>
          </div>
          <div>
            <Story />
            <ul className={look === "plain" ? "mt-6 list-disc space-y-1 pl-5 text-lg font-bold" : "sr-only"}>{strengths.map((s) => <li key={s}>{s}</li>)}</ul>
            <Link href="/about" className="group mt-9 inline-flex min-h-14 items-center gap-4 rounded-full bg-[#06264a] py-2 pl-7 pr-2 text-lg font-bold text-white outline-offset-4 transition-colors duration-300 hover:bg-[#1466d8]">
              Learn More About Us
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#ff7a1a] text-[#06264a] transition-transform duration-500 group-hover:-rotate-45"><ArrowRight className="h-5 w-5" /></span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
