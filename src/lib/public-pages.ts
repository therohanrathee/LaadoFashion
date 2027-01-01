import type { Metadata } from 'next'
import type { CatalogItem } from '@/app/actions/catalog'
import { group, groups, guideKey, photo, servicePath, visitPath } from './garments'
import { guides, doorstep } from './service-guides'
import { businessName, siteUrl } from './site'

export const markdownPath = (path: string) => (path === '/' ? '/index' : path) + '.md'
export const alternates = (path: string) => ({
  canonical: path,
  types: { 'text/markdown': markdownPath(path) },
})
export function pageMetadata(
  title: string,
  description: string,
  path: string,
  image = '/images/laado/share.jpg',
): Metadata {
  const full = title + ' in Gurugram | ' + businessName
  return {
    title: { absolute: full },
    description,
    alternates: alternates(path),
    openGraph: {
      type: 'website',
      siteName: businessName,
      locale: 'en_IN',
      title: full,
      description,
      url: path,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: full, description, images: [image] },
  }
}

export const mainPages = [
  {
    path: '/',
    title: businessName,
    summary: 'Women’s tailoring in Gurugram',
    image: '/images/laado/hero.webp',
  },
  { path: '/womens', title: 'Stitching services', summary: 'Garments and design ideas' },
  {
    path: '/rate-list',
    title: 'Stitching prices',
    summary: 'Starting charges in Indian rupees, finishing and express orders',
  },
  {
    path: visitPath,
    title: doorstep.title,
    summary: 'Home measurements, fabric pickup and delivery',
    image: doorstep.image,
  },
  {
    path: '/bulk-order',
    title: 'Bulk stitching orders',
    summary: 'Group outfits, uniforms and quotes',
  },
]

// A single list determines which garments have a guide in HTML, Markdown and the sitemap.
export function servicePages(items: CatalogItem[]) {
  return items.flatMap((item) => {
    const path = servicePath(item.name)
    const guide = guides[guideKey(item.name)]
    if (!path || !guide) return []
    const [title, intro, fit, question, answer] = guide
    return [{ path, title, intro, fit, question, answer, item, image: photo(item) }]
  })
}

export function pricesByGroup(items: CatalogItem[]) {
  return groups
    .map((name) => ({
      name,
      items: items.filter((i) => group(i.name) === name).sort((a, b) => a.basePrice - b.basePrice),
    }))
    .filter((g) => g.items.length)
}
export function absolute(path: string) {
  return new URL(path, siteUrl).href
}
