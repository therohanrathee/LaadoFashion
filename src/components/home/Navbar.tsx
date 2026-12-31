'use client'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, Phone } from 'lucide-react'
import { useState } from 'react'
import { dial, phones, hours } from '@/lib/site'
import EnquireButton from '../ui/EnquireButton'
const links = [
  ['/', 'Home'],
  ['/womens', 'Services'],
  ['/#process', 'How it works'],
  ['/rate-list', 'Rate list'],
  ['/bulk-order', 'Bulk orders'],
  ['/track', 'Track order'],
]
export default function Navbar() {
  const [panel, setPanel] = useState('')
  const path = usePathname()
  const toggle = (id: string) => setPanel(panel === id ? '' : id)
  return (
    <header
      className="shopnav"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setPanel('')
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPanel('')
      }}
    >
      <div className="wrap row">
        <Link href="/" onClick={() => setPanel('')}>
          <picture>
            <source media="(prefers-color-scheme: dark)" srcSet="/images/laado/light.svg" />
            <Image
              src="/images/laado/logo.svg"
              alt="Laado Fashion & Boutique"
              width={190}
              height={60}
              loading="eager"
            />
          </picture>
        </Link>
        <nav aria-label="Main" id="menu" className={panel === 'menu' ? 'expanded' : ''}>
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? 'page' : undefined}
              onClick={() => setPanel('')}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="contacts">
          <button
            type="button"
            aria-expanded={panel === 'call'}
            aria-label="Call the boutique"
            onClick={() => toggle('call')}
          >
            <Phone size={19} />
          </button>
          {panel === 'call' && (
            <div className="numbers">
              {phones.map((n) => (
                <a key={n} href={dial(n)}>
                  {n}
                </a>
              ))}
              <small>Daily · {hours}</small>
            </div>
          )}
        </div>
        <EnquireButton>
          <span>Book a visit</span>
        </EnquireButton>
        <button
          className="hamburger"
          aria-controls="menu"
          aria-expanded={panel === 'menu'}
          aria-label="Navigation"
          onClick={() => toggle('menu')}
        >
          {panel === 'menu' ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
