"use client"

import { motion } from "framer-motion"

/** Large left-aligned title whose words rise into place, with the text beside it. */
export function Title({ label, title, text }: { label: string; title: string; text: string }) {
  return (
    <motion.div initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.4 }} transition={{ staggerChildren: 0.07 }} className="grid items-end gap-x-12 gap-y-5 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <p className="font-semibold text-brand-orange-ink">{label}</p>
        <h2 className="mt-3 text-5xl font-extrabold leading-[1.02] tracking-[-0.045em] text-[#06264a] sm:text-6xl lg:text-7xl">
          {title.split(" ").map((word, i) => (
            <span key={i} className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] pr-[0.24em] align-top last:pr-[0.05em]">
              <motion.span className="inline-block" variants={{ hidden: { y: "115%", rotate: 6 }, shown: { y: 0, rotate: 0, transition: { duration: 0.9, ease: [0.2, 0.9, 0.2, 1] } } }}>{word}</motion.span>
            </span>
          ))}
        </h2>
      </div>
      <motion.p className="max-w-md text-lg leading-relaxed text-muted-foreground lg:pb-2" variants={{ hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.8, delay: 0.3 } } }}>{text}</motion.p>
    </motion.div>
  )
}
