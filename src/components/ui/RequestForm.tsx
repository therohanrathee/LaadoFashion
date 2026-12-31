'use client'
import { useState, type FormEvent } from 'react'
import { Turnstile } from '@marsidev/react-turnstile'
import { track } from '@vercel/analytics'
import { submitLead } from '@/app/actions/leads'
import { submitBulkOrder } from '@/app/actions/bulkOrder'
import { type InterestedItem } from '@/context/EnquiryContext'
import { phones, mobile, dial } from '@/lib/site'
import { price, label } from '@/lib/garments'
import Link from 'next/link'

export default function RequestForm({
  bulk = false,
  item,
}: {
  bulk?: boolean
  item?: InterestedItem | null
}) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [token, setToken] = useState('')
  const busy = state === 'sending'
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name')).trim(),
      phone = mobile(String(data.get('phone'))),
      details = String(data.get('details')).trim()
    if (!name || !phone || (bulk && !details)) {
      setError('Please enter your name, a valid Indian mobile number and any required details.')
      return
    }
    if (!token) {
      setError('Please complete the verification above or call us.')
      return
    }
    data.set('cf-turnstile-response', token)
    setState('sending')
    setError('')
    try {
      const result = bulk
        ? await submitBulkOrder(data)
        : await submitLead({ name, phone, requirements: details, token, interested_in: item?.name })
      if (result.success) {
        setState('done')
        queueMicrotask(() => track(bulk ? 'Bulk enquiry' : 'Home visit request'))
        return
      }
      setError(result.error || 'Please try again or call us.')
    } catch {
      setError('Could not confirm your request. Please call us or try again.')
    }
    setToken('')
    setAttempt((n) => n + 1)
    setState('idle')
  }
  if (state === 'done')
    return (
      <div role="status">
        <h2>Request received</h2>
        <p>
          Thank you. We’ll call to discuss your {bulk ? 'order' : 'home visit'} and confirm the details.
        </p>
        <Link href="/rate-list" className="textlink">
          See stitching prices
        </Link>
      </div>
    )
  return (
    <form onSubmit={send} className="request">
      {item && (
        <div className="selection">
          {label(item.name)} · From {price(item.basePrice)}
        </div>
      )}
      <label>
        Your name
        <input name="name" autoComplete="name" required maxLength={90} />
      </label>
      <label>
        Mobile number
        <input name="phone" type="tel" autoComplete="tel" required placeholder="+91" maxLength={20} />
      </label>
      {bulk && (
        <label>
          Email (optional)
          <input name="email" type="email" autoComplete="email" maxLength={254} />
        </label>
      )}
      <label>
        {bulk ? 'Order details' : 'Stitching details (optional)'}
        <textarea
          name="details"
          required={bulk}
          rows={3}
          maxLength={1800}
          placeholder={
            bulk
              ? 'Garments, quantities and delivery date'
              : 'Garments, locality or preferred visit time'
          }
        />
      </label>
      <p className="fine">
        We’ll call you about this request.{' '}
        <Link href="/privacy-policy" target="_blank">
          Privacy policy
        </Link>
      </p>
      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
        <Turnstile
          key={attempt}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          options={{ theme: 'light', size: 'flexible', refreshExpired: 'auto' }}
          onSuccess={(value) => {
            setToken(value)
            setError('')
          }}
          onExpire={() => setToken('')}
          onError={() => {
            setToken('')
            setError('Verification unavailable. Please call us or reload.')
          }}
        />
      )}
      {error && <div role="alert">{error}</div>}
      <button className="btn" disabled={busy}>
        {busy ? 'Sending…' : bulk ? 'Request a quote' : 'Request a home visit'}
      </button>
      <div className="fine">
        Or call{' '}
        {phones.map((n) => (
          <a key={n} href={dial(n)}>
            {n}
          </a>
        ))}
      </div>
    </form>
  )
}
