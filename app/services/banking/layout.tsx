import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Banking & Financial Services",
  description:
    "Technology staffing, consulting and application services for banks, credit unions and fintech companies.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
