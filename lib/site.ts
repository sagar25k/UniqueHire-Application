const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL

/** Public origin of the site, or null when it has not been configured. */
export const siteUrl: string | null =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  (vercelHost ? `https://${vercelHost}` : null)

/** Company profiles. An icon is shown in the footer only once its URL is filled in. */
export const socialLinks = {
  linkedin: '',
  twitter: '',
  facebook: '',
}

export const contactEmail = 'info@uniquehire.com'

/** Main phone number, e.g. '+91 80 5555 0100'. Shown in the footer and on the contact page once filled in. */
export const contactPhone = ''

/** Add an address or phone to a location to show it on the contact page. */
export const locations: { city: string; country?: string; address?: string; phone?: string }[] = [
  { city: 'Bangalore', country: 'India' },
  { city: 'Hyderabad', country: 'India' },
  { city: 'USA' },
  { city: 'Canada' },
  { city: 'UAE' },
  { city: 'Australia' },
]

/** tel: link for a phone number written with spaces or dashes. */
export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`

/** Main pages, in the order of the menu and the footer. */
export const pages = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Services', href: '/services' },
  { name: 'Careers', href: '/careers' },
  { name: 'Team', href: '/team' },
  { name: 'Contact', href: '/contact' },
]

export const legalPages = [
  { name: 'Developer Team', href: '/developers' },
  { name: 'Privacy Policy', href: '/privacy' },
  { name: 'Terms of Service', href: '/terms' },
]
