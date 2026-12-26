import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import { SectionTitle, ServiceCta, ServiceHero, SpotCard, StatsBand } from "@/components/page-parts"
import { Briefcase, Target, TrendingUp, Users, Database, Smartphone, Cloud, BarChart3, CheckCircle, Award } from "lucide-react"
import Image from "next/image"

export const metadata: Metadata = {
  title: "Professional Consulting",
  description:
    "Professional consulting and staffing services built on industry experience, process expertise and shared outcomes.",
}

const valuePropositions = [
  {
    title: "Industry Experience",
    description: "Applying our industry experience to key business functions",
    icon: Award,
  },
  {
    title: "Business Impact Recognition",
    description: "Recognizing the areas of business impact and value",
    icon: Target,
  },
  {
    title: "Process & Technical Expertise",
    description: "Applying process and technical expertise",
    icon: TrendingUp,
  },
  {
    title: "Shared Ownership",
    description: "Sharing ownership of the final business outcomes of the client",
    icon: Users,
  },
]

const staffingHighlights = [
  "Dedicated recruiters with technical and domain knowledge handle sourcing for each account",
  "Strong Technical screeners for screening resume",
  "Large In-house database & Bench Resources",
  "Specialized Team for sourcing on emerging technologies like Mobile, Digital and Social Media, Cloud, Big Data and Analytics and Internet of things",
  "Faster turnaround, fewer reneges, lower cost, better quality, lower attrition and better resource management are key success factors at UniqueHire",
  "Key Account Management team work with deployed resources at client for better delivery and experience as a program",
]

const technologies = [
  { name: "Mobile", icon: Smartphone },
  { name: "Cloud", icon: Cloud },
  { name: "Big Data", icon: Database },
  { name: "Analytics", icon: BarChart3 },
]

const clientBenefits = [
  {
    title: "Expert Evaluation",
    description: "We evaluate each candidate by our internal Technical team with 15+ years of experience in different skills & domains",
  },
  {
    title: "High Selection Ratio",
    description: "We maintain 1:3 ratio for profile to selection & above 75% as offer to joining ratio",
  },
  {
    title: "Quality & TAT Priority",
    description: "Quality & TAT are our priority in every engagement",
  },
  {
    title: "Statutory Compliance",
    description: "Statutory obligations are done by UniqueHire & are no longer a client's responsibility",
  },
]

const stats = [
  { value: "10+", label: "Years Experience" },
  { value: "1:3", label: "Profile to Selection" },
  { value: "75%+", label: "Offer to Joining" },
  { value: "100%", label: "Compliance" },
]

export default function ConsultingPage() {
  return (
    <main className="min-h-screen pt-20">
      {/* Hero Section */}
      <ServiceHero
        icon={Briefcase}
        label="Professional Consulting"
        title={<>Professional <span className="text-[#043b73]">Consulting</span> Services</>}
        action="Start Consulting"
        other="View All Services"
        picture={
          <Reveal now scale={0.95} delay={0.2} className="relative w-full h-64 sm:h-80 md:h-96 lg:h-[450px]">
            <Image 
              src="/images/png11.png" 
              alt="Consulting Services Graphic"
              fill
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-contain drop-shadow-2xl"
              priority
            />
          </Reveal>
        }
      >
        UniqueHire delivers value to clients through our deep industry experience, process expertise, and commitment to shared business outcomes. We partner with you to drive meaningful results.
      </ServiceHero>

      {/* Value Propositions */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>How We Deliver <span className="text-[#043b73]">Value</span></>} text="UniqueHire delivers value to clients by:" />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {valuePropositions.map((prop, index) => (
              <SpotCard key={prop.title} index={index} className="p-6 text-center hover:border-[#043b73]/30">
                <div className="relative">
                  <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6ebf1]">
                    <prop.icon className="h-7 w-7 text-[#043b73]" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{prop.title}</h3>
                  <p className="text-sm text-muted-foreground">{prop.description}</p>
                </div>
              </SpotCard>
            ))}
          </div>
        </div>
      </section>

      {/* Staffing Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <Reveal x={-20} className="soft-glow">
              <h2 className="text-3xl font-bold sm:text-4xl mb-6">
                Staffing <span className="text-brand-orange-strong">Excellence</span>
              </h2>
              <div className="space-y-4">
                {staffingHighlights.map((highlight, index) => (
                  <Reveal key={index} x={-10} delay={index * 0.1} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-[#FF6B00] flex-shrink-0 mt-0.5" />
                    <p className="text-muted-foreground">{highlight}</p>
                  </Reveal>
                ))}
              </div>
            </Reveal>

            <Reveal x={20} className="grid grid-cols-2 gap-4">
              {technologies.map((tech, index) => (
                <Reveal key={tech.name} scale={0.9} delay={index * 0.1} className="rounded-2xl border bg-card p-6 text-center transition-[translate,scale,box-shadow,border-color] duration-300 hover:shadow-lg hover:scale-105">
                  <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#e6ebf1]">
                    <tech.icon className="h-6 w-6 text-[#043b73]" />
                  </div>
                  <p className="font-semibold">{tech.name}</p>
                </Reveal>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Client Benefits */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Benefits to <span className="text-[#043b73]">Clients</span></>} />

          <div className="grid gap-6 md:grid-cols-2">
            {clientBenefits.map((benefit, index) => (
              <Reveal key={benefit.title} y={20} delay={index * 0.1} className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition-[translate,scale,box-shadow,border-color] duration-300 hover:shadow-xl">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e6ebf1]">
                      <CheckCircle className="h-6 w-6 text-[#043b73]" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">{benefit.title}</h3>
                    <p className="text-muted-foreground">{benefit.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <StatsBand stats={stats} />

      {/* CTA Section */}
      <ServiceCta icon={Briefcase} title="Ready to Partner With Us?" action="Contact Us Today" card>
        Let UniqueHire be your trusted consulting partner for all your staffing and business transformation needs.
      </ServiceCta>
    </main>
  )
}
