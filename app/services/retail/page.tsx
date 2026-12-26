import type { Metadata } from "next"
import { Reveal } from "@/components/reveal"
import { SectionTitle, ServiceCta, ServiceHero, SpotCard } from "@/components/page-parts"
import { ShoppingCart, Store, Smartphone, Globe, CreditCard, Truck, BarChart3, Megaphone, CheckCircle, Layers, Zap } from "lucide-react"

export const metadata: Metadata = {
  title: "Retail & e-Commerce",
  description:
    "Omni-channel retail and e-commerce solutions across physical stores, kiosk, online and mobile.",
}

const channels = [
  { name: "Physical Stores", icon: Store },
  { name: "Kiosk", icon: Layers },
  { name: "Online", icon: Globe },
  { name: "Mobile Apps", icon: Smartphone },
]

const innovations = [
  {
    title: "Digital Payments",
    description: "Seamless payment solutions across all platforms",
    icon: CreditCard,
  },
  {
    title: "Hyper-local Logistics",
    description: "Fast and efficient local delivery networks",
    icon: Truck,
  },
  {
    title: "Analytics Driven Engagement",
    description: "Data-powered customer insights and personalization",
    icon: BarChart3,
  },
  {
    title: "Digital Advertisements",
    description: "Targeted marketing campaigns for maximum reach",
    icon: Megaphone,
  },
]

const benefits = [
  "Seamless shopping experience across multiple formats",
  "Global marketplace presence for retailers of all sizes",
  "Technology enabled innovations integration",
  "Unified customer experience regardless of touch point",
  "E-commerce solutions tailored to your business",
]

export default function RetailPage() {
  return (
    <main className="min-h-screen pt-20">
      {/* Hero Section */}
      <ServiceHero
        icon={ShoppingCart}
        label="Retail & e-Commerce"
        title={<>Retail and <span className="text-[#043b73]">e-Commerce</span></>}
        action="Start Your Project"
        other="All Services"
      >
        Omni channel is the new buzzword as retailers seek to offer a seamless shopping experience across multiple formats and stores - physical, kiosk, online and mobile apps.
      </ServiceHero>

      {/* Omni Channel Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Omni Channel <span className="text-brand-orange-strong">Experience</span></>} text="Seamless shopping experience across multiple formats and stores" />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {channels.map((channel, index) => (
              <SpotCard key={channel.name} index={index} tone="orange" className="p-8 text-center hover:-translate-y-2">
                <div className="relative">
                  <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF6B00]/70 text-white shadow-lg">
                    <channel.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-semibold">{channel.name}</h3>
                </div>
              </SpotCard>
            ))}
          </div>
        </div>
      </section>

      {/* Market Transformation */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <Reveal x={-20} className="soft-glow">
              <h2 className="text-3xl font-bold sm:text-4xl mb-6">
                The E-Commerce <span className="text-[#043b73]">Revolution</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                The e-commerce market has changed the way business is transacted, whether in retail or 
                business-to-business, locally or globally. Prior to the Internet, success in retail was 
                said to hinge on location, location and location.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Now, the Internet is a global marketplace, affording even the smallest retailer a national — 
                if not a global — presence. Brick-and-mortar locations now have websites, and new companies 
                now sell products that were unthinkable prior to the Internet.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                The scope of the e-commerce marketplace is difficult to measure. The e-commerce market has 
                become such a vital part of the economy that is difficult to pinpoint exactly where e-commerce 
                begins and the old world economy ends.
              </p>
            </Reveal>

            <Reveal x={20} className="space-y-4">
              {benefits.map((benefit, index) => (
                <Reveal key={benefit} x={10} delay={index * 0.1} className="flex items-start gap-3 p-4 rounded-xl bg-card border hover:border-[#043b73]/30 transition-colors">
                  <CheckCircle className="h-5 w-5 text-[#043b73] flex-shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </Reveal>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Technology Innovations */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <SectionTitle title={<>Technology Enabled <span className="text-[#043b73]">Innovations</span></>} text="These innovations have helped growth in the sector" />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {innovations.map((innovation, index) => (
              <Reveal key={innovation.title} y={20} delay={index * 0.1} className="group relative overflow-hidden rounded-2xl border bg-card p-6 transition-[translate,scale,box-shadow,border-color] duration-300 hover:shadow-xl hover:border-[#043b73]/30">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#e6ebf1]">
                  <innovation.icon className="h-6 w-6 text-[#043b73]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{innovation.title}</h3>
                <p className="text-sm text-muted-foreground">{innovation.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Solutions Banner */}
      <section className="py-16 bg-[#043b73]">
        <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
          <Reveal y={20} className="flex flex-col md:flex-row items-center justify-center gap-6">
            <Zap className="h-16 w-16 text-white/80" />
            <div className="text-left">
              <p className="text-2xl font-bold text-white">
                Unify the Customer Experience
              </p>
              <p className="text-white/90">
                UniqueHire provides e-commerce solutions that help our clients unify the customer experience 
                regardless of the touch point.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA Section */}
      <ServiceCta icon={ShoppingCart} title="Transform Your Retail Business" action="Get Started Today" tone="orange" card>
        Partner with UniqueHire to create seamless omni-channel experiences for your customers.
      </ServiceCta>
    </main>
  )
}
