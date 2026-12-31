'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { type CatalogItem } from '@/app/actions/catalog'
import { groups, group, label, photo, price, filterLink } from '@/lib/garments'
import EnquireButton from '../ui/EnquireButton'
function Portrait({ item }: { item: CatalogItem }) {
  const [failed, setFailed] = useState(false)
  const src = photo(item)
  return (
    <div className="portrait">
      <Image
        src={!src || failed ? '/images/laado/making.webp' : src}
        alt=""
        fill
        unoptimized
        onError={() => setFailed(true)}
      />
    </div>
  )
}
export default function Catalog({ items, category }: { items: CatalogItem[]; category?: string }) {
  const [query, setQuery] = useState('')
  const selected = category && groups.includes(category) ? category : 'All'
  const results = items.filter(
    (item) =>
      (selected === 'All' || group(item.name) === selected) &&
      [item.name, label(item.name)].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <div className="filters">
        {['All', ...groups].map((g) => (
          <Link
            key={g}
            aria-current={selected === g ? 'page' : undefined}
            href={g === 'All' ? '/womens' : filterLink(g)}
          >
            {g}
          </Link>
        ))}
        <input
          type="search"
          aria-label="Search garments"
          placeholder="Search garments"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="cards">
        {results.map((item) => (
          <EnquireButton className="garment" key={item.id} item={item}>
            <Portrait item={item} />
            <h3>
              {label(item.name)} <ArrowUpRight size={19} />
            </h3>
            <p>
              From {price(item.basePrice)}{' '}
              {item.originalPrice && item.originalPrice > item.basePrice ? (
                <s>{price(item.originalPrice)}</s>
              ) : null}
            </p>
          </EnquireButton>
        ))}
      </div>
      {!results.length && (
        <div className="empty" role="status">
          {items.length
            ? 'No matching styles in this selection.'
            : 'Prices are temporarily unavailable. Please call us or request a visit.'}
          {items.length > 0 && (
            <Link className="textlink" href="/womens" onClick={() => setQuery('')}>
              Show all
            </Link>
          )}
          <EnquireButton />
        </div>
      )}
      <p className="note">
        Images show design ideas. We confirm the final price after discussing your fabric, design and
        finishing.
      </p>
    </>
  )
}
