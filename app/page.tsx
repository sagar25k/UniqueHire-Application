"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { LOADER_FADE_MS, LoadingScreen } from "@/components/loading-screen"
import { TileBackground } from "@/components/ui/tile-background"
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

/** How long the logo stays before fading; with the fade it is gone in under 2 seconds. */
const LOADER_MS = 1150
const noopSubscribe = () => () => {}

/**
 * The loader plays when the site is opened or refreshed on the home page. Coming
 * back to it from another page is instant, so there it is skipped: only the first
 * render of a freshly loaded document uses the server snapshot.
 */
function useIntro() {
  const freshLoad = useSyncExternalStore(noopSubscribe, () => false, () => true)
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">(freshLoad ? "loading" : "done")

  useEffect(() => {
    if (phase === "leaving") {
      const timer = setTimeout(() => setPhase("done"), LOADER_FADE_MS)
      return () => clearTimeout(timer)
    }
    if (phase !== "loading") return

    // Count from the moment the logo is painted. Scripts can be ready before or
    // after that, so wait for the browser to report it.
    const leave = () => setPhase("leaving")
    let timer = setTimeout(leave, LOADER_MS * 2) // in case it never does
    const observer = new PerformanceObserver((list) => {
      const paint = list.getEntriesByName("first-contentful-paint")[0]
      if (!paint) return
      clearTimeout(timer)
      timer = setTimeout(leave, Math.max(0, paint.startTime + LOADER_MS - performance.now()))
    })
    observer.observe({ type: "paint", buffered: true })
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [phase])

  return phase
}

export default function HomePage() {
  const intro = useIntro()

  return (
    <>
      <TileBackground playing={intro !== "loading"} />

      {intro !== "done" && <LoadingScreen leaving={intro === "leaving"} />}
      <Navbar />

      {/* darker small text here: it sits on coloured tiles, not on white */}
      <main className="[--brand-orange-ink:#8f3800] [--muted-foreground:#3d4650]">
        {/* a new key replays the hero entrance once the loader clears */}
        <HeroSection key={intro === "loading" ? "behind-loader" : "live"} />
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
