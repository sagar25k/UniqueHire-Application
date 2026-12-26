import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import { IconColumns, SectionTitle, ServiceCta, ServiceHero, StatsBand } from "@/components/page-parts"
import { Globe, Brain, Clock, Users, Award, Shield, Rocket, Target, CheckCircle, Building2, Zap } from "lucide-react"
import { RadialOrbitalTimeline } from "@/components/ui/radial-orbital-timeline"

export const metadata: Metadata = {
  title: "GCC Hiring Solutions",
  description:
    "Recruitment and staffing solutions for Global Capability Centers in India, from niche talent to compliance and scale.",
}

const challenges = [
  {
    title: "Niche Skill Availability",
    description: "The need for high-end skills like AI/ML, cybersecurity, cloud computing, and RPA is growing, but finding the right talent pool remains difficult.",
    icon: Brain,
  },
  {
    title: "Time to Hire",
    description: "Delayed hiring impacts project timelines and operational efficiency, making fast, reliable recruitment essential.",
    icon: Clock,
  },
  {
    title: "Attrition and Retention Issues",
    description: "High attrition rates in GCCs create a constant need for resource replenishment, causing disruptions.",
    icon: Users,
  },
  {
    title: "Employer Branding",
    description: "GCCs often compete with local companies and start-ups for top talent, necessitating strong recruitment strategies.",
    icon: Award,
  },
  {
    title: "Compliance and Scalability",
    description: "Meeting local employment laws and scaling teams quickly for new projects can be challenging without the right hiring partner.",
    icon: Shield,
  },
]

const offerings = [
  {
    title: "Niche Talent Acquisition",
    points: [
      "Access to a vast network of pre-vetted candidates across emerging technologies",
      "Expertise in hiring for roles in AI, Data Science, DevOps, Cybersecurity, and Cloud Platforms",
    ],
    icon: Target,
  },
  {
    title: "Faster Time-to-Hire",
    points: [
      "AI-driven recruitment processes that streamline candidate sourcing, screening, and onboarding",
      "Flexible staffing models: Permanent, contract, and project-based hiring",
    ],
    icon: Rocket,
  },
  {
    title: "Resource Fulfillment & Pipeline Management",
    points: [
      "Build and manage talent pipelines for sustained business continuity",
      "Proactive support for resource planning and demand forecasting",
    ],
    icon: Users,
  },
  {
    title: "Strategic Employer Branding",
    points: [
      "Enhance GCCs' brand positioning to attract the right talent with customized recruitment marketing campaigns",
      "Offer candidate experience management solutions to reduce offer-dropouts",
    ],
    icon: Award,
  },
  {
    title: "Compliance and Scalability",
    points: [
      "Adherence to local labor laws and statutory requirements",
      "On-demand talent augmentation to quickly ramp up operations for new projects",
    ],
    icon: Shield,
  },
]

const whyUs = [
  { title: "Proven Expertise", description: "Trusted by several leading GCCs for recruitment excellence in India", icon: Award },
  { title: "Domain-Focused Recruiters", description: "Specialists with in-depth industry knowledge to match the right talent", icon: Users },
  { title: "Technology-Driven Hiring", description: "Leveraging the latest AI and recruitment tools for speed and efficiency", icon: Zap },
  { title: "Transparent Engagement", description: "Clear KPIs, regular reports, and seamless collaboration throughout the lifecycle", icon: Target },
]

const stats = [
  { value: "90%", label: "Offer-to-Joining Ratio" },
  { value: "30-40%", label: "Reduction in Time-to-Hire" },
  { value: "500+", label: "Annual Placements for GCCs" },
  { value: "1,500+", label: "GCCs in India" },
]

export default function GCCsPage() {
  return (
    <main className="min-h-screen pt-20">
      {/* Hero Section */}
      <ServiceHero
        icon={Globe}
        label="Global Capability Centers"
        title={<>Empowering <span className="text-[#043b73]">GCCs in India</span> with UniqueHire&apos;s Expertise</>}
        action="Partner With Us"
        other="Explore Services"
      >
        Global Capability Centers (GCCs) in India are integral to global enterprises, driving innovation, cost optimization, and operational efficiency. India is home to over 1,500 GCCs, contributing approximately $35 billion annually to the economy.
      </ServiceHero>

      {/* Stats Section */}
      <StatsBand stats={stats} />

      {/* Challenges Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Challenges in <span className="text-brand-orange-strong">Recruitment</span> for GCCs</>} text="Despite their growth, GCCs face several hiring challenges that can hinder their operational goals" />

          <div className="mt-8">
            <RadialOrbitalTimeline items={challenges.map((c) => ({ title: c.title, content: c.description, icon: <c.icon size={16} /> }))} />
          </div>
        </div>
      </section>

      {/* Offerings Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>UniqueHire&apos;s <span className="text-[#043b73]">Tailored Solutions</span></>} text="At UniqueHire, we specialize in helping GCCs solve complex recruitment challenges through agile, end-to-end staffing solutions" />

          <div className="space-y-6">
            {offerings.map((offering, index) => (
              <Reveal key={offering.title} x={index % 2 === 0 ? -20 : 20} delay={index * 0.1} className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition-[translate,scale,box-shadow,border-color] duration-300 hover:shadow-xl">
                <div className="flex flex-col md:flex-row md:items-start gap-6">
                  <div className="flex-shrink-0">
                    <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#043b73] to-[#043b73]/70 text-white shadow-lg">
                      <offering.icon className="h-7 w-7" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-4">{offering.title}</h3>
                    <ul className="space-y-3">
                      {offering.points.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-[#043b73] flex-shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why UniqueHire Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Why <span className="text-[#043b73]">UniqueHire</span>?</>} />

          <IconColumns items={whyUs} />
        </div>
      </section>

      {/* CTA Section */}
      <ServiceCta icon={Building2} title="Let Us Power Your Talent Strategy" action="Get Started Today">
        Partnering with UniqueHire ensures that your GCC stays ahead of talent challenges with scalable, efficient, and compliant recruitment solutions.
      </ServiceCta>
    </main>
  )
}
