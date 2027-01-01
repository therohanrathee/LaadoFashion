import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import EnquireButton from '@/components/ui/EnquireButton'
import { groups, group, label, price, servicePath } from '@/lib/garments'
import { fetchWomensCatalog } from '../actions/catalog'
export const metadata = {
  title: 'Stitching rate list',
  description:
    'Starting prices for women’s tailoring in Gurugram, from blouses and suits to bridal lehengas.',
  alternates: { canonical: '/rate-list' },
}
export default async function Rates() {
  const items = await fetchWomensCatalog()
  return (
    <>
      <Navbar />
      <main className="store">
        <div className="wrap section narrow">
          <div className="heading">
            <p className="kicker">Stitching charges</p>
            <h1>Rate list</h1>
            <p className="sub">
              Starting prices for stitching your fabric. Select a style for details or enquire
              directly.
            </p>
          </div>
          {groups.map((g) => {
            const list = items
              .filter((x) => group(x.name) === g)
              .sort((a, b) => a.basePrice - b.basePrice)
            return list.length ? (
              <section className="ratebox" key={g}>
                <h2>{g}</h2>
                {list.map((item) => {
                  const path = servicePath(item.name)
                  return (
                    <div key={item.id} className="rate">
                      <span>
                        {path ? (
                          <Link href={path} prefetch={false}>
                            {label(item.name)} <ArrowUpRight size={15} />
                          </Link>
                        ) : (
                          label(item.name)
                        )}
                      </span>
                      {price(item.basePrice)}
                      <EnquireButton className="quick" item={item}>
                        Enquire
                      </EnquireButton>
                    </div>
                  )
                })}
              </section>
            ) : null
          })}
          {!items.length && (
            <p role="status">Prices are temporarily unavailable. Please call us for a quote.</p>
          )}
          <div className="tint extras">
            <h2>Finishing & express orders</h2>
            <p>
              Lining, padded cups, can-can and tassels cost extra. Ask about 48-hour delivery for
              select garments. We’ll confirm your quote and timing before stitching.
            </p>
            <EnquireButton />
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
