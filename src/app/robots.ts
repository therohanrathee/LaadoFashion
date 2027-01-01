import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  // Named crawler groups don't inherit the wildcard rules. Keep the same
  // exclusions for search crawlers and leave public images and assets open.
  const rules = {
    allow: '/',
    disallow: ['/admin', '/dashboard', '/login', '/cart', '/auth/', '/api/', '/track?', '/read/'],
  }
  return {
    rules: [
      { userAgent: '*', ...rules },
      { userAgent: ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot'], ...rules },
    ],
    sitemap: siteUrl + '/sitemap.xml',
  }
}
