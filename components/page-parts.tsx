/* Blocks that several pages share, so that they look and move the same everywhere. */
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"

type Tone = "blue" | "orange"

const tones = {
  blue: { chip: "bg-[#e6ebf1]", icon: "text-[#043b73]", text: "text-[#043b73]", button: "bg-[#043b73] text-white hover:bg-[#043b73]/90", wash: "from-[#043b73] to-[#366296]", onWash: "text-white/90" },
  orange: { chip: "bg-[#fff0e6]", icon: "text-[#FF6B00]", text: "text-brand-orange-ink", button: "bg-[#C24E00] text-white hover:bg-[#C24E00]/90", wash: "from-[#C24E00] to-[#A84300]", onWash: "text-white" },
}

/** Centred opening of a main page. `children` goes under the text. */
export function PageHero({ label, title, text, children }: { label: string; title: ReactNode; text: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden pt-32 pb-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Reveal now y={20} className="text-center">
          <span className="text-sm font-medium uppercase tracking-wider text-brand-orange-ink">{label}</span>
          <h1 className="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl text-balance">{title}</h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg text-muted-foreground leading-relaxed">{text}</p>
          {children}
        </Reveal>
      </div>
    </section>
  )
}

/** Centred title above a section. */
export function SectionTitle({ label, title, text }: { label?: string; title: ReactNode; text?: string }) {
  return (
    <Reveal y={20} className="mb-16 text-center">
      {label && <span className="mb-4 block text-sm font-medium uppercase tracking-wider text-brand-orange-ink">{label}</span>}
      <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
      {text && <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground leading-relaxed">{text}</p>}
    </Reveal>
  )
}

/** Opening of a service page. `picture` stands beside the text on large screens. */
export function ServiceHero({ icon: Icon, label, title, action, other, tone = "blue", picture, children }: {
  icon: LucideIcon; label: string; title: ReactNode; action: string; other: string; tone?: Tone; picture?: ReactNode; children: ReactNode
}) {
  const t = tones[tone]
  return (
    <section className={`relative overflow-hidden py-24 ${picture ? "flex min-h-[600px] items-center" : ""}`}>
      <div className={`relative mx-auto w-full max-w-7xl px-4 lg:px-8 ${picture ? "grid items-center gap-12 lg:grid-cols-2" : ""}`}>
        <Reveal now y={20} className="max-w-3xl">
          <div className={`mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2 ${t.chip}`}>
            <Icon className={`h-5 w-5 ${t.icon}`} />
            <span className={`text-sm font-medium ${t.text}`}>{label}</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{children}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button asChild size="lg" className={t.button}><Link href="/contact">{action}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/services">{other}</Link></Button>
          </div>
        </Reveal>
        {picture}
      </div>
    </section>
  )
}

/** Four numbers on a blue band. */
export function StatsBand({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <section className="bg-[#043b73] py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 md:grid-cols-4 lg:px-8">
        {stats.map((stat, i) => (
          <Reveal key={stat.label} y={20} delay={i * 0.1} className="text-center text-white">
            <p className="text-4xl font-bold">{stat.value}</p>
            <p className="mt-2 text-sm opacity-90">{stat.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/** Columns with a round icon, directly on the page background. */
export function IconColumns({ items, tone = "blue" }: { items: { title: string; description: string; icon: LucideIcon }[]; tone?: Tone }) {
  return (
    <div className="soft-glow grid gap-8 md:grid-cols-2 lg:grid-cols-4">
      {items.map((item, i) => (
        <Reveal key={item.title} y={20} delay={i * 0.1} className="text-center">
          <div className={`mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full ${tones[tone].chip}`}>
            <item.icon className={`h-8 w-8 ${tones[tone].icon}`} />
          </div>
          <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
          <p className="text-sm text-muted-foreground">{item.description}</p>
        </Reveal>
      ))}
    </div>
  )
}

/** White card with a soft spot in its corner that grows on hover. `index` is its place in the row. */
export function SpotCard({ index, tone = "blue", className, children }: { index: number; tone?: Tone; className: string; children: ReactNode }) {
  return (
    <Reveal y={20} delay={index * 0.1} className={`group relative overflow-hidden rounded-2xl border bg-card transition-[translate,scale,box-shadow,border-color] duration-300 hover:shadow-xl ${className}`}>
      <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full transition-transform group-hover:scale-150 ${tone === "blue" ? "bg-[#f2f5f8]" : "bg-[#fff8f2]"}`} />
      {children}
    </Reveal>
  )
}

/** Closing invitation of a service page: a coloured band, or a coloured card when `card` is set. */
export function ServiceCta({ icon: Icon, title, action, tone = "blue", card = false, children }: {
  icon: LucideIcon; title: string; action: string; tone?: Tone; card?: boolean; children: ReactNode
}) {
  const t = tones[tone], wash = `bg-gradient-to-br ${t.wash}`
  return (
    <section className={`py-24 ${card ? "" : wash}`}>
      <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
        <Reveal y={20} className={card ? `rounded-3xl p-8 sm:p-12 ${wash}` : ""}>
          <Icon className="mx-auto mb-6 h-16 w-16 text-white/80" />
          <h2 className="text-3xl font-bold text-white sm:text-4xl">{title}</h2>
          <p className={`mx-auto mt-4 max-w-2xl text-lg ${t.onWash}`}>{children}</p>
          <Button asChild size="lg" className={`mt-8 bg-white hover:bg-white/90 ${t.text}`}><Link href="/contact">{action}</Link></Button>
        </Reveal>
      </div>
    </section>
  )
}
