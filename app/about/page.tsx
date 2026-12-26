import type { Metadata } from "next"
import { Aims } from "@/components/about/aims"
import { Journey } from "@/components/about/journey"
import { Opening } from "@/components/about/opening"
import { Story } from "@/components/about/story"
import { Values } from "@/components/about/values"

export const metadata: Metadata = {
  title: "About Us",
  description:
    "UniqueHire's mission, story, milestones and values as an IT consulting and staffing company established in 2014.",
}

export default function AboutPage() {
  return (
    <main>
      <Opening />
      <Aims />
      <Story />
      <Journey />
      <Values />
    </main>
  )
}
