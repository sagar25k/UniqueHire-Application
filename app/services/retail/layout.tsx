import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Retail & e-Commerce",
  description:
    "Omni-channel retail and e-commerce solutions across physical stores, kiosk, online and mobile.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
