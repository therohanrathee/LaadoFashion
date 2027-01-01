import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Phone } from 'lucide-react'
import Navbar from './Navbar'
import Footer from './Footer'
import GarmentCard from './GarmentCard'
import EnquireButton from '../ui/EnquireButton'
import { type CatalogItem } from '@/app/actions/catalog'
import { price, visitPath } from '@/lib/garments'
import { siteUrl, address, phones, dial, hours, mapsUrl } from '@/lib/site'
import './services.css'

export function serviceMetadata(
  title: string,
  description: string,
  path: string,
  image: string,
): Metadata {
  const full = title + ' in Gurugram | Laado Fashion & Boutique'
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: 'Laado Fashion & Boutique',
      locale: 'en_IN',
      title: full,
      description,
      url: path,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: full, description, images: [image] },
  }
}
interface Props {
  item?: CatalogItem
  path: string
  title: string
  intro: string
  image: string
  fit: string
  question: string
  answer: string
  related: CatalogItem[]
}
export default function ServicePage({
  item,
  path,
  title,
  intro,
  image,
  fit,
  question,
  answer,
  related,
}: Props) {
  const url = siteUrl + path
  const crumbs = [
    ['Home', '/'],
    ['Stitching services', '/womens'],
    [title, path],
  ]
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': url + '#service',
        url,
        name: title + ' in Gurugram',
        description: intro,
        serviceType: title,
        image: new URL(image, siteUrl).href,
        provider: { '@id': siteUrl },
        areaServed: { '@type': 'City', name: 'Gurugram', alternateName: 'Gurgaon' },
        ...(item
          ? {
              offers: {
                '@type': 'Offer',
                url,
                priceSpecification: {
                  '@type': 'PriceSpecification',
                  minPrice: item.basePrice,
                  priceCurrency: 'INR',
                },
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map(([name, href], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
          item: siteUrl + href,
        })),
      },
    ],
  }
  return (
    <>
      <Navbar />
      <main className="store service-page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="crumbs">
            {crumbs.map(([name, href], i) =>
              i < 2 ? (
                <Link key={href} href={href}>
                  {name}
                </Link>
              ) : (
                <span key={href} aria-current="page">
                  {name}
                </span>
              ),
            )}
          </nav>
          <section className="guide-intro">
            <div className="guide-photo">
              <Image
                alt={
                  item
                    ? item.name + ' design inspiration'
                    : 'A tailor fitting a blouse on a dress form'
                }
                src={image}
                fill
                preload
                unoptimized
              />
            </div>
            <div>
              <p className="kicker">{item ? 'Made to measure' : 'Home measurements'}</p>
              <h1>
                {title} <em>in Gurugram</em>
              </h1>
              <p>{intro}</p>
              {item && (
                <div className="starting">
                  From <strong>{price(item.basePrice)}</strong> <span>·</span>{' '}
                  {path.includes('fall-pico') ? 'Saree finishing' : 'Stitching with your fabric'}
                </div>
              )}
              <div className="actions">
                <EnquireButton item={item}>
                  <CalendarDays size={18} />
                  {item ? 'Get yours stitched' : 'Request a home visit'}
                </EnquireButton>
                <a href={dial(phones[0])} className="textlink">
                  <Phone size={16} />
                  Call the boutique
                </a>
              </div>
              <p className="fine">
                {item
                  ? 'We’ll call to confirm your design, final quote and delivery date.'
                  : 'Share your locality and preferred time. We’ll call to confirm availability and any visit charges.'}
              </p>
            </div>
          </section>
        </div>
        <section className="tint">
          <div className="wrap advice">
            <div>
              <p className="kicker">From the fitting room</p>
              <h2>{item ? 'Before your fitting' : 'Planning a visit'}</h2>
              <p>{fit}</p>
              <Link className="textlink" href={item ? visitPath : '/rate-list'}>
                {item ? 'How home fittings work' : 'View stitching prices'} <ArrowRight size={16} />
              </Link>
            </div>
            <div>
              <h3>{question}</h3>
              <p>{answer}</p>
              <h3>
                {item ? 'Can I book a home visit in Gurgaon?' : 'How do I get my finished outfit?'}
              </h3>
              <p>
                {item
                  ? 'Yes. Tell us your sector or neighbourhood when you enquire. We’ll confirm a time for measurements and fabric pickup, plus any visit or delivery charges.'
                  : 'We arrange delivery in Gurugram. Try on your garment when it arrives and contact us if the fit needs attention. For an event, share your wear date when you book.'}
              </p>
            </div>
          </div>
        </section>
        <div className="wrap">
          {related.length > 0 && (
            <section className="related">
              <div className="sectionhead">
                <h2>{item ? 'You may also need' : 'Popular requests'}</h2>
                <Link href="/womens" className="textlink">
                  All services <ArrowRight size={17} />
                </Link>
              </div>
              <div className="cards">
                {related.map((i) => (
                  <GarmentCard item={i} key={i.id} />
                ))}
              </div>
            </section>
          )}
          <section className="local-visit">
            <div>
              <p className="kicker">Prefer to visit?</p>
              <h2>Laado Fashion &amp; Boutique</h2>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                <MapPin size={18} />
                {address} <ArrowUpRight size={17} />
              </a>
            </div>
            <div>
              <strong>Open daily · {hours}</strong>
              {phones.map((n) => (
                <a key={n} href={dial(n)}>
                  {n}
                </a>
              ))}
            </div>
            <EnquireButton item={item}>
              Request a fitting <ArrowRight size={17} />
            </EnquireButton>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
