import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, House, Scissors, Truck, Timer, MapPin } from 'lucide-react'
import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import EnquireButton from '@/components/ui/EnquireButton'
import { fetchWomensCatalog } from './actions/catalog'
import { groups, group, filterLink, price } from '@/lib/garments'
import { mapsUrl } from '@/lib/site'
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
  return (
    <div className="cards">
      {['blouse', 'suit-with-salwar', 'lehenga-choli', 'western-dress'].map((file, i) => {
        const prices = items.filter((x) => group(x.name) === groups[i]).map((x) => x.basePrice)
        if (items.length && !prices.length) return null
        return (
          <Link href={filterLink(groups[i])} key={file}>
            <div className="portrait">
              <Image
                src={'/images/laado/' + file + '.webp'}
                alt=""
                fill
                sizes="(max-width:700px) 46vw, 320px"
                unoptimized
              />
            </div>
            <h3>
              {groups[i]} <ArrowUpRight size={20} />
            </h3>
            {prices.length > 0 && <p>From {price(Math.min(...prices))}</p>}
          </Link>
        )
      })}
    </div>
  )
}
export default function Home() {
  return (
    <>
      <Navbar />
      <main className="store">
        <section className="hero">
          <picture>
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
              Custom stitching for blouses, suits, lehengas and dresses, with measurements, pickup and
              delivery at home.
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
        <section className="wrap section">
          <div className="sectionhead">
            <div>
              <p className="kicker">Our services</p>
              <h2>What we stitch</h2>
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
              src="/images/laado/making.webp"
              unoptimized
              width={376}
              height={505}
              alt="Fabric being cut by hand"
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
              <EnquireButton />
            </div>
          </div>
        </section>
        <section className="wrap section quote">
          <p className="kicker">Client notes</p>
          <blockquote>“Great service! Designs are made as shown and loved their work.”</blockquote>
          <p>Riya Phogat</p>
          <a className="textlink" href={mapsUrl} target="_blank" rel="noopener noreferrer">
            Find us on Google Maps <ArrowUpRight size={17} />
          </a>
        </section>
      </main>
      <Footer />
    </>
  )
}
