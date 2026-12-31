'use client'
import Image from 'next/image'
import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { type CatalogItem } from '@/app/actions/catalog'
import { label, photo, price } from '@/lib/garments'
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
  return (
    <EnquireButton className="garment" item={item}>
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
  )
}
