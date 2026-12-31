'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Star } from 'lucide-react'
import { mapsUrl } from '@/lib/site'

// Verbatim reviews originally supplied by the boutique.
const reviews = [
  {
    name: 'Riya Phogat',
    text: 'Great service! Designs are made as shown and loved their work.',
    stars: 5,
  },
  {
    name: 'Sunita',
    text: 'Best boutique in Ashok vihar and Fully satisfied after stitching my suit with unique design',
    stars: 5,
  },
]

export default function Testimonials() {
  const [current, setCurrent] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [visible, setVisible] = useState(false)
  const section = useRef<HTMLElement>(null)
  const touchStart = useRef<number | null>(null)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setPlaying(!reduced.matches)
    sync()
    reduced.addEventListener('change', sync)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(section.current!)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    if (!playing || hovered || !visible) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setCurrent((i) => (i + 1) % reviews.length)
    }, 7000)
    return () => window.clearInterval(timer)
  }, [playing, hovered, visible])

  function advance(direction: number) {
    setPlaying(false)
    setCurrent((i) => (i + direction + reviews.length) % reviews.length)
  }

  return (
    <section
      className="wrap section quote"
      ref={section}
      aria-labelledby="reviews-title"
      aria-roledescription="carousel"
    >
      <h2 id="reviews-title">Client testimonials</h2>
      <div
        className="quotes-window"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHovered(true)
        }}
        onPointerLeave={() => setHovered(false)}
        onTouchStart={(event) => {
          touchStart.current = event.touches[0].clientX
        }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return
          const distance = touchStart.current - event.changedTouches[0].clientX
          if (Math.abs(distance) > 45) advance(Math.sign(distance))
          touchStart.current = null
        }}
        aria-live={playing ? 'off' : 'polite'}
      >
        <div className="quotes-track" style={{ transform: 'translateX(-' + current * 100 + '%)' }}>
          {reviews.map((review, index) => (
            <figure key={review.name} aria-hidden={current !== index}>
              <div className="review-stars" role="img" aria-label={review.stars + ' out of 5 stars'}>
                {Array.from({ length: review.stars }, (_, i) => (
                  <Star key={i} size={17} fill="currentColor" aria-hidden="true" />
                ))}
              </div>
              <blockquote>“{review.text}”</blockquote>
              <figcaption>{review.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div
        className="carousel-controls"
        onFocus={(event) => {
          if (event.target.matches(':focus-visible')) setPlaying(false)
        }}
      >
        <button type="button" aria-label="Previous testimonial" onClick={() => advance(-1)}>
          <ArrowLeft size={18} />
        </button>
        <span>
          {current + 1} of {reviews.length}
        </span>
        <button type="button" aria-label="Next testimonial" onClick={() => advance(1)}>
          <ArrowRight size={18} />
        </button>
        <button
          type="button"
          aria-label={playing ? 'Pause testimonials' : 'Play testimonials'}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
      </div>
      <a className="textlink" href={mapsUrl} target="_blank" rel="noopener noreferrer">
        Find us on Google Maps <ArrowUpRight size={17} />
      </a>
    </section>
  )
}
