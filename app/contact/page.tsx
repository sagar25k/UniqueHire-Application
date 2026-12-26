import type { Metadata } from "next"
import { ContactLetter } from "@/components/contact/letter"

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with UniqueHire about IT consulting, staffing solutions or career opportunities.",
}

export default function ContactPage() {
  return <main><ContactLetter /></main>
}
