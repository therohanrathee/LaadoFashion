import { fetchWomensCatalog } from '@/app/actions/catalog'
import { visitPath } from '@/lib/garments'
import { doorstep } from '@/lib/service-guides'
import { pageMetadata } from '@/lib/public-pages'
import ServicePage from '@/components/home/ServicePage'
export const revalidate = 600
export const metadata = pageMetadata(
  doorstep.title,
  'Book a ladies’ tailor at home in Gurugram. Find out what to prepare for measurements and how fabric pickup, stitching and delivery work.',
  visitPath,
  doorstep.image,
)
export default async function Page() {
  const items = await fetchWomensCatalog(true)
  return (
    <ServicePage
      path={visitPath}
      {...doorstep}
      related={items.filter((i) =>
        ['Blouse', 'Suit with Salwar', 'Lehanga Choli', 'Western Dress'].includes(i.name),
      )}
    />
  )
}
