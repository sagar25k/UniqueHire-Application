"use client"

import { motion } from "framer-motion"
import { Building2, Globe2, Users2, Calendar } from "lucide-react"
import ScrollCardLayout from "@/components/ui/scroll-card"

const stats = [
  {
    icon: Calendar,
    value: 2014,
    suffix: "",
    label: "Founded",
    description: "Established with a vision",
    color: "#043b73",
    isYear: true,
  },
  {
    icon: Users2,
    value: 500,
    suffix: "+",
    label: "Employees",
    description: "Growing team worldwide",
    color: "#C24E00",
    isYear: false,
  },
  {
    icon: Globe2,
    value: 5,
    suffix: "",
    label: "Countries",
    description: "Global presence",
    color: "#043b73",
    isYear: false,
  },
  {
    icon: Building2,
    value: 100,
    suffix: "+",
    label: "Clients",
    description: "Trusted partnerships",
    color: "#C24E00",
    isYear: false,
  },
]

export function StatsSection() {
  return (
    <section className="py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        {/* Header (small screens; on lg the sticky panel in ScrollCardLayout shows it) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center lg:hidden"
        >
          <span className="text-sm font-medium uppercase tracking-wider text-brand-orange-ink">
            Our Impact
          </span>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl lg:text-5xl text-balance">
            Numbers That Speak
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground leading-relaxed">
            A decade of excellence in digital transformation and talent solutions across the globe.
          </p>
        </motion.div>

        {/* Stats Scroll Layout */}
        <div className="mt-8">
          <ScrollCardLayout
            cards={stats.map((stat, i) => {
              const rotations = ['rotate-6', 'rotate-0', '-rotate-6', 'rotate-0'];
              return {
                title: stat.label,
                description: stat.description,
                color: stat.color,
                rotation: rotations[i % 4],
                value: stat.value,
                suffix: stat.suffix,
                isYear: stat.isYear,
                icon: stat.icon,
              };
            })}
          />
        </div>
      </div>
    </section>
  )
}
