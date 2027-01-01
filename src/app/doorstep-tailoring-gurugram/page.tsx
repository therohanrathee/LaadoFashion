import { fetchWomensCatalog } from '@/app/actions/catalog'
import { visitPath } from '@/lib/garments'
import ServicePage, { serviceMetadata } from '@/components/home/ServicePage'
const title = 'Doorstep tailoring'
const image = '/images/laado/tailor.webp'
export const revalidate = 600
export const metadata = serviceMetadata(
  title,
  'Book a ladies’ tailor at home in Gurugram. Find out what to prepare for measurements and how fabric pickup, stitching and delivery work.',
  visitPath,
  image,
)
export default async function Page() {
  const items = await fetchWomensCatalog(true)
  return (
    <ServicePage
      path={visitPath}
      title={title}
      image={image}
      intro="Have a blouse, kurta, suit or dress made without a separate trip to the boutique. We take measurements at home in Gurugram, discuss the design and collect your fabric."
      fit="Keep your fabric, a photo of the design and a garment that fits well together. For a suit, include the dupatta and bottom fabric. For a floor-length outfit, have your shoes ready. We’ll discuss the cut and confirm the quote before collecting your pieces."
      question="Can I request measurements for more than one person?"
      answer="Tell us how many people need fittings and which garments each person wants stitched. We’ll check how much time to set aside. For coordinated outfits, have each person’s fabric and design references ready separately."
      related={items.filter((i) =>
        ['Blouse', 'Suit with Salwar', 'Lehanga Choli', 'Western Dress'].includes(i.name),
      )}
    />
  )
}
