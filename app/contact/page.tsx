"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import {
  MapPin,
  Mail,
  Phone,
  Send,
  CheckCircle2,
  Clock,
  Globe,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ScrollToTop } from "@/components/scroll-to-top"
import { jobs } from "@/lib/jobs"
import { contactEmail, contactPhone, locations, telHref } from "@/lib/site"

const WEB3FORMS_ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY

const emptyForm = {
  name: "",
  email: "",
  company: "",
  phone: "",
  subject: "",
  message: "",
}

/** Subject for visitors arriving from a careers link (/contact?job=<id>). */
function getApplicationSubject(search: string) {
  const id = new URLSearchParams(search).get("job")
  if (id === "general") return "General application"
  const job = jobs.find((j) => String(j.id) === id)
  return job ? `Application: ${job.title} (${job.location})` : null
}

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "mailto" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState("")
  const [formData, setFormData] = useState(emptyForm)
  const [isApplication, setIsApplication] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    // Read after mount so the page itself stays statically prerendered
    const subject = getApplicationSubject(window.location.search)
    if (subject) {
      setIsApplication(true)
      setFormData((prev) => ({ ...prev, subject }))
    }
    return () => clearTimeout(resetTimer.current)
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Honeypot: people never see this field, so a ticked box means a bot
    const botcheck = new FormData(e.currentTarget).get("botcheck") !== null

    if (!WEB3FORMS_ACCESS_KEY) {
      // No form service configured: hand the message to the visitor's email app
      const body = [
        formData.message,
        "",
        formData.name,
        formData.email,
        formData.company,
        formData.phone,
      ].join("\n").trim()
      window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(body)}`
      setStatus("mailto")
      return
    }

    setStatus("submitting")
    setErrorMsg("")

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `New enquiry: ${formData.subject}`,
          from_name: formData.name,
          name: formData.name,
          email: formData.email,
          company: formData.company,
          phone: formData.phone,
          message: formData.message,
          botcheck,
        }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setStatus("success")
        setFormData(emptyForm)
        resetTimer.current = setTimeout(() => setStatus("idle"), 5000)
      } else {
        setStatus("error")
        setErrorMsg(data.message || "Something went wrong. Please try again.")
      }
    } catch {
      setStatus("error")
      setErrorMsg("Network error. Please check your connection and try again.")
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  return (
    <>
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-32 pb-20">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <span className="text-sm font-medium uppercase tracking-wider text-brand-orange-ink">
                Get In Touch
              </span>
              <h1 className="mt-4 text-4xl font-bold sm:text-5xl lg:text-6xl text-balance">
                Let&apos;s Start a{" "}
                <span className="gradient-text">Conversation</span>
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-lg text-muted-foreground leading-relaxed">
                Have a project in mind or looking for talent solutions? We&apos;d love to hear from you. Reach out and let&apos;s discuss how we can help transform your business.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Contact Form & Info */}
        <section className="py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
              {/* Form */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="soft-glow"
              >
                <h2 className="text-2xl font-bold">Send Us a Message</h2>
                <p className="mt-2 text-muted-foreground">
                  Fill out the form below and we&apos;ll get back to you within 24 hours.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                  <input suppressHydrationWarning type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="text-sm font-medium">
                        Full Name *
                      </label>
                      <Input
                        id="name"
                        name="name"
                        autoComplete="name"
                        maxLength={100}
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="mt-2"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="text-sm font-medium">
                        Email Address *
                      </label>
                      <Input
                        id="email"
                        name="email"
                        autoComplete="email"
                        maxLength={254}
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="mt-2"
                        placeholder="john@company.com"
                      />
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="company" className="text-sm font-medium">
                        Company
                      </label>
                      <Input
                        id="company"
                        name="company"
                        autoComplete="organization"
                        maxLength={150}
                        value={formData.company}
                        onChange={handleChange}
                        className="mt-2"
                        placeholder="Your Company"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="text-sm font-medium">
                        Phone Number
                      </label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={30}
                        value={formData.phone}
                        onChange={handleChange}
                        className="mt-2"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="text-sm font-medium">
                      Subject *
                    </label>
                    <Input
                      id="subject"
                      name="subject"
                      maxLength={150}
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="mt-2"
                      placeholder="How can we help?"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="text-sm font-medium">
                      Message *
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      maxLength={5000}
                      value={formData.message}
                      onChange={handleChange}
                      required
                      className="mt-2 min-h-[150px]"
                      placeholder={
                        isApplication
                          ? "Tell us about yourself and paste a link to your resume (Google Drive, LinkedIn...)"
                          : "Tell us about your project or requirements..."
                      }
                    />
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-[#043b73] text-white hover:bg-[#043b73]/90"
                    disabled={status === "submitting" || status === "success"}
                  >
                    {status === "submitting" ? (
                      "Sending..."
                    ) : status === "success" ? (
                      <>
                        <CheckCircle2 className="mr-2 h-5 w-5" />
                        Message Sent!
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-5 w-5" />
                        Send Message
                      </>
                    )}
                  </Button>

                  <div aria-live="polite" role="status">
                    {status === "success" && (
                      <p className="text-sm font-medium text-green-600">
                        Thanks! We&apos;ve received your message and will reply within 24 hours.
                      </p>
                    )}
                    {status === "mailto" && (
                      <p className="text-sm font-medium">
                        Your message is ready in your email app: press send there to finish. If nothing opened, write to us at{" "}
                        <a href={`mailto:${contactEmail}`} className="underline">{contactEmail}</a>.
                      </p>
                    )}
                    {status === "error" && (
                      <p className="text-sm font-medium text-red-600">{errorMsg}</p>
                    )}
                  </div>
                </form>
              </motion.div>

              {/* Contact Info */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="soft-glow"
              >
                <h2 className="text-2xl font-bold">Contact Information</h2>
                <p className="mt-2 text-muted-foreground">
                  Reach out to us through any of these channels.
                </p>

                {/* Quick Contact */}
                <div className="mt-8 space-y-6">
                  <Card>
                    <CardContent className="flex items-start gap-4 p-6">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e6ebf1]">
                        <Mail className="h-6 w-6 text-[#043b73]" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Email Us</h3>
                        <a
                          href={`mailto:${contactEmail}`}
                          className="mt-1 text-muted-foreground hover:text-[#043b73]"
                        >
                          {contactEmail}
                        </a>
                      </div>
                    </CardContent>
                  </Card>

                  {contactPhone && (
                    <Card>
                      <CardContent className="flex items-start gap-4 p-6">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff0e6]">
                          <Phone className="h-6 w-6 text-[#FF6B00]" />
                        </div>
                        <div>
                          <h3 className="font-semibold">Call Us</h3>
                          <a
                            href={telHref(contactPhone)}
                            className="mt-1 text-muted-foreground hover:text-brand-orange-ink"
                          >
                            {contactPhone}
                          </a>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Card>
                    <CardContent className="flex items-start gap-4 p-6">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e6ebf1]">
                        <Clock className="h-6 w-6 text-[#043b73]" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Business Hours</h3>
                        <p className="mt-1 text-muted-foreground">
                          Monday - Friday: 9:00 AM - 6:00 PM IST
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="flex items-start gap-4 p-6">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff0e6]">
                        <Globe className="h-6 w-6 text-[#FF6B00]" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Global Presence</h3>
                        <p className="mt-1 text-muted-foreground">
                          India • USA • Canada • UAE • Australia
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Office Locations */}
        <section className="py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <span className="text-sm font-medium uppercase tracking-wider text-brand-orange-ink">
                Where We Are
              </span>
              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                Global Locations
              </h2>
            </motion.div>

            <div className="mt-16 grid grid-cols-2 gap-4 sm:gap-8 lg:grid-cols-3">
              {locations.map((office, index) => (
                <motion.div
                  key={office.city}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="h-full">
                    <CardContent className="p-6">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                          index % 2 === 0 ? "bg-[#e6ebf1]" : "bg-[#fff0e6]"
                        }`}
                      >
                        <MapPin
                          className={`h-6 w-6 ${
                            index % 2 === 0 ? "text-[#043b73]" : "text-[#FF6B00]"
                          }`}
                        />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold">
                        {office.city}
                      </h3>
                      {office.country && (
                        <p className="text-sm text-muted-foreground">{office.country}</p>
                      )}
                      {office.address && (
                        <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{office.address}</p>
                      )}
                      <div className="mt-4 space-y-2">
                        {office.phone && (
                          <a
                            href={telHref(office.phone)}
                            className="block text-sm text-muted-foreground hover:text-[#043b73]"
                          >
                            {office.phone}
                          </a>
                        )}
                        <a
                          href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Enquiry: ${office.city}`)}`}
                          aria-label={`Email us about ${office.city}`}
                          className="block py-1 text-sm font-medium text-[#043b73] hover:underline"
                        >
                          Email us
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ScrollToTop />
    </>
  )
}
