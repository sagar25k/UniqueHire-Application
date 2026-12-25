"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUp, Check, Copy, Facebook, Linkedin, Twitter } from "lucide-react"
import { HiredWordmark } from "@/components/ui/hired-wordmark"
import { contactEmail, contactPhone, locations, socialLinks, telHref } from "@/lib/site"

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Services", href: "/services" },
  { name: "Careers", href: "/careers" },
  { name: "Team", href: "/team" },
  { name: "Contact", href: "/contact" },
]
const services = [
  { name: "Product Development", href: "/services#product-development" },
  { name: "Application Management", href: "/services#application-management" },
  { name: "Infrastructure Services", href: "/services#infrastructure-services" },
  { name: "Staffing Solutions", href: "/services#staffing-solutions" },
]
const legal = [
  { name: "Developer Team", href: "/developers" },
  { name: "Privacy Policy", href: "/privacy" },
  { name: "Terms of Service", href: "/terms" },
]
const socials = [
  { label: "UniqueHire on LinkedIn", href: socialLinks.linkedin, icon: Linkedin },
  { label: "UniqueHire on Twitter", href: socialLinks.twitter, icon: Twitter },
  { label: "UniqueHire on Facebook", href: socialLinks.facebook, icon: Facebook },
].filter((social) => social.href)

const focus = "outline-none focus-visible:ring-2 focus-visible:ring-[#06264a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#ff7a1a]"

function Column({ title, items }: { title: string; items: { name: string; href: string }[] }) {
  return (
    <div>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-3">
        {items.map((l) => (
          <li key={l.name}>
            <Link href={l.href} className={`group flex w-fit items-center rounded py-1 text-xl font-bold tracking-[-0.02em] ${focus}`}>
              {/* a dot pushes the name aside */}
              <span aria-hidden className="h-2.5 w-0 rounded-full bg-white transition-[width,margin] duration-300 group-hover:mr-2.5 group-hover:w-2.5 group-focus-visible:mr-2.5 group-focus-visible:w-2.5" />
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Email() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {} // the address itself is still a link
  }
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <a href={`mailto:${contactEmail}`} className={`rounded-lg bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_5px] bg-[position:0_100%] bg-no-repeat pb-1 text-[clamp(1.6rem,8.4vw,6rem)] lg:text-[clamp(4rem,6.1vw,6.4rem)] font-extrabold leading-none tracking-[-0.055em] transition-[background-size] duration-700 ease-[cubic-bezier(0.2,0.9,0.2,1)] hover:bg-[length:100%_5px] ${focus}`}>
        {contactEmail}
      </a>
      <button suppressHydrationWarning type="button" onClick={copy} className={`flex h-12 cursor-pointer items-center gap-2 rounded-full bg-white px-5 font-bold transition-colors duration-300 hover:bg-[#06264a] hover:text-white ${focus}`}>
        {copied ? <Check aria-hidden className="h-5 w-5" /> : <Copy aria-hidden className="h-5 w-5" />}
        <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
      </button>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#ff7a1a] text-[#06264a]">
      <div className="relative z-10 mx-auto max-w-[1560px] px-6 pt-16 sm:px-10 lg:px-16 lg:pt-24">
        <Email />
        <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-[1.5fr_0.8fr_1.2fr_1.2fr]">
          <div>
            <p className="max-w-sm text-lg font-medium leading-relaxed">
              A digital transformation IT consulting & services company established in 2014, helping organizations build strong teams and compete globally.
            </p>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className={`grid h-12 w-12 place-items-center rounded-full bg-white transition-colors hover:bg-[#06264a] hover:text-white ${focus}`}><s.icon className="h-5 w-5" /></a>
                ))}
              </div>
            )}
          </div>
          <Column title="Quick Links" items={quickLinks} />
          <Column title="Services" items={services} />
          <div>
            <h2 className="font-semibold">Contact</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {locations.map((l) => <li key={l.city} className="rounded-full bg-[#ffa35c] px-4 py-2 font-bold">{l.city}{l.country && `, ${l.country}`}</li>)}
            </ul>
            {contactPhone && <a href={telHref(contactPhone)} className={`mt-4 inline-block rounded text-xl font-bold ${focus}`}>{contactPhone}</a>}
          </div>
        </div>
        <div className="mt-14 flex flex-wrap items-center gap-x-7 gap-y-2 font-medium lg:mt-20">
          {/* pages are prerendered, so the year in the HTML can lag behind the browser */}
          <p suppressHydrationWarning className="w-full lg:mr-auto lg:w-auto">© {new Date().getFullYear()} UniqueHire. All rights reserved.</p>
          {legal.map((l) => <Link key={l.href} href={l.href} className={`rounded py-1.5 underline-offset-4 hover:underline ${focus}`}>{l.name}</Link>)}
          <button suppressHydrationWarning type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className={`ml-auto grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-[#06264a] text-white lg:ml-0 transition-colors duration-300 hover:bg-white hover:text-[#06264a] ${focus}`}><ArrowUp aria-hidden className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-[1800px] px-4 lg:mt-14"><HiredWordmark /></div>
    </footer>
  )
}
