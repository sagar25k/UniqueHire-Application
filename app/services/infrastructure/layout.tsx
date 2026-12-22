import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Infrastructure Services",
  description:
    "Data center, cloud, network, security and end-user support services for global enterprises.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
