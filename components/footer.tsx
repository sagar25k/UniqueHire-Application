"use client"

import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { contactEmail, contactPhone, locations, socialLinks, telHref } from "@/lib/site"
import { MapPin, Mail, Phone, Linkedin, Twitter, Facebook } from "lucide-react"

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Services", href: "/services" },
  { name: "Careers", href: "/careers" },
  { name: "Contact", href: "/contact" },
]

const socials = [
  { label: "UniqueHire on LinkedIn", href: socialLinks.linkedin, icon: Linkedin },
  { label: "UniqueHire on Twitter", href: socialLinks.twitter, icon: Twitter },
  { label: "UniqueHire on Facebook", href: socialLinks.facebook, icon: Facebook },
].filter((social) => social.href)

const services = [
  { name: "Product Development", href: "/services#product-development" },
  { name: "Application Management", href: "/services#application-management" },
  { name: "Infrastructure Services", href: "/services#infrastructure-services" },
  { name: "Staffing Solutions", href: "/services#staffing-solutions" },
]

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Company Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Link href="/" className="flex items-center">
              <Image
                src="/images/logo.png"
                alt="UniqueHire"
                width={180}
                height={48}
                className="h-10 w-auto"
                style={{ width: "auto", height: "40px" }}
              />
            </Link>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              A digital transformation IT consulting & services company established in 2014, helping organizations build strong teams and compete globally.
            </p>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-4">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="rounded-full bg-muted p-2 transition-colors hover:bg-[#043b73] hover:text-white"
                  >
                    <social.icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            )}
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h2 className="text-lg font-semibold">Quick Links</h2>
            <ul className="mt-3 space-y-1">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-[#043b73]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Services */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2 className="text-lg font-semibold">Services</h2>
            <ul className="mt-3 space-y-1">
              {services.map((service) => (
                <li key={service.name}>
                  <Link
                    href={service.href}
                    className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-[#043b73]"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h2 className="text-lg font-semibold">Contact</h2>
            <ul className="mt-4 space-y-4">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-[#043b73]" />
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-[#043b73]"
                >
                  {contactEmail}
                </a>
              </li>
              {contactPhone && (
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 text-[#043b73]" />
                  <a
                    href={telHref(contactPhone)}
                    className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-[#043b73]"
                  >
                    {contactPhone}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#043b73]" />
                <div className="flex flex-wrap gap-2">
                  {locations.map((loc, index) => (
                    <span key={loc.city} className="text-sm text-muted-foreground">
                      {loc.city}
                      {loc.country && `, ${loc.country}`}
                      {index < locations.length - 1 && " •"}
                    </span>
                  ))}
                </div>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Bottom */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 pb-12 md:flex-row md:pr-20 md:pb-0"
        >
          {/* pages are prerendered, so the year in the HTML can lag behind the browser */}
          <p suppressHydrationWarning className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} UniqueHire. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6">
            <Link
              href="/developers"
              className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-[#043b73]"
            >
              Developer Team
            </Link>
            <Link
              href="/privacy"
              className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-[#043b73]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-[#043b73]"
            >
              Terms of Service
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  )
}
