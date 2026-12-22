import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { MotionProvider } from '@/components/motion-provider'
import { ConstellationBackground } from '@/components/ui/constellation-background'
import ClickSpark from '@/components/ui/ClickSpark'
import { siteUrl } from '@/lib/site'
import './globals.css'

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter"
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
    icon: '/images/uh-logo.png',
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
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#043b73' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Light is the only active theme (no toggle UI). Keeping the layout static —
  // instead of reading a cookie — lets every route prerender and be fully
  // prefetched, which makes client-side navigation near-instant.
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        {/* Entrance animations start at opacity 0; show everything when scripts are off */}
        <noscript>
          <style>{`[data-loading-screen]{display:none!important}header,[style*="opacity:0"]{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider defaultTheme="light" enableSystem>
          <ConstellationBackground />
          <ClickSpark sparkColor="#FF6B00" sparkSize={10} sparkRadius={15} sparkCount={8} duration={400} />
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
