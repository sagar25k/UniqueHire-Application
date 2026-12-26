import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import { SectionTitle, ServiceCta, ServiceHero, SpotCard, StatsBand } from "@/components/page-parts"
import { Building2, Landmark, Wallet, Users, Laptop, Target, FileText, Briefcase, CheckCircle, Globe, Award } from "lucide-react"

export const metadata: Metadata = {
  title: "Banking & Financial Services",
  description:
    "Technology staffing, consulting and application services for banks, credit unions and fintech companies.",
}

const bankingSectors = [
  { name: "Retail and Commercial Banks", icon: Landmark },
  { name: "Digital Banks and Neo Banks", icon: Laptop },
  { name: "Credit Unions", icon: Users },
  { name: "Fintech", icon: Wallet },
]

const consultingServices = [
  {
    title: "Talent Management Lifecycle",
    description: "End-to-end talent management from acquisition to retention",
    icon: Users,
  },
  {
    title: "Digital First Approach",
    description: "Embracing digital transformation in all aspects of banking technology",
    icon: Laptop,
  },
  {
    title: "Strategic Consulting",
    description: "Expert guidance for strategic business decisions",
    icon: Target,
  },
  {
    title: "Transition Tool kits / Framework",
    description: "Comprehensive frameworks for seamless transitions",
    icon: FileText,
  },
  {
    title: "Efficient Workspace",
    description: "Optimized workplace solutions for maximum productivity",
    icon: Briefcase,
  },
]

const services = [
  "Technology staffing (onsite / offshore)",
  "Advisory and consulting",
  "Application development and modernization",
  "Implementation & integration services",
  "Quality assurance",
  "Digital enablement",
  "Data Analytics",
]

const stats = [
  { value: "10+", label: "Years Experience" },
  { value: "500+", label: "Employees & Associates" },
  { value: "4+", label: "Global Geographies" },
  { value: "Fortune 500", label: "Client Portfolio" },
]

export default function BankingPage() {
  return (
    <main className="min-h-screen pt-20">
      {/* Hero Section */}
      <ServiceHero
        icon={Building2}
        label="Banking & Financial Services"
        title={<>Banking & <span className="text-[#043b73]">Financial</span> Services</>}
        action="Partner With Us"
        other="All Services"
      >
        Our specialized banking and financial IT services turn disruption into growth and unlock new opportunities with reimagined customer experiences, business models, and tech landscapes.
      </ServiceHero>

      {/* Stats Section */}
      <StatsBand stats={stats} />

      {/* About Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <Reveal x={-20} className="soft-glow">
              <h2 className="text-3xl font-bold sm:text-4xl mb-6">
                Trusted Partner in <span className="text-brand-orange-strong">BFSI Space</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                UniqueHire is a trusted partner to leading names for its agile services, from 
                technology staffing (onsite / offshore) to executing advisory and consulting, application 
                development and modernization, and implementation & integration services.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-6">
                With over 10 years of experience, UniqueHire is a globally trusted and highly esteemed 
                tech-enabled services partner in the BFSI space with leading Fortune 500 names in its 
                trusted client portfolio.
              </p>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-[#f2f5f8] border border-[#043b73]/20">
                <Globe className="h-10 w-10 text-[#043b73]" />
                <div>
                  <p className="font-semibold">Global Operations</p>
                  <p className="text-sm text-muted-foreground">Spanning 4+ Geographies with 500+ Associates</p>
                </div>
              </div>
            </Reveal>

            <Reveal x={20} className="space-y-4">
              <h3 className="text-xl font-semibold mb-4">Services We Offer:</h3>
              {services.map((service, index) => (
                <Reveal key={service} x={10} delay={index * 0.1} className="flex items-center gap-3 p-3 rounded-lg bg-card border hover:border-[#043b73]/30 transition-colors">
                  <CheckCircle className="h-5 w-5 text-[#043b73]" />
                  <span>{service}</span>
                </Reveal>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Banking Sectors */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>The Banking Sectors <span className="text-[#043b73]">We Serve</span></>} />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {bankingSectors.map((sector, index) => (
              <SpotCard key={sector.name} index={index} className="p-8 text-center hover:-translate-y-2">
                <div className="relative">
                  <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#043b73] to-[#043b73]/70 text-white shadow-lg">
                    <sector.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-semibold">{sector.name}</h3>
                </div>
              </SpotCard>
            ))}
          </div>
        </div>
      </section>

      {/* Consulting Services */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>UniqueHire <span className="text-brand-orange-strong">Consulting Services</span></>} />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {consultingServices.map((service, index) => (
              <Reveal key={service.title} y={20} delay={index * 0.1} className="group relative overflow-hidden rounded-2xl border bg-card p-6 transition-[translate,scale,box-shadow,border-color] duration-300 hover:shadow-lg hover:border-[#FF6B00]/30">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0e6]">
                  <service.icon className="h-6 w-6 text-[#FF6B00]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{service.title}</h3>
                <p className="text-sm text-muted-foreground">{service.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <ServiceCta icon={Award} title="Transform Your Banking Operations" action="Get Started Today">
        Partner with UniqueHire to turn disruption into growth and unlock new opportunities in the banking and financial services sector.
      </ServiceCta>
    </main>
  )
}
