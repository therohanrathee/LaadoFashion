import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import EnquireButton from '@/components/ui/EnquireButton'
import { label, price, servicePath } from '@/lib/garments'
import { siteUrl } from '@/lib/site'
import { pageMetadata, pricesByGroup, absolute } from '@/lib/public-pages'
import { extrasNote, priceNote } from '@/lib/service-guides'
import { fetchWomensCatalog } from '../actions/catalog'

export const metadata = pageMetadata(
  'Women’s stitching prices',
  'Compare starting prices for blouse stitching, suits, lehengas, saree finishing and western wear at Laado Fashion & Boutique in Gurugram.',
  '/rate-list',
)

export default async function Rates() {
  const items = await fetchWomensCatalog(true)
  const groups = pricesByGroup(items)
  const catalogue = {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    '@id': absolute('/rate-list#catalogue'),
    name: 'Women’s stitching prices in Gurugram',
    url: absolute('/rate-list'),
    numberOfItems: items.length,
    itemListElement: groups.flatMap((g) =>
      g.items.map((item) => {
        const path = servicePath(item.name)
        return {
          '@type': 'Offer',
          url: absolute(path || '/rate-list'),
          seller: { '@id': siteUrl },
          itemOffered: {
            '@type': 'Service',
            ...(path ? { '@id': absolute(path) + '#service' } : {}),
            name: label(item.name),
            provider: { '@id': siteUrl },
          },
          priceSpecification: {
            '@type': 'PriceSpecification',
            minPrice: item.basePrice,
            priceCurrency: 'INR',
          },
        }
      }),
    ),
  }
  return (
    <>
      <Navbar />
      <main className="store">
        {items.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogue).replace(/</g, '\\u003c') }}
          />
        )}
        <div className="wrap section narrow">
          <div className="heading">
            <p className="kicker">Gurugram · Haryana</p>
            <h1>Stitching rate list</h1>
            <p className="sub">{priceNote}</p>
          </div>
          {groups.map(({ name, items: list }) => (
            <section className="ratebox" key={name}>
              <h2>{name}</h2>
              <table aria-label={name + ' starting prices in Indian rupees'}>
                <thead>
                  <tr>
                    <th scope="col">Garment</th>
                    <th scope="col">From</th>
                    <th scope="col">
                      <span className="sr-only">Booking</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((item) => {
                    const path = servicePath(item.name)
                    return (
                      <tr key={item.id} className="rate">
                        <th scope="row">
                          {path ? (
                            <Link href={path} prefetch={false}>
                              {label(item.name)} <ArrowUpRight size={15} />
                            </Link>
                          ) : (
                            label(item.name)
                          )}
                        </th>
                        <td>
                          <data value={item.basePrice}>{price(item.basePrice)}</data>
                        </td>
                        <td>
                          <EnquireButton className="quick" item={item}>
                            Enquire
                          </EnquireButton>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </section>
          ))}
          {!items.length && (
            <p role="status">Prices are temporarily unavailable. Please call us for a quote.</p>
          )}
          <div className="tint extras">
            <h2>Finishing &amp; express orders</h2>
            <p>{extrasNote}</p>
            <EnquireButton />
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
