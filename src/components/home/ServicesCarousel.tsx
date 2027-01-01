'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { CatalogItem } from '@/app/actions/catalog'
import GarmentCard from './GarmentCard'

export default function ServicesCarousel({ items }: { items: CatalogItem[] }) {
  const track = useRef<HTMLDivElement>(null)
  const [range, setRange] = useState({ first: 1, last: 1 })

  useEffect(() => {
    const el = track.current!
    function measure() {
      const card = el.firstElementChild
      if (!card) return
      const gap = parseFloat(getComputedStyle(el).columnGap)
      const stride = card.getBoundingClientRect().width + gap
      const visible = Math.max(1, Math.floor((el.clientWidth + gap + 1) / stride))
      const start =
        el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
          ? Math.max(0, items.length - visible)
          : Math.round(el.scrollLeft / stride)
      const first = start + 1
      const last = Math.min(start + visible, items.length)
      setRange((prev) => (prev.first === first && prev.last === last ? prev : { first, last }))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    el.addEventListener('scroll', measure)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [items.length])

  function move(direction: number) {
    const el = track.current!
    const count = range.last - range.first + 1
    const start = Math.max(0, Math.min(items.length - 1, range.first - 1 + direction * count))
    const card = el.children[start] as HTMLElement
    el.scrollTo({ left: card.offsetLeft })
  }

  return (
    <>
      <div
        className="cards service-track"
        ref={track}
        id="services-list"
        role="group"
        aria-label="Stitching services"
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          const active = (event.target as HTMLElement).closest('.garment')
          if (!active) return
          event.preventDefault()
          const next =
            event.key === 'ArrowLeft' ? active.previousElementSibling : active.nextElementSibling
          next?.querySelector<HTMLElement>('a,button')?.focus()
        }}
      >
        {items.map((item) => (
          <GarmentCard key={item.id} item={item} />
        ))}
      </div>
      {(range.first > 1 || range.last < items.length) && (
        <div className="carousel-controls">
          <span aria-live="polite" aria-atomic="true">
            {range.first}
            {range.last !== range.first && '–' + range.last} of {items.length}
          </span>
          <div className="carousel-line" aria-hidden="true">
            <span
              style={{
                left: ((range.first - 1) / items.length) * 100 + '%',
                width: ((range.last - range.first + 1) / items.length) * 100 + '%',
              }}
            />
          </div>
          <button
            type="button"
            aria-label="Previous services"
            aria-controls="services-list"
            disabled={range.first === 1}
            onClick={() => move(-1)}
          >
            <ArrowLeft size={19} />
          </button>
          <button
            type="button"
            aria-label="Next services"
            aria-controls="services-list"
            disabled={range.last === items.length}
            onClick={() => move(1)}
          >
            <ArrowRight size={19} />
          </button>
        </div>
      )}
    </>
  )
}
