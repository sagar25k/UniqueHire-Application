"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, Github, Linkedin, Mail } from "lucide-react"

interface Item {
  name: string
  title: string
  description: string
  imageUrl: string
  githubUrl?: string
  linkedinUrl?: string
  mailUrl?: string
}

const swap = { duration: 0.4, ease: "easeInOut" } as const
const arrow = "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-gray-100 text-gray-700 shadow-md transition-[scale,background-color] hover:scale-105 hover:bg-gray-200"

/** One person at a time, changing by itself until someone points at it. */
export function TestimonialCarousel({ items }: { items: Item[] }) {
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = items.length

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setAt((i) => (i + 1) % count), 4500)
    return () => clearInterval(timer)
  }, [count, paused])

  const person = items[at]
  const links = [
    { icon: Linkedin, url: person.linkedinUrl, label: "LinkedIn" },
    { icon: Github, url: person.githubUrl, label: "GitHub" },
    { icon: Mail, url: person.mailUrl, label: "Email" },
  ]

  return (
    <div
      className="mx-auto w-full max-w-5xl px-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative mx-auto mt-10 flex max-w-sm flex-col items-center justify-center text-center md:min-h-[470px] md:max-w-none md:flex-row md:text-left">
        <div className="mb-8 aspect-square w-full shrink-0 overflow-hidden rounded-3xl bg-gray-200 shadow-xl md:mb-0 md:w-[470px] md:shadow-2xl">
          <AnimatePresence mode="wait">
            <motion.div key={person.imageUrl} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={swap} className="h-full w-full">
              <Image src={person.imageUrl} alt={person.name} width={470} height={470} className="h-full w-full object-cover" draggable={false} priority />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="z-10 px-4 md:-ml-[120px] md:max-w-xl md:flex-1 md:rounded-3xl md:border md:border-border/50 md:bg-white md:p-10 md:shadow-xl">
          <AnimatePresence mode="wait">
            <motion.div key={person.name} initial={{ opacity: 0, transform: "translateX(20px)" }} animate={{ opacity: 1, transform: "translateX(0px)" }} exit={{ opacity: 0, transform: "translateX(-20px)" }} transition={swap}>
              <h2 className="mb-2 text-2xl font-bold text-gray-900 md:text-3xl md:font-extrabold md:tracking-tight">{person.name}</h2>
              <p className="mb-4 text-xs font-bold uppercase tracking-widest text-brand-orange-ink md:mb-2 md:text-sm md:font-semibold">{person.title}</p>
              <div className="mb-6 hidden h-1 w-12 rounded-full bg-[#043b73]/30 md:block" />
              <p className="mb-8 text-base leading-relaxed text-black md:text-lg">{person.description}</p>
              <div className="mt-8 flex justify-end space-x-4 border-t border-border/40 pt-6">
                {links.map(({ icon: Icon, url, label }) => url && (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-900 text-white transition-[scale,background-color] hover:scale-105 hover:bg-[#043b73]">
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mb-8 mt-12 flex items-center justify-center gap-6">
        <button suppressHydrationWarning type="button" onClick={() => setAt((at - 1 + count) % count)} aria-label="Previous team member" className={arrow}><ChevronLeft className="h-6 w-6" /></button>
        <div className="flex gap-3">
          {items.map((item, i) => (
            <button
              suppressHydrationWarning
              key={item.name}
              type="button"
              onClick={() => setAt(i)}
              aria-label={`Show ${item.name}`}
              aria-current={i === at}
              className={`relative h-3 w-3 cursor-pointer rounded-full transition-[width,scale,background-color] duration-300 after:absolute after:-inset-1.5 ${i === at ? "scale-125 bg-[#043b73] md:w-8" : "bg-gray-400 hover:bg-gray-500"}`}
            />
          ))}
        </div>
        <button suppressHydrationWarning type="button" onClick={() => setAt((at + 1) % count)} aria-label="Next team member" className={arrow}><ChevronRight className="h-6 w-6" /></button>
      </div>
    </div>
  )
}
