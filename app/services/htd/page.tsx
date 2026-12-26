import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import { SectionTitle, ServiceCta, ServiceHero } from "@/components/page-parts"
import { GraduationCap, UserCheck, BookOpen, Rocket, Target, DollarSign, Zap, Code, MessageSquare, CheckCircle, ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Hire Train Deploy",
  description:
    "UniqueHire's Hire, Train, Deploy model prepares job-ready talent around your technology, processes and culture.",
}

const steps = [
  {
    step: "01",
    title: "Hire",
    description: "We carefully select candidates who show strong potential in both technical and soft skills. Our selection process includes rigorous screening, interviews, and assessment stages to ensure only the most capable individuals move forward.",
    icon: UserCheck,
    color: "#043b73",
  },
  {
    step: "02",
    title: "Train",
    description: "Once selected, candidates enter our intensive training program, tailored specifically to meet your organization's unique demands. With industry-leading instructors, state-of-the-art technology, and real-world simulations, we ensure candidates are equipped with all the technical, functional, and behavioral skills required.",
    icon: BookOpen,
    color: "#FF6B00",
  },
  {
    step: "03",
    title: "Deploy",
    description: "After successful training, candidates are deployed directly to your teams, where they begin contributing to your projects immediately. We facilitate seamless onboarding and monitor performance to ensure alignment with your expectations.",
    icon: Rocket,
    color: "#043b73",
  },
]

const benefits = [
  {
    title: "Tailored to Your Needs",
    description: "Every organization has unique requirements. Our HTD model is built around your specific needs and technologies, ensuring our candidates are a perfect fit.",
    icon: Target,
  },
  {
    title: "Cost-Effective",
    description: "Skip the lengthy hiring process and reduce onboarding times and costs with ready-to-perform candidates who are already trained to meet your standards.",
    icon: DollarSign,
  },
  {
    title: "Talent That Performs from Day One",
    description: "Our candidates are prepared to make an impact from day one, as they're already familiar with your tools, processes, and company culture.",
    icon: Zap,
  },
]

const technicalSkills = [
  "Java Full Stack",
  "Mobile Application Development",
  "Angular & React Native",
  "IBM Mainframes",
  "Storage & Infrastructure",
  "No Code Low Code Platform",
  "Wavemaker",
  "Hybris",
]

const softSkills = [
  "Communication",
  "Team Collaboration",
  "Problem Solving",
  "Leadership",
  "Time Management",
  "Adaptability",
]

export default function HTDPage() {
  return (
    <main className="min-h-screen pt-20">
      {/* Hero Section */}
      <ServiceHero
        icon={GraduationCap}
        label="Hire Train Deploy"
        title={<>Empowering Businesses with <span className="text-brand-orange-strong">Ready-to-Perform</span> Talent</>}
        action="Start HTD Program"
        other="All Services"
        tone="orange"
      >
        In today&apos;s fast-paced market, finding skilled, job-ready candidates is a challenge. Our Hire, Train, and Deploy (HTD) model is designed to solve this issue by preparing professionals who not only match your skill requirements but are also trained specifically to fit your organization&apos;s culture, processes, and needs.
      </ServiceHero>

      {/* Mission Statement */}
      <section className="py-16 bg-[#043b73]">
        <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
          <Reveal as="p" y={20} className="text-xl text-white leading-relaxed">
            &quot;To bridge the skill gap by identifying talent, training them in industry-relevant skills, and deploying 
            them seamlessly into your workforce. We&apos;re here to enhance your workforce readiness and provide 
            high-quality, agile solutions that fuel business growth.&quot;
          </Reveal>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>How It <span className="text-[#043b73]">Works</span></>} text="Our streamlined three-step process ensures quality talent delivery" />

          <div className="relative">
            {/* Connection Line */}
            <div className="absolute top-24 left-1/2 hidden h-1 w-2/3 -translate-x-1/2 bg-gradient-to-r from-[#043b73] via-[#FF6B00] to-[#043b73] lg:block" />
            
            <div className="grid gap-8 lg:grid-cols-3">
              {steps.map((step, index) => (
                <Reveal key={step.title} y={30} delay={index * 0.2} className="relative h-full">
                  <div className="relative z-10 h-full rounded-3xl border bg-card p-8 shadow-lg transition-shadow hover:shadow-xl">
                    <div 
                      className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg"
                      style={{ backgroundColor: step.color }}
                    >
                      <step.icon className="h-10 w-10" />
                    </div>
                    <div className="text-center">
                      <span aria-hidden className="text-5xl font-bold text-muted-foreground/20">{step.step}</span>
                      <h3 className="mt-2 text-2xl font-bold">{step.title}</h3>
                      <p className="mt-4 text-muted-foreground leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 translate-x-1/2 lg:block">
                      <ArrowRight className="h-8 w-8 text-muted-foreground/30" />
                    </div>
                  )}
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Why Choose Our <span className="text-brand-orange-strong">HTD Model</span>?</>} />

          <div className="grid gap-8 md:grid-cols-3">
            {benefits.map((benefit, index) => (
              <Reveal key={benefit.title} y={20} delay={index * 0.1} className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition-[translate,scale,box-shadow,border-color] duration-300 hover:shadow-xl hover:border-[#FF6B00]/30">
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#fff8f2] transition-transform group-hover:scale-150" />
                <div className="relative">
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0e6]">
                    <benefit.icon className="h-7 w-7 text-[#FF6B00]" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{benefit.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{benefit.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Training Modules Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Training <span className="text-[#043b73]">Modules</span></>} text="We have successfully delivered the following trainings with our customers. Our training programs cover a wide range of skills, including but not limited to:" />

          <div className="grid gap-8 lg:grid-cols-2">
            {/* Technical Skills */}
            <Reveal x={-20} className="rounded-2xl border bg-card p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e6ebf1]">
                  <Code className="h-6 w-6 text-[#043b73]" />
                </div>
                <h3 className="text-xl font-semibold">Technical Skills</h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {technicalSkills.map((skill) => (
                  <div key={skill} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-[#043b73]" />
                    <span className="text-sm">{skill}</span>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Soft Skills */}
            <Reveal x={20} className="rounded-2xl border bg-card p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0e6]">
                  <MessageSquare className="h-6 w-6 text-[#FF6B00]" />
                </div>
                <h3 className="text-xl font-semibold">Soft Skills</h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {softSkills.map((skill) => (
                  <div key={skill} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-[#FF6B00]" />
                    <span className="text-sm">{skill}</span>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                Each module is carefully designed to give candidates a comprehensive understanding of 
                the skills they&apos;ll need to succeed in their roles.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <ServiceCta icon={GraduationCap} title="Ready to Transform Your Workforce?" action="Get Started Today" tone="orange">
        Partner with UniqueHire&apos;s HTD program and get access to talent that&apos;s ready to perform from day one.
      </ServiceCta>
    </main>
  )
}
