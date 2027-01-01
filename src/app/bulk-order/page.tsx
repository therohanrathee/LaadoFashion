import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import RequestForm from '@/components/ui/RequestForm'
import { bulkIntro } from '@/lib/service-guides'
import { contactEmail } from '@/lib/site'
import { pageMetadata } from '@/lib/public-pages'
export const metadata = pageMetadata(
  'Bulk stitching orders',
  'Request a quote for matching wedding outfits or women’s uniforms in Gurugram. Share your quantities, fabric and timeline with Laado Fashion & Boutique.',
  '/bulk-order',
)
export default function BulkOrder() {
  return (
    <>
      <Navbar />
      <main className="store">
        <div className="wrap section split">
          <div>
            <p className="kicker">Group tailoring</p>
            <h1>Bulk orders</h1>
            <p>{bulkIntro}</p>
            <a className="textlink" href={'mailto:' + contactEmail}>
              {contactEmail}
            </a>
          </div>
          <RequestForm bulk />
        </div>
      </main>
      <Footer />
    </>
  )
}
