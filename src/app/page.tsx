import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, House, Scissors, Truck, Timer, MapPin } from 'lucide-react'
import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import EnquireButton from '@/components/ui/EnquireButton'
import { fetchWomensCatalog } from './actions/catalog'
import { label, visitPath } from '@/lib/garments'
import ServicesCarousel from '@/components/home/ServicesCarousel'
import Testimonials from '@/components/home/Testimonials'
import { Suspense } from 'react'

export const metadata = { alternates: { canonical: '/' } }
const highlights = [
  [House, 'Home measurements', 'At your convenience'],
  [Scissors, 'Custom stitching', 'Made to your fit'],
  [Truck, 'Pickup & delivery', 'In Gurugram'],
  [Timer, '48-hour express', 'On select garments'],
] as const
const steps = [
  [
    'Request a visit',
    'Tell us what you’d like stitched. We’ll call to confirm your location and a time that suits you.',
  ],
  [
    'Plan your outfit',
    'Show us your fabric and design ideas. We’ll take measurements, confirm the price and collect your fabric.',
  ],
  [
    'Try it on at home',
    'We stitch your garment and deliver it to you. Let us know if the fit needs a minor adjustment.',
  ],
]
async function Collections() {
  const items = await fetchWomensCatalog()
  if (!items.length)
    return (
      <div className="empty">
        <p>Prices are temporarily unavailable. Contact us for a quote.</p>
        <EnquireButton />
      </div>
    )
  // Keep the four featured styles first, then show the rest of the active catalogue.
  const featured = ['Blouse', 'Suit with Salwar', 'Lehenga Choli', 'Western Dress']
  const rank = (name: string) => {
    const index = featured.indexOf(label(name))
    return index === -1 ? featured.length : index
  }
  return <ServicesCarousel items={[...items].sort((a, b) => rank(a.name) - rank(b.name))} />
}
export default function Home() {
  return (
    <>
      <Navbar />
      <main className="store">
        <section className="hero">
          <picture>
            <source
              media="(max-width: 700px) and (prefers-color-scheme: dark)"
              srcSet="/images/laado/evening-small.webp 1x, /images/laado/evening.webp 2x"
            />
            <source media="(prefers-color-scheme: dark)" srcSet="/images/laado/evening.webp" />
            <source
              media="(max-width: 700px)"
              srcSet="/images/laado/small.webp 1x, /images/laado/hero.webp 2x"
            />
            <Image
              src="/images/laado/hero.webp"
              alt="Rani pink blouse with gold embroidery and a tie-back neckline"
              fill
              unoptimized
              loading="eager"
              fetchPriority="high"
            />
          </picture>
          <div className="wrap">
            <p className="kicker">
              <MapPin size={16} /> Gurugram, Haryana
            </p>
            <h1>
              Women’s tailoring,
              <br />
              <em>at your doorstep.</em>
            </h1>
            <p className="intro">
              Custom stitching for blouses, suits, lehengas and dresses, with measurements, pickup
              and delivery at home.
            </p>
            <div className="actions">
              <EnquireButton />
              <Link href="/rate-list" className="textlink">
                View prices <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
        <div className="benefits">
          <div className="wrap">
            {highlights.map(([Icon, title, desc]) => (
              <div key={title}>
                <Icon size={34} strokeWidth={1.35} />
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <section
          className="wrap section"
          aria-labelledby="services-title"
          aria-roledescription="carousel"
        >
          <div className="sectionhead">
            <div>
              <p className="kicker">Our services</p>
              <h2 id="services-title">What we stitch</h2>
            </div>
            <Link className="textlink" href="/womens">
              All services <ArrowRight size={18} />
            </Link>
          </div>
          <Suspense fallback={<div className="loading">Loading stitching prices…</div>}>
            <Collections />
          </Suspense>
        </section>
        <section id="process" className="tint">
          <div className="wrap section split">
            <Image
              src="/images/laado/tailor.webp"
              unoptimized
              width={960}
              height={1200}
              alt="A tailor adjusting the sleeve of an embroidered pink blouse on a dress form"
            />
            <div>
              <p className="kicker">Doorstep service</p>
              <h2>How it works</h2>
              {steps.map(([title, body], i) => (
                <div className="step" key={title}>
                  <span>0{i + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </div>
              ))}
              <div className="actions">
                <EnquireButton />
                <Link className="textlink" href={visitPath}>
                  Plan a home fitting <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </section>
        <Testimonials />
      </main>
      <Footer />
    </>
  )
}
