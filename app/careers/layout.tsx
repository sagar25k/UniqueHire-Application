import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Open positions, benefits and culture at UniqueHire. Find your next role in engineering, infrastructure, data, design or recruiting.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
