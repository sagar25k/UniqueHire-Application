import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Leadership Team",
  description:
    "Meet the founders and leaders behind UniqueHire.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
