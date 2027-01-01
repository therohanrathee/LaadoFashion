import { visitPath } from '@/lib/garments'
import Link from 'next/link'
import Image from 'next/image'
import { phones, hours, address, mapsUrl, dial, contactEmail } from '@/lib/site'
import { ArrowUpRight } from 'lucide-react'
export default function Footer() {
  return (
    <footer className="shopfoot" id="contact">
      <div className="wrap">
        <div className="footgrid">
          <Link href="/">
            <Image
              src="/images/laado/light.svg"
              width={205}
              height={65}
              alt="Laado Fashion & Boutique"
            />
          </Link>
          <div>
            <h3>Visit the boutique</h3>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
              {address} <ArrowUpRight size={15} className="inline" />
            </a>
          </div>
          <div>
            <h3>Call us</h3>
            {phones.map((n) => (
              <a key={n} href={dial(n)}>
                {n}
              </a>
            ))}
            <p>Daily · {hours}</p>
            <a className="contact-email" href={'mailto:' + contactEmail}>
              {contactEmail}
            </a>
          </div>
          <div>
            <h3>Quick links</h3>
            <Link href="/womens">All services</Link>
            <Link href="/rate-list">Stitching prices</Link>
            <Link href={visitPath}>Doorstep tailoring</Link>
            <Link href="/bulk-order">Bulk orders</Link>
            <Link href="/track">Track order</Link>
          </div>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} Laado Fashion & Boutique</span>
          <Link href="/privacy-policy">Privacy policy</Link>
          <Link href="/terms-and-conditions">Terms & conditions</Link>
          <Link href="/login">Staff login</Link>
        </div>
      </div>
    </footer>
  )
}
