import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import { SectionTitle, ServiceCta, ServiceHero, SpotCard } from "@/components/page-parts"
import { TestTube, CheckCircle2, Cog, RefreshCcw, Database, Zap, Shield, Clock, Award, Target } from "lucide-react"

export const metadata: Metadata = {
  title: "Testing Services",
  description:
    "Quality engineering services: SIT, UAT, performance, data migration, reconciliation testing and test automation.",
}

const services = [
  { name: "SIT (System Integration Testing)", icon: Cog },
  { name: "UAT (User Acceptance Testing)", icon: CheckCircle2 },
  { name: "Performance Testing", icon: Zap },
  { name: "Data Migration Testing", icon: Database },
  { name: "Reconciliation Testing", icon: RefreshCcw },
  { name: "Test Automation", icon: Shield },
]

const expertise = [
  {
    title: "Quality Engineering",
    description: "Comprehensive QA practices ensuring software quality",
    icon: Award,
  },
  {
    title: "Automation",
    description: "Advanced test automation for faster delivery",
    icon: Cog,
  },
  {
    title: "Continuous Testing",
    description: "Integrated testing in CI/CD pipelines",
    icon: RefreshCcw,
  },
  {
    title: "DevOps Integration",
    description: "Seamless integration with DevOps practices",
    icon: Zap,
  },
  {
    title: "Agile Testing",
    description: "Testing aligned with Agile methodologies",
    icon: Target,
  },
]

const domains = [
  "BFSI",
  "Core Banking",
  "Payments",
]

export default function TestingPage() {
  return (
    <main className="min-h-screen pt-20">
      {/* Hero Section */}
      <ServiceHero
        icon={TestTube}
        label="Testing Services"
        title={<><span className="text-brand-orange-strong">Testing</span> Services</>}
        action="Get Testing Support"
        other="View All Services"
        tone="orange"
      >
        The financial services industry is undergoing a disruption cycle. A surge in technology, sector dynamism, regulatory initiatives, and behavioural shifts across customer demographics are creating a new landscape, and technology infrastructure and applications need to transform with it.
      </ServiceHero>

      {/* Experience Banner */}
      <section className="py-16 bg-[#043b73]">
        <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
          <Reveal y={20}>
            <div className="flex items-center justify-center gap-4 text-white">
              <Clock className="h-12 w-12" />
              <div className="text-left">
                <p className="text-4xl font-bold">9+ Years</p>
                <p className="text-white/90">of Quality Engineering Experience</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <Reveal x={-20} className="soft-glow">
              <h2 className="text-3xl font-bold sm:text-4xl mb-6">
                Quality Engineering <span className="text-[#043b73]">Expertise</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                The complexity of implementing and integrating the new technologies has increased by 
                huge multiples. With 9+ years of experience, our quality engineering professionals bring 
                diverse skills across QA, automation, continuous testing, DevOps, and Agile to clients globally.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We push the boundaries of what&apos;s possible with cutting-edge technologies, modern engineering 
                practices, and proprietary assets.
              </p>
            </Reveal>

            <Reveal x={20} className="grid grid-cols-2 gap-4">
              {expertise.slice(0, 4).map((item, index) => (
                <Reveal key={item.title} scale={0.9} delay={index * 0.1} className="rounded-2xl border bg-card p-5 text-center transition-[translate,scale,box-shadow,border-color] duration-300 hover:shadow-lg hover:border-[#043b73]/30 hover:-translate-y-1">
                  <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#e6ebf1]">
                    <item.icon className="h-6 w-6 text-[#043b73]" />
                  </div>
                  <p className="font-semibold text-sm">{item.title}</p>
                </Reveal>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Services <span className="text-brand-orange-strong">Rendered</span></>} />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <SpotCard key={service.name} index={index} tone="orange" className="p-6 hover:border-[#FF6B00]/30 hover:scale-[1.02]">
                <div className="relative flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF6B00]/70 text-white shadow-lg">
                      <service.icon className="h-7 w-7" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold">{service.name}</h3>
                </div>
              </SpotCard>
            ))}
          </div>
        </div>
      </section>

      {/* Domain Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Domain <span className="text-[#043b73]">Expertise</span></>} />

          <div className="flex flex-wrap justify-center gap-4">
            {domains.map((domain, index) => (
              <Reveal key={domain} scale={0.9} delay={index * 0.1} className="rounded-full border-2 border-[#043b73]/20 bg-[#f2f5f8] px-8 py-4 text-lg font-semibold text-[#043b73] transition-colors duration-300 hover:bg-[#043b73] hover:text-white hover:border-[#043b73]">
                {domain}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <ServiceCta icon={TestTube} title="Ensure Quality at Every Stage" action="Start Testing Project" tone="orange">
        Partner with UniqueHire for comprehensive testing services that push the boundaries of what&apos;s possible with cutting-edge technologies.
      </ServiceCta>
    </main>
  )
}
