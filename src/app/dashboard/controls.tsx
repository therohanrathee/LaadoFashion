'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronRight, Phone, Search, X, MessageCircle, UserRound } from 'lucide-react'
import { mobile } from '@/lib/site'
import { photo } from '@/lib/garments'
import type { Garment } from '@/lib/studio'

export type Run = (
  work: () => Promise<{ error?: string; success?: boolean; message?: string; id?: string }>,
  message: string,
  done?: (id?: string) => void,
) => void
export function Avatar({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/)
  return (
    <span className="initial" aria-hidden>
      {name ? (
        parts
          .slice(0, 2)
          .map((x) => x[0])
          .join('')
          .toUpperCase()
      ) : (
        <UserRound />
      )}
    </span>
  )
}
export function Contact({ phone }: { phone: string }) {
  const number = mobile(phone)
  return number ? (
    <div className="inline">
      <a className="secondary" href={'tel:+91' + number}>
        <Phone />
        {number}
      </a>
      <a className="secondary" href={'https://wa.me/91' + number} rel="noreferrer" target="_blank">
        <MessageCircle />
        WhatsApp
      </a>
    </div>
  ) : (
    <span>{phone || 'No mobile number'}</span>
  )
}
export function Photo({ item, preview }: { item?: Garment; preview?: string }) {
  const src = preview || photo({ image: item?.image_url || '' })
  const [failed, setFailed] = useState('')
  // Use original WebP files and local object URLs for upload previews.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      loading="lazy"
      src={src && failed !== src ? src : '/images/laado/making.webp'}
      alt=""
      onError={() => setFailed(src)}
    />
  )
}
export function Drawer({
  children,
  title,
  close,
  busy,
  error,
}: {
  children: ReactNode
  title: string
  close: () => void
  busy: boolean
  error: string
}) {
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = box.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={box}
      aria-labelledby="panel-heading"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
      onClick={(e) => {
        if (e.target === box.current && !busy) close()
      }}
    >
      <section className="drawer">
        <header>
          <h2 id="panel-heading">{title}</h2>
          <button
            type="button"
            disabled={busy}
            onClick={close}
            aria-label="Close panel"
            className="icon"
          >
            <X />
          </button>
        </header>
        {error && (
          <p className="warning" role="alert">
            {error}
          </p>
        )}
        <fieldset disabled={busy} className="flow">
          {children}
        </fieldset>
      </section>
    </dialog>
  )
}
export function Status({
  value,
  options,
  onChange,
  title,
}: {
  value: string
  options: Record<string, string>
  onChange: (s: string) => void
  title: string
}) {
  return (
    <select
      aria-label={title}
      className="status"
      data-state={value}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {!Object.hasOwn(options, value) && <option value={value}>{value || 'Choose status'}</option>}
      {Object.entries(options).map(([s, caption]) => (
        <option key={s} value={s}>
          {caption}
        </option>
      ))}
    </select>
  )
}
export const matches = (query: string, ...fields: unknown[]) =>
  !query ||
  fields.join(' ').toLowerCase().includes(query.trim().toLowerCase()) ||
  (/^[\d+ ()-]+$/.test(query) &&
    !!mobile(query) &&
    fields.some((field) => mobile(String(field)) === mobile(query)))
export function Filter({
  value,
  set,
  placeholder,
  children,
}: {
  value: string
  set: (q: string) => void
  placeholder: string
  children?: ReactNode
}) {
  return (
    <div className="tools">
      <label className="search">
        <Search />
        <input
          aria-label={placeholder}
          type="search"
          placeholder={placeholder}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {children}
    </div>
  )
}
export function PageList<T>({
  items,
  render,
  grid = false,
  empty = 'No matching records.',
}: {
  items: T[]
  render: (item: T) => ReactNode
  grid?: boolean
  empty?: string
}) {
  const [limit, more] = useState(24)
  return !items.length ? (
    <div className="blank">{empty}</div>
  ) : (
    <>
      <div className={grid ? 'inventory' : 'panel list'}>{items.slice(0, limit).map(render)}</div>
      {items.length > limit && (
        <button className="secondary" onClick={() => more(limit + 24)}>
          Show more · {items.length - limit} remaining <ChevronRight />
        </button>
      )}
    </>
  )
}
