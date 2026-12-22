import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "GCC Hiring Solutions",
  description:
    "Recruitment and staffing solutions for Global Capability Centers in India, from niche talent to compliance and scale.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
