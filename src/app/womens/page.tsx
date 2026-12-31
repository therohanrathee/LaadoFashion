import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import Catalog from '@/components/home/Catalog'
import { fetchWomensCatalog } from '../actions/catalog'
export const metadata = { title: 'Women’s tailoring services', alternates: { canonical: '/womens' } }
export default async function Womens({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const items = await fetchWomensCatalog()
  return (
    <>
      <Navbar />
      <main className="store">
        <div className="wrap section">
          <div className="heading">
            <p className="kicker">Made to measure</p>
            <h1>What we stitch</h1>
            <p className="sub">Choose a garment to request a fitting in Gurugram.</p>
          </div>
          <Catalog items={items} category={(await searchParams).category} />
        </div>
      </main>
      <Footer />
    </>
  )
}
