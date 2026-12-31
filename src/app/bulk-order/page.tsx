import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import RequestForm from '@/components/ui/RequestForm'
export const metadata = { title: 'Bulk stitching orders', alternates: { canonical: '/bulk-order' } }
export default function BulkOrder() {
  return (
    <>
      <Navbar />
      <main className="store">
        <div className="wrap section split">
          <div>
            <p className="kicker">Group tailoring</p>
            <h1>Bulk orders</h1>
            <p>
              Planning matching outfits for a wedding or uniforms for your team? Share your quantities,
              fabric and timeline for a personalised quote.
            </p>
            <a className="textlink" href="mailto:contact@laadoboutique.in">
              contact@laadoboutique.in
            </a>
          </div>
          <RequestForm bulk />
        </div>
      </main>
      <Footer />
    </>
  )
}
