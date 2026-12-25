"use client"

import { motion } from "framer-motion"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { TestimonialCarousel } from "@/components/ui/profile-card-testimonial-carousel"

// Add linkedinUrl / githubUrl to an entry to show its icon
const team: { name: string; role: string; description: string; image: string; linkedinUrl?: string; githubUrl?: string; mailUrl: string }[] = [
  {
    name: "Kanithi Gunasagar",
    role: "Core Developer",
    description: "Architected and developed the core infrastructure of the UniqueHire platform. Dedicated to delivering scalable, high-performance web solutions.",
    image: "/images/Gunasagar.jpeg",
    mailUrl: "mailto:gunasagarkanithi@gmail.com",
  },
  {
    name: "Saikamal Suro",
    role: "Core Developer",
    description: "Designed core systems and structured the technical capabilities of this website, ensuring a robust and reliable user experience.",
    image: "/images/SaikamalSuro.jpeg",
    mailUrl: "mailto:info@uniquehire.com",
  },
  {
    name: "Sai Ganesh Padhy",
    role: "Core Developer",
    description: "Contributed to engineering essential backend services and ensuring continuous performance optimization.",
    image: "/images/SaiGaneshPadhy.jpeg",
    mailUrl: "mailto:info@uniquehire.com",
  },
  {
    name: "Koona Saivardhan",
    role: "Core Developer",
    description: "Built the advanced animations, interactive 3D elements, and modern front-end UI that power this complete digital experience.",
    image: "/images/Saivardhan.jpeg",
    mailUrl: "mailto:info@uniquehire.com",
  }
]

export default function DevelopersPage() {
  return (
    <>
      <Navbar />
      <main className="relative min-h-screen pt-32 pb-24">
      <div className="relative z-10 mx-auto max-w-7xl px-4 lg:px-8">
        <motion.div
           initial={{ opacity: 0, y: 30 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
           className="text-center max-w-3xl mx-auto mb-20"
        >
          <span className="inline-block rounded-full border border-[#043b73]/20 bg-[#e6ebf1] px-4 py-1.5 text-sm font-semibold text-[#043b73] mb-6">
            Meet the Engineering Team
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
            The Developers Behind <br/>
            <span className="gradient-text">UniqueHire</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
            Get to know the dedicated individuals who designed, architected, and brought this entire platform to life.
          </p>
        </motion.div>

        <div className="mt-12 w-full flex justify-center">
          <TestimonialCarousel 
            items={team.map((dev) => ({
              name: dev.name,
              title: dev.role,
              description: dev.description,
              imageUrl: dev.image,
              linkedinUrl: dev.linkedinUrl,
              githubUrl: dev.githubUrl,
              mailUrl: dev.mailUrl,
            }))}
          />
        </div>
      </div>
    </main>
      <Footer />
    </>
  )
}
