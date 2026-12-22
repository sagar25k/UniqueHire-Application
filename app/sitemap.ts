import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'

const routes = [
  '',
  '/about',
  '/services',
  '/services/gccs',
  '/services/htd',
  '/services/consulting',
  '/services/banking',
  '/services/testing',
  '/services/retail',
  '/services/infrastructure',
  '/careers',
  '/team',
  '/contact',
  '/developers',
  '/privacy',
  '/terms',
]

// Sitemap entries must be absolute, so the list stays empty until the origin is known.
export default function sitemap(): MetadataRoute.Sitemap {
  return siteUrl ? routes.map((route) => ({ url: `${siteUrl}${route}` })) : []
}
