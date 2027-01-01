import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'
import { servicePath, visitPath } from '@/lib/garments'
import { fetchWomensCatalog } from './actions/catalog'
export const revalidate = 600
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = await fetchWomensCatalog(true)
  const paths = [
    '/',
    '/womens',
    '/rate-list',
    visitPath,
    '/bulk-order',
    '/privacy-policy',
    '/terms-and-conditions',
    ...items.map((i) => servicePath(i.name)),
  ]
  return [...new Set(paths)].flatMap((path) => (path ? [{ url: siteUrl + path }] : []))
}
