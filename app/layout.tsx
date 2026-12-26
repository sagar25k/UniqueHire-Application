import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ScrollToTop } from '@/components/scroll-to-top'
import { InnerPagesBackground } from '@/components/ui/tile-background'
import { ClickSpark } from '@/components/ui/click-spark'
import { siteUrl } from '@/lib/site'
import './globals.css'

// Inter, latin letters, all weights. Kept in the project so that building never depends on Google Fonts.
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
})

export const metadata: Metadata = {
  ...(siteUrl && { metadataBase: new URL(siteUrl) }),
  title: {
    default: 'UniqueHire | IT Consulting & Staffing Solutions',
    template: '%s | UniqueHire',
  },
  description: 'UniqueHire is a digital transformation IT consulting & services company established in 2014, providing IT Consulting, Staffing Solutions, Product Development, and Infrastructure Services.',
  keywords: ['IT Consulting', 'Staffing Solutions', 'Digital Transformation', 'Product Development', 'Infrastructure Services'],
  authors: [{ name: 'UniqueHire' }],
  icons: {
    icon: '/images/favicon.png',
  },
  openGraph: {
    title: 'UniqueHire',
    description: 'Empowering Digital Transformation with cutting-edge IT consulting and professional services.',
    type: 'website',
    siteName: 'UniqueHire',
    // Social image URLs must be absolute, so only emit one when the origin is known
    ...(siteUrl && { images: ['/images/logo.png'] }),
  },
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // The menu, the background and the footer live here, so moving between pages never rebuilds them.
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        {/* Entrance animations start at opacity 0; show everything when scripts are off */}
        <noscript>
          <style>{`[data-loading-screen]{display:none!important}header,[style*="opacity:0"]{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <InnerPagesBackground />
        <Navbar />
        {children}
        <Footer />
        <ScrollToTop />
        <ClickSpark />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
