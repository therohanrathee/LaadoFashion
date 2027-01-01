import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'

// These names document the main discovery channels. The wildcard below
// continues to cover other crawlers, including ones introduced later.
const discoveryAgents = [
  // Web, image and video search
  'Googlebot',
  'Googlebot-Image',
  'Googlebot-Video',
  'bingbot',
  'DuckDuckBot',
  'BraveSearchBot',
  'Applebot',
  'YandexBot',
  'YandexImages',
  'Baiduspider',
  'Baiduspider-image',
  'Amzn-SearchBot',
  'YouBot',
  // AI search and grounding (Google-Extended is a product token)
  'OAI-SearchBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
  'meta-externalagent',
  // User-requested page retrieval and shared link previews
  'ChatGPT-User',
  'Claude-User',
  'Perplexity-User',
  'meta-externalfetcher',
  'facebookexternalhit',
]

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
      { userAgent: discoveryAgents, ...rules },
    ],
    sitemap: siteUrl + '/sitemap.xml',
  }
}
