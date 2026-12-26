import type { Metadata } from "next"
import { Portals } from "@/components/team/portals"

export const metadata: Metadata = {
  title: "Leadership Team",
  description:
    "Meet the founders and leaders behind UniqueHire.",
}

const stats = [
  { value: "100+", label: "Years Combined Experience" },
  { value: "500+", label: "Team Members" },
  { value: "4", label: "Industry Leaders" },
  { value: "5", label: "Countries" },
]

export default function TeamPage() {
  return (
    <main className="min-h-screen">
      <Portals />
      <section className="px-5 py-24 lg:px-[5vw] lg:py-36">
        <dl className="soft-glow grid grid-cols-2 gap-x-6 gap-y-12 text-[#06264a] lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end text-center">
              <dt className="mt-3 text-base font-semibold lg:text-xl">{s.label}</dt>
              <dd className="text-[clamp(3.6rem,8.5vw,10rem)] font-extrabold leading-[0.85] tracking-[-0.07em]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  )
}
