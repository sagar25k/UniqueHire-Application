"use client"

import { motion, type Variants } from "framer-motion"

const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }
// one `transform` value, so the browser plays it on the GPU
const word: Variants = {
  hidden: { opacity: 0, transform: "translateY(14px)", filter: "blur(8px)" },
  visible: { opacity: 1, transform: "translateY(0px)", filter: "blur(0px)", transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] } },
}

/** Headline whose words come into focus one after the other. The last `shimmerWords` keep a moving blue and orange shine. */
export function WordReveal({ text, shimmerWords = 0, className }: { text: string; shimmerWords?: number; className?: string }) {
  const words = text.split(" ")
  return (
    <motion.h1 className={className} variants={container} initial="hidden" animate="visible" aria-label={text}>
      {words.map((w, i) => (
        <motion.span key={i} variants={word} aria-hidden className="mr-[0.25em] inline-block last:mr-0">
          {i >= words.length - shimmerWords ? <span className="text-shimmer inline-block">{w}</span> : w}
        </motion.span>
      ))}
    </motion.h1>
  )
}
