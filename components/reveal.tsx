"use client"

import { motion } from "framer-motion"
import type { ReactNode } from "react"

interface RevealProps {
  children?: ReactNode
  as?: "div" | "p" | "h2"
  id?: string
  className?: string
  /** Where it comes from: pixels to the side or below, and size. */
  x?: number
  y?: number
  scale?: number
  /** Seconds. */
  delay?: number
  duration?: number
  /** Play on load instead of when scrolled into view. */
  now?: boolean
}

/**
 * Fades and moves its content into place, once. The movement is one `transform` value, so the browser
 * plays it on the GPU and it stays smooth while scripts are busy. For hover movement on the same element
 * use Tailwind's `hover:-translate-y-*` / `hover:scale-*`: they are separate CSS properties and never clash.
 */
export function Reveal({ children, as = "div", id, className, x = 0, y = 0, scale = 1, delay = 0, duration = 0.6, now = false }: RevealProps) {
  const Tag = motion[as]
  const move = (x: number, y: number, scale: number) => `translate(${x}px, ${y}px) scale(${scale})`
  // the end is written out in full: framer-motion reads "none" as scale(0) while it animates
  const shown = { opacity: 1, transform: move(0, 0, 1), transitionEnd: { transform: "none" } }
  return (
    <Tag
      id={id}
      className={className}
      initial={{ opacity: 0, transform: move(x, y, scale) }}
      {...(now ? { animate: shown } : { whileInView: shown, viewport: { once: true } })}
      transition={{ duration, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      {children}
    </Tag>
  )
}
