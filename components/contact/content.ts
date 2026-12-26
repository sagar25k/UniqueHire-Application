import { contactEmail, contactPhone, telHref } from "@/lib/site"

export const intro = "Have a project in mind or looking for talent solutions? We'd love to hear from you. Reach out and let's discuss how we can help transform your business."
export const formText = "Fill out the form below and we'll get back to you within 24 hours."
export const infoText = "Reach out to us through any of these channels."
export const channels: { title: string; text: string; href?: string }[] = [
  { title: "Email Us", text: contactEmail, href: `mailto:${contactEmail}` },
  ...(contactPhone ? [{ title: "Call Us", text: contactPhone, href: telHref(contactPhone) }] : []),
  { title: "Business Hours", text: "Monday - Friday: 9:00 AM - 6:00 PM IST" },
  { title: "Global Presence", text: "India • USA • Canada • UAE • Australia" },
]
export const mailAbout = (city: string) => `mailto:${contactEmail}?subject=${encodeURIComponent(`Enquiry: ${city}`)}`
