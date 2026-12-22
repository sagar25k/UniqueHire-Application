import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Professional Consulting",
  description:
    "Professional consulting and staffing services built on industry experience, process expertise and shared outcomes.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
