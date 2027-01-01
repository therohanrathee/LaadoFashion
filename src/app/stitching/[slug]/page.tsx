import { cache } from 'react'
import { notFound } from 'next/navigation'
import { fetchWomensCatalog } from '@/app/actions/catalog'
import { servicePath, guideKey, group, photo, price } from '@/lib/garments'
import { guides } from '@/lib/service-guides'
import ServicePage, { serviceMetadata } from '@/components/home/ServicePage'

type Route = { params: Promise<{ slug: string }> }
export const revalidate = 600
export async function generateStaticParams() {
  const items = await fetchWomensCatalog(true)
  return items.flatMap((item) => {
    const path = servicePath(item.name)
    return path ? [{ slug: path.split('/').pop()! }] : []
  })
}
const detail = cache(async (slug: string) => {
  const path = '/stitching/' + slug
  const items = await fetchWomensCatalog(true)
  const item = items.find((i) => servicePath(i.name) === path)
  if (!item || !guides[guideKey(item.name)]) notFound()
  const [title, intro, fit, question, answer] = guides[guideKey(item.name)]
  const affinity = (name: string) => (group(name) === group(item.name) ? 0 : 1)
  const related = items
    .filter((i) => i.id !== item.id && servicePath(i.name))
    .sort((a, b) => affinity(a.name) - affinity(b.name))
    .slice(0, 4)
  return { path, title, intro, fit, question, answer, image: photo(item), item, related }
})
export async function generateMetadata({ params }: Route) {
  const { title, item, path, image } = await detail((await params).slug)
  return serviceMetadata(
    title,
    title +
      ' in Gurugram from ' +
      price(item.basePrice) +
      '. See fitting tips and request measurements, fabric pickup and delivery from Laado Fashion & Boutique.',
    path,
    image,
  )
}
export default async function Page({ params }: Route) {
  return <ServicePage {...await detail((await params).slug)} />
}
