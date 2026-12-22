import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Developer Team",
  description:
    "Meet the developers who designed and built the UniqueHire website.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
