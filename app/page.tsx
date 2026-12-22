"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { LoadingScreen } from "@/components/loading-screen"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ScrollToTop } from "@/components/scroll-to-top"
import { HeroSection } from "@/components/sections/hero-section"
import { ServicesSection } from "@/components/sections/services-section"
import { AboutSection } from "@/components/sections/about-section"
import { StatsSection } from "@/components/sections/stats-section"
import { IndustriesSection } from "@/components/sections/industries-section"
import { WhyChooseUsSection } from "@/components/sections/why-choose-us-section"
import { PartnersSection } from "@/components/sections/partners-section"
import { CTASection } from "@/components/sections/cta-section"

const VISITED_KEY = "uh_visited"
const noopSubscribe = () => () => {}

function hasVisited() {
  try {
    return sessionStorage.getItem(VISITED_KEY) !== null
  } catch {
    return true // storage blocked: never hold the page back
  }
}

export default function HomePage() {
  const [introDone, setIntroDone] = useState(false)
  const visited = useSyncExternalStore(noopSubscribe, hasVisited, () => false)
  const isLoading = !introDone && !visited

  useEffect(() => {
    if (hasVisited()) return
    const timer = setTimeout(() => {
      sessionStorage.setItem(VISITED_KEY, "1")
      setIntroDone(true)
    }, 1200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      {/* Animated background is mounted globally in the root layout
          (ConstellationBackground), visible behind every section. */}

      <LoadingScreen isLoading={isLoading} />
      <Navbar />

      <main>
        <HeroSection />
        <ServicesSection />
        <AboutSection />
        <StatsSection />
        <IndustriesSection />
        <WhyChooseUsSection />
        <PartnersSection />
        <CTASection />
      </main>

      <Footer />
      <ScrollToTop />
    </>
  )
}
