import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Testing Services",
  description:
    "Quality engineering services: SIT, UAT, performance, data migration, reconciliation testing and test automation.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
