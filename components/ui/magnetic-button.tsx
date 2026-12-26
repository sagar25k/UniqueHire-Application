"use client"

import type { MouseEvent, ReactNode } from "react"
import Link from "next/link"
import { motion, useMotionValue, useSpring } from "framer-motion"

const PULL = 14 // px the button follows the cursor at most
const looks = {
  primary: "bg-[#043b73] text-white shadow-lg shadow-[#043b73]/25 hover:bg-[#022d58]",
  outline: "border border-border bg-white/80 text-foreground hover:border-[#043b73]/50",
}

/** Round link that leans towards the cursor. */
export function MagneticButton({ children, href, variant = "primary", className = "" }: { children: ReactNode; href: string; variant?: keyof typeof looks; className?: string }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 250, damping: 20 }), sy = useSpring(y, { stiffness: 250, damping: 20 })
  // measured on the link, which stays where it is: measuring the moving part would make it tremble
  const follow = (e: MouseEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    x.set(((e.clientX - box.left) / box.width - 0.5) * 2 * PULL)
    y.set(((e.clientY - box.top) / box.height - 0.5) * 2 * PULL)
  }
  return (
    <Link href={href} className="inline-block" onMouseMove={follow} onMouseLeave={() => { x.set(0); y.set(0) }}>
      <motion.span style={{ x: sx, y: sy }} className={`group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full px-8 text-base font-semibold transition-colors ${looks[variant]} ${className}`}>
        {/* sheen sweep */}
        <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-[120%] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
        <span className="relative z-10 flex items-center gap-2">{children}</span>
      </motion.span>
    </Link>
  )
}
