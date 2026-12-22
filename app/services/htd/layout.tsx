import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Hire Train Deploy",
  description:
    "UniqueHire's Hire, Train, Deploy model prepares job-ready talent around your technology, processes and culture.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
