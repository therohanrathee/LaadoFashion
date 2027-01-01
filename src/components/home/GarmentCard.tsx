'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { type CatalogItem } from '@/app/actions/catalog'
import { label, photo, price, servicePath } from '@/lib/garments'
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

export default function GarmentCard({ item }: { item: CatalogItem }) {
  const path = servicePath(item.name)
  const body = (
    <>
      <Portrait item={item} />
      <h3>
        {label(item.name)} <ArrowUpRight size={19} />
      </h3>
    </>
  )
  return (
    <article className="garment">
      {path ? (
        <Link href={path} prefetch={false}>
          {body}
        </Link>
      ) : (
        <EnquireButton item={item} className="plain">
          {body}
        </EnquireButton>
      )}
      <p>
        From <data value={item.basePrice}>{price(item.basePrice)}</data>{' '}
        {item.originalPrice && item.originalPrice > item.basePrice ? (
          <s>{price(item.originalPrice)}</s>
        ) : null}
      </p>
      {path && (
        <EnquireButton item={item} className="quick">
          Enquire now
        </EnquireButton>
      )}
    </article>
  )
}
