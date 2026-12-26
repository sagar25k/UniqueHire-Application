import type { Metadata } from "next"
import { Badge } from "@/components/careers/badge"

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Open positions, benefits and culture at UniqueHire. Find your next role in engineering, infrastructure, data, design or recruiting.",
}

export default function CareersPage() {
  return <main><Badge /></main>
}
