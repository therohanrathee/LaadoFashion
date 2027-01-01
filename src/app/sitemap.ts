import type { MetadataRoute } from 'next'
import { fetchWomensCatalog } from './actions/catalog'
import { absolute, mainPages, servicePages } from '@/lib/public-pages'

export const revalidate = 600
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    ...mainPages,
    ...servicePages(await fetchWomensCatalog(true)),
    { path: '/privacy-policy' },
    { path: '/terms-and-conditions' },
  ]
  const entries = new Map<string, MetadataRoute.Sitemap[number]>()
  for (const page of pages) {
    const url = absolute(page.path)
    const image = 'image' in page && page.image ? absolute(page.image) : undefined
    entries.set(url, { url, ...(image ? { images: [image] } : {}) })
  }
  return [...entries.values()]
}
