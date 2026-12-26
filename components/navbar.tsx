"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowRight, ChevronDown } from "lucide-react"
import { placeOf } from "@/lib/place"
import { serviceMenuItems } from "@/lib/services"
import { legalPages, pages as links } from "@/lib/site"

const isHere = (href: string, path: string) => path === href || (href !== "/" && path.startsWith(`${href}/`))
/*
 * The bar always keeps its full layout. Its small shape is only a window cut into it (clip-path) and the two ends
 * move to the middle (transform), so nothing on the page has to be measured again while it opens.
 */
const MOVE = "duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
const TO_MIDDLE = "max(0px, (100cqw - var(--small)) / 2)"
const RING = 2 * Math.PI * 23 // length of the progress ring

/** Names of the links with a pill that rests on the current page and runs to the one under the cursor. */
function Names({ path, open, toggle, close }: { path: string; open: boolean; toggle: () => void; close: () => void }) {
  const list = useRef<HTMLUListElement>(null)
  const [over, setOver] = useState<number | null>(null)
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)
  const here = links.findIndex((l) => isHere(l.href, path))
  const at = open ? 2 : over ?? here
  useEffect(() => {
    const el = list.current
    if (!el) return
    const measure = () => {
      const item = el.children[at] as HTMLElement | undefined
      setPill(at >= 0 && item ? { left: item.offsetLeft, width: item.offsetWidth } : null)
    }
    const observer = new ResizeObserver(measure) // also runs once now, and again when the font arrives
    observer.observe(el)
    return () => observer.disconnect()
  }, [at])
  const look = "relative z-10 flex h-12 cursor-pointer items-center gap-1 rounded-full px-3 font-semibold text-[#06264a] outline-none focus-visible:ring-2 focus-visible:ring-[#1466d8] xl:px-5"
  return (
    <ul ref={list} className="relative flex" onPointerLeave={() => setOver(null)}>
      {links.map((l, i) => (
        <li key={l.href} onPointerEnter={() => setOver(i)}>
          {i === 2 ? (
            <button suppressHydrationWarning type="button" aria-expanded={open} aria-controls="site-panel" onClick={toggle} className={look}>
              {l.name}<ChevronDown aria-hidden className={`h-4 w-4 transition-transform duration-500 ${open ? "rotate-180" : ""}`} />
            </button>
          ) : (
            <Link href={l.href} aria-current={i === here ? "page" : undefined} onClick={close} className={look}>{l.name}</Link>
          )}
        </li>
      ))}
      <motion.li
        aria-hidden
        initial={false}
        animate={{ ...(pill ?? {}), opacity: pill ? 1 : 0, backgroundColor: at === here ? "#ff7a1a" : "#d3e6ff" }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        className="absolute inset-y-0 rounded-full"
      />
    </ul>
  )
}

/** The seven services and the overview; the coloured side shows the one under the cursor. */
function Services({ path, close }: { path: string; close: () => void }) {
  const [at, setAt] = useState(() => Math.max(0, serviceMenuItems.findIndex((s) => s.href === path)))
  const shown = serviceMenuItems[at]
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_19rem]">
      <ul className="grid sm:grid-cols-2 sm:gap-x-2">
        {serviceMenuItems.map((s, i) => (
          <li key={s.href}>
            <Link
              href={s.href}
              aria-current={s.href === path ? "page" : undefined}
              onClick={close}
              onPointerEnter={() => setAt(i)}
              onFocus={() => setAt(i)}
              className={`flex items-center gap-4 rounded-[22px] p-2.5 font-semibold text-[#06264a] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#1466d8] lg:text-lg ${i === at ? "lg:bg-[#e6f0fc]" : ""}`}
            >
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors duration-300 ${s.href === path ? "bg-[#ff7a1a]" : "bg-[#d3e6ff]"}`}><s.icon aria-hidden className="h-5 w-5" /></span>
              {s.name}
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden className="relative hidden min-h-64 overflow-hidden rounded-[28px] bg-[#1466d8] p-7 text-white lg:block">
        <div key={at} className="flex h-full flex-col justify-end animate-in fade-in slide-in-from-bottom-4 duration-500">
          <shown.icon className="absolute -right-5 -top-5 h-36 w-36 text-[#4b93f5]" strokeWidth={1.2} />
          <p className="relative text-2xl font-extrabold tracking-[-0.03em]">{shown.name}</p>
          {"description" in shown && <p className="relative mt-2 leading-snug">{shown.description}</p>}
        </div>
      </div>
    </div>
  )
}

/**
 * One bar that changes its shape: wide with all names at the top of a page, a small island
 * that says where you are while you scroll down, and taller when a menu opens inside it.
 */
export function Navbar() {
  const path = usePathname()
  const bar = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const [small, setSmall] = useState(false)
  const [used, setUsed] = useState(false) // under the cursor or has the keyboard focus
  const [panel, setPanel] = useState<"services" | "menu" | null>(null)
  const page = serviceMenuItems.find((s) => s.href === path)?.name ?? [...links, ...legalPages].find((l) => isHere(l.href, path))?.name ?? "UniqueHire"
  const [place, setPlace] = useState<string | null>(null)
  const compact = small && !used && !panel
  const close = () => setPanel(null)

  useEffect(() => {
    let last = window.scrollY, end = 0
    let parts: HTMLElement[] = []
    const find = () => { parts = [...document.querySelectorAll<HTMLElement>("[data-nav]")] }
    // the page is only measured when its size changes
    const length = new ResizeObserver(() => { find(); end = document.documentElement.scrollHeight - window.innerHeight; read() })
    const read = () => {
      const y = window.scrollY, middle = window.innerHeight / 2
      const section = parts.find((s) => { const r = placeOf(s); return r.top <= middle && r.bottom > middle })
      ring.current?.style.setProperty("stroke-dashoffset", String(RING * (1 - (end > 0 ? Math.min(1, y / end) : 0))))
      if (y < 120) setSmall(false)
      else if (y < last - 2 || y > last + 6) setSmall(y > last)
      if (y < last - 2 || y > last + 6 || y < 120) last = y
      setPlace(section?.dataset.nav ?? null)
    }
    length.observe(document.body) // also reads once now: the page may load already scrolled (reload, #anchor); a new page has other sections
    window.addEventListener("scroll", read, { passive: true })
    window.addEventListener("resize", read)
    return () => {
      length.disconnect()
      window.removeEventListener("scroll", read)
      window.removeEventListener("resize", read)
    }
  }, [path])

  useEffect(() => {
    if (!panel) return
    const from = window.scrollY
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setPanel(null)
      bar.current?.querySelector<HTMLElement>("[aria-expanded=true]")?.focus()
    }
    const press = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setPanel(null) }
    const scroll = () => { if (Math.abs(window.scrollY - from) > 80) setPanel(null) }
    window.addEventListener("keydown", key)
    window.addEventListener("pointerdown", press)
    window.addEventListener("scroll", scroll, { passive: true })
    return () => {
      window.removeEventListener("keydown", key)
      window.removeEventListener("pointerdown", press)
      window.removeEventListener("scroll", scroll)
    }
  }, [panel])

  const now = place ?? page
  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-[100] mx-auto w-[calc(100%-1.5rem)] max-w-[74rem] [--small:18.5rem] [container-type:inline-size] sm:top-4 lg:[--small:21rem]">
      {/* two shadows that swap, one for each shape */}
      <div aria-hidden className={`absolute inset-0 rounded-[36px] shadow-[0_18px_50px_-18px_rgb(6_38_74/0.5)] transition-opacity ${MOVE} ${compact ? "opacity-0" : ""}`} />
      <div aria-hidden className={`absolute inset-y-0 left-1/2 w-[var(--small)] max-w-full -translate-x-1/2 rounded-[36px] shadow-[0_18px_50px_-18px_rgb(6_38_74/0.5)] transition-opacity ${MOVE} ${compact ? "" : "opacity-0"}`} />
      <div
        ref={bar}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") setUsed(true) }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setUsed(false) }}
        onPointerDown={(e) => { if (e.pointerType !== "mouse" && compact) setSmall(false) }}
        onFocus={(e) => { if (e.target.matches(":focus-visible")) setUsed(true) }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setUsed(false); if (e.relatedTarget) setPanel(null) } }}
        style={{ clipPath: `inset(0 ${compact ? "max(0px, (100% - var(--small)) / 2)" : "max(0px, 0%)"} round 36px)` }}
        className={`pointer-events-auto relative bg-white transition-[clip-path] ${MOVE}`}
      >
        <nav aria-label="Main">
          <div className="relative flex h-[68px] items-center justify-between gap-3 px-2.5">
            <Link href="/" aria-label="UniqueHire home" onClick={close} style={{ clipPath: `inset(-4px ${compact ? "calc(100% - 48px)" : "-4px"} -4px -4px)`, transform: `translateX(${compact ? TO_MIDDLE : "0px"})` }} className={`relative flex h-12 w-[222px] shrink-0 items-center rounded-full outline-none transition-[clip-path,transform] focus-visible:ring-2 focus-visible:ring-[#1466d8] ${MOVE}`}>
              {/* only the mark stays when the bar is small */}
              <span className="block overflow-hidden pl-1">
                <Image src="/images/logo.png" alt="" width={180} height={48} priority className="max-w-none" style={{ width: "auto", height: "40px" }} />
              </span>
              <svg aria-hidden viewBox="0 0 50 50" className={`absolute left-0 top-0 h-12 w-12 -rotate-90 transition-opacity duration-300 ${compact ? "opacity-100" : "opacity-0"}`}>
                <circle cx="25" cy="25" r="23" fill="none" stroke="#d3e6ff" strokeWidth="3" />
                <circle ref={ring} cx="25" cy="25" r="23" fill="none" stroke="#1466d8" strokeWidth="3" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING} />
              </svg>
            </Link>

            <div aria-hidden className={`pointer-events-none absolute left-1/2 grid h-12 w-[calc(min(100cqw,var(--small))-136px)] -translate-x-1/2 place-items-center overflow-hidden transition-opacity ${compact ? "opacity-100 delay-150 duration-300" : "opacity-0 duration-100"}`}>
              <span key={now} className="max-w-full truncate text-sm font-bold text-[#06264a] lg:text-base animate-in fade-in slide-in-from-bottom-6 duration-500">{now}</span>
            </div>

            <div inert={compact} className={`absolute left-1/2 hidden -translate-x-1/2 transition-opacity lg:block ${compact ? "pointer-events-none opacity-0 duration-150" : "opacity-100 duration-200"}`}>
              <Names path={path} open={panel === "services"} toggle={() => setPanel((p) => (p === "services" ? null : "services"))} close={close} />
            </div>

            <Link href="/contact" onClick={close} style={{ clipPath: `inset(${compact ? "0px 0px 0px calc(100% - 48px)" : "-5px -5px -5px -5px"} round 28px)`, transform: `translateX(${compact ? `calc(-1 * ${TO_MIDDLE})` : "0px"})` }} className={`group hidden h-12 items-center rounded-full bg-[#06264a] font-bold text-white outline-none ring-offset-2 transition-[clip-path,transform,background-color] hover:bg-[#1466d8] focus-visible:ring-2 focus-visible:ring-[#1466d8] lg:flex ${MOVE}`}>
              <span className="whitespace-nowrap pl-6 pr-1">Get Started</span>
              <span className="grid h-12 w-12 shrink-0 place-items-center"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#ff7a1a] text-[#06264a] transition-transform duration-500 group-hover:-rotate-45"><ArrowRight aria-hidden className="h-5 w-5" /></span></span>
            </Link>

            <button suppressHydrationWarning
              type="button"
              aria-label={panel ? "Close menu" : "Open menu"}
              aria-expanded={panel === "menu"}
              aria-controls="site-panel"
              onClick={() => setPanel((p) => (p ? null : "menu"))}
              style={{ transform: `translateX(${compact ? `calc(-1 * ${TO_MIDDLE})` : "0px"})` }}
              className={`grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full bg-[#ff7a1a] outline-none transition-transform focus-visible:ring-2 focus-visible:ring-[#1466d8] lg:hidden ${MOVE}`}
            >
              <span aria-hidden className="relative h-3 w-5">
                <span className={`absolute left-0 top-0 h-[2.5px] w-full rounded bg-[#06264a] transition-[translate,rotate] duration-500 ${panel ? "translate-y-[5px] rotate-45" : ""}`} />
                <span className={`absolute left-0 top-[10px] h-[2.5px] rounded bg-[#06264a] transition-[translate,rotate,width] duration-500 ${panel ? "w-full -translate-y-[5px] -rotate-45" : "w-3/5"}`} />
              </span>
            </button>
          </div>

          {/* the bar grows to show this */}
          <div id="site-panel" inert={!panel} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.3,1,0.4,1)] ${panel ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="overflow-hidden">
              <div className="max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain p-4 pt-2">
                <ul className="mb-4 border-b border-[#d3e6ff] pb-4 lg:hidden">
                  {links.filter((l) => l.name !== "Services").map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={close} aria-current={isHere(l.href, path) ? "page" : undefined} className="flex items-center gap-3 py-1 pl-2 text-[2.1rem] font-extrabold leading-tight tracking-[-0.045em] text-[#06264a]">
                        {l.name}{isHere(l.href, path) && <span aria-hidden className="h-3 w-3 rounded-full bg-[#ff7a1a]" />}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mb-1 pl-2 font-semibold text-[#8f3800] lg:hidden">Services</p>
                <Services path={path} close={close} />
                <Link href="/contact" onClick={close} className="mt-4 flex h-14 items-center justify-center gap-3 rounded-full bg-[#06264a] text-lg font-bold text-white lg:hidden">Get Started <ArrowRight aria-hidden className="h-5 w-5" /></Link>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  )
}
