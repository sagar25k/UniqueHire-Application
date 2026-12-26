import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import { IconColumns, SectionTitle, ServiceCta, ServiceHero, SpotCard } from "@/components/page-parts"
import { Server, Database, Users, Bot, Network, Cloud, Shield, Cog, CheckCircle, TrendingUp, Clock, Headphones } from "lucide-react"

export const metadata: Metadata = {
  title: "Infrastructure Services",
  description:
    "Data center, cloud, network, security and end-user support services for global enterprises.",
}

const services = [
  { name: "Data-center Services", icon: Database, description: "Comprehensive data center management and optimization" },
  { name: "End-user Support", icon: Users, description: "24/7 technical support for your workforce" },
  { name: "AI-led Automation", icon: Bot, description: "Intelligent automation for operational efficiency" },
  { name: "Network and Communication", icon: Network, description: "Robust network infrastructure solutions" },
  { name: "Cloud Services", icon: Cloud, description: "Scalable cloud computing and migration" },
  { name: "Security", icon: Shield, description: "Enterprise-grade security solutions" },
  { name: "Digital Operations", icon: Cog, description: "Streamlined digital transformation services" },
]

const benefits = [
  {
    title: "Improved Efficiency",
    description: "Optimize your infrastructure for maximum performance",
    icon: TrendingUp,
  },
  {
    title: "Maximum Uptime",
    description: "Ensure business continuity with reliable systems",
    icon: Clock,
  },
  {
    title: "Minimized Costs",
    description: "Reduce operational expenses through optimization",
    icon: TrendingUp,
  },
  {
    title: "24/7 Support",
    description: "Round-the-clock technical assistance and monitoring",
    icon: Headphones,
  },
]

const commitments = [
  "Full responsibility for your remote network support",
  "Day-to-day operations management",
  "Proactive maintenance and monitoring",
  "Dedicated technology partnership",
  "Investment optimization",
  "Increased effectiveness and productivity",
]

export default function InfrastructurePage() {
  return (
    <main className="min-h-screen pt-20">
      {/* Hero Section */}
      <ServiceHero
        icon={Server}
        label="Infrastructure Services"
        title={<><span className="text-[#043b73]">Infrastructure</span> Services</>}
        action="Get Infrastructure Support"
        other="All Services"
      >
        UniqueHire&apos;s Infrastructure services are designed to resolve and meet the requirements of global enterprises. With a comprehensive bouquet of infrastructure management services, we manage your infrastructure seamlessly and with unmatched efficiency.
      </ServiceHero>

      {/* Services Grid */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Comprehensive <span className="text-brand-orange-strong">Service Offerings</span></>} text="Our comprehensive bouquet of infrastructure management services" />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <SpotCard key={service.name} index={index} className="p-6 hover:border-[#043b73]/30 hover:-translate-y-1">
                <div className="relative">
                  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#043b73] to-[#043b73]/70 text-white shadow-lg">
                    <service.icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{service.name}</h3>
                  <p className="text-sm text-muted-foreground">{service.description}</p>
                </div>
              </SpotCard>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>How We <span className="text-[#043b73]">Help You</span></>} text="Our offerings will help you to improve efficiency and uptime, while minimizing costs" />

          <IconColumns items={benefits} tone="orange" />
        </div>
      </section>

      {/* Commitments Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <Reveal x={-20} className="soft-glow">
              <h2 className="text-3xl font-bold sm:text-4xl mb-6">
                Your Dedicated <span className="text-[#043b73]">Technology Partner</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                We work with you closely to optimize your investment, as well as increase the effectiveness 
                and productivity. As your dedicated technology partner, we assure full responsibility for 
                your infrastructure needs.
              </p>
              <div className="space-y-4">
                {commitments.map((commitment, index) => (
                  <Reveal key={commitment} x={-10} delay={index * 0.1} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-[#043b73] flex-shrink-0" />
                    <span>{commitment}</span>
                  </Reveal>
                ))}
              </div>
            </Reveal>

            <Reveal x={20} className="relative">
              <div className="rounded-3xl bg-gradient-to-br from-[#043b73] to-[#366296] p-8 text-white">
                <Server className="h-16 w-16 mb-6 opacity-80" />
                <h3 className="text-2xl font-bold mb-4">Seamless Infrastructure Management</h3>
                <p className="text-white/90 leading-relaxed">
                  We manage your infrastructure seamlessly and with unmatched efficiency, allowing you 
                  to focus on your core business operations.
                </p>
                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="text-center p-4 rounded-xl bg-white/10">
                    <p className="text-3xl font-bold">24/7</p>
                    <p className="text-sm opacity-80">Support</p>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-white/10">
                    <p className="text-3xl font-bold">99.9%</p>
                    <p className="text-sm opacity-80">Uptime</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <ServiceCta icon={Server} title="Transform Your Infrastructure" action="Contact Us Today" tone="orange">
        Partner with UniqueHire for comprehensive infrastructure services that ensure efficiency, uptime, and cost optimization.
      </ServiceCta>
    </main>
  )
}
