import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "About Us",
  description:
    "UniqueHire's mission, story, milestones and values as an IT consulting and staffing company established in 2014.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
