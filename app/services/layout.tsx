import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { default: "Services", template: "%s | UniqueHire" },
  description:
    "Product development, application management, infrastructure services and staffing solutions from UniqueHire.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
