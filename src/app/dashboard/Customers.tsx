'use client'
import { useEffect, useState } from 'react'
import { ChevronRight, Pencil, Plus, Ruler, History, ArrowLeft, MapPin, Mail } from 'lucide-react'
import { getFittings, saveCustomer, saveFitting } from '@/app/actions/customers'
import {
  type Customer,
  type Card,
  type Fitting,
  today,
  date,
  templates,
  contactId,
  leadStages,
  bulkStages,
  stages,
} from '@/lib/studio'
import { price } from '@/lib/garments'
import { Avatar, Contact, Filter, matches, PageList, type Run } from './controls'

export const setup =
  'Run Supabase query 018 to save customer profiles and measurements. Existing history is available below.'
export function Customers({
  list,
  open,
  ready,
}: {
  list: Customer[]
  open: (id: string) => void
  ready: boolean
}) {
  const [q, search] = useState(''),
    [mode, set] = useState('all')
  const found = list.filter(
    (c) =>
      matches(q, c.name, c.phone, c.email, c.address, ...c.history.map((x) => x.title)) &&
      (mode === 'all' ||
        (mode === 'orders' && c.orderCount) ||
        (mode === 'measured' && c.latest) ||
        (mode === 'repeat' && c.orderCount > 1) ||
        (mode === 'enquiries' && !c.orderCount && c.history.length)),
  )
  return (
    <>
      {!ready && <p className="notice">{setup}</p>}
      <Filter value={q} set={search} placeholder="Name, mobile or garment">
        <select aria-label="Customer filter" value={mode} onChange={(e) => set(e.target.value)}>
          <option value="all">All customers</option>
          <option value="orders">With orders</option>
          <option value="repeat">Repeat customers</option>
          <option value="enquiries">Enquiries only</option>
          <option value="measured">With measurements</option>
        </select>
      </Filter>
      <div className="between muted">
        <span>
          {found.length} of {list.length} contacts
        </span>
        <span>Latest activity first</span>
      </div>
      <PageList
        items={found}
        render={(c) => (
          <button key={c.id} className="record customer" onClick={() => open(c.id)}>
            <span className="identity">
              <Avatar name={c.name} />
              <span>
                <strong>{c.name}</strong>
                <small>{c.phone || c.email || 'No contact details'}</small>
              </span>
            </span>
            <span>
              {c.orderCount
                ? c.orderCount + ' order' + (c.orderCount === 1 ? '' : 's')
                : c.history.length
                  ? 'Enquiry'
                  : 'Profile'}
              <small>{c.orderCount ? price(c.total) : c.history[0]?.title || 'In store'}</small>
            </span>
            <span>
              {c.latest ? (
                <>
                  {c.latest.garment}
                  <small>{date(c.latest.measured_on)}</small>
                </>
              ) : (
                <small>No measurements</small>
              )}
            </span>
            <span>
              {date(c.last)}
              <small>Last activity</small>
            </span>
            <ChevronRight />
          </button>
        )}
      />
    </>
  )
}
const contact = (c: Customer): Card => ({
  id: c.id,
  name: c.name,
  phone: c.phone,
  email: c.email,
  address: c.address,
  notes: c.notes,
})
export function CardForm({
  c,
  list,
  run,
  done,
  cancel,
}: {
  c?: Customer
  list: Customer[]
  run: Run
  done: (id: string) => void
  cancel: () => void
}) {
  const [name, setName] = useState(c?.name || ''),
    [phone, setPhone] = useState(c?.phone || '')
  const key = contactId(name, phone)
  const duplicate =
    key && list.find((x) => x.id !== c?.id && (x.id === key || contactId(x.name, x.phone) === key))
  return (
    <form
      className="flow"
      onSubmit={(e) => {
        e.preventDefault()
        if (duplicate) return
        const f = new FormData(e.currentTarget)
        run(
          () =>
            saveCustomer(
              {
                id: c?.id || '',
                name,
                phone,
                email: String(f.get('email')),
                address: String(f.get('address')),
                notes: String(f.get('notes')),
              },
              !!c?.saved,
            ),
          'Customer saved',
          (id) => done(id!),
        )
      }}
    >
      <label>
        Full name
        <input
          required
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="off"
        />
      </label>
      <div className="pair">
        <label>
          Mobile number
          <input
            type="tel"
            required={!c || !!c.phone}
            placeholder="10-digit mobile"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label>
          Email
          <input name="email" type="email" maxLength={254} defaultValue={c?.email} />
        </label>
      </div>
      {duplicate && (
        <p className="notice">
          Matching profile found.{' '}
          <button type="button" className="link" onClick={() => done(duplicate.id)}>
            Open {duplicate.name}
          </button>
        </p>
      )}
      <label>
        Address
        <textarea name="address" rows={3} maxLength={1000} defaultValue={c?.address} />
      </label>
      <label>
        Private notes
        <textarea
          name="notes"
          rows={4}
          placeholder="Fit preferences, fabric choices or book reference"
          maxLength={2000}
          defaultValue={c?.notes}
        />
      </label>
      <div className="inline">
        <button disabled={!!duplicate} className="primary">
          Save customer
        </button>
        <button type="button" onClick={cancel} className="secondary">
          Cancel
        </button>
      </div>
    </form>
  )
}
function Measurements({ row }: { row: Fitting }) {
  return (
    <>
      <dl className="dimensions">
        {Object.entries(row.dimensions).map(([name, n]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {n} {row.unit}
            </dd>
          </div>
        ))}
      </dl>
      {row.notes && <p className="multiline">{row.notes}</p>}
    </>
  )
}
function FittingForm({
  c,
  rows,
  run,
  back,
  selected,
}: {
  selected: string
  c: Customer
  rows: Fitting[]
  run: Run
  back: () => void
}) {
  const [garment, set] = useState(selected || rows[0]?.garment || 'Shirt or top')
  const [unit, choose] = useState(
    rows.find((r) => !selected || r.garment === selected)?.unit || 'in',
  )
  const previous = rows.find((r) => r.garment === garment)
  const now = today()
  return (
    <form
      className="flow"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        run(() => saveFitting(contact(c), c.saved, f), 'Measurement saved', back)
      }}
    >
      <button className="link" type="button" onClick={back}>
        <ArrowLeft /> {c.name}
      </button>
      <h3>New measurements</h3>
      <label>
        Garment
        <select name="garment" value={garment} onChange={(e) => set(e.target.value)}>
          {Object.keys(templates).map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      <div className="pair">
        <label>
          Measured on
          <input
            name="measured_on"
            type="date"
            required
            defaultValue={now}
            max={now}
            min="1900-01-01"
          />
        </label>
        <label>
          Units
          <select
            name="unit"
            value={unit}
            onChange={(e) => choose(e.target.value as Fitting['unit'])}
          >
            <option value="in">Inches</option>
            <option value="cm">Centimetres</option>
          </select>
        </label>
      </div>
      {previous && (
        <p className="notice">
          Previous {garment.toLowerCase()} values from {date(previous.measured_on)} appear beside
          each field for reference.
        </p>
      )}
      <div className="fields" key={garment}>
        {templates[garment].map((k) => (
          <label key={k}>
            {k}{' '}
            {previous?.dimensions[k] && (
              <em>
                {previous.dimensions[k]} {previous.unit}
              </em>
            )}
            <input
              type="number"
              step="any"
              min="0.01"
              max={unit === 'in' ? 196 : 500}
              inputMode="decimal"
              name={k}
              placeholder={unit}
            />
          </label>
        ))}
      </div>
      <label>
        Fitting notes
        <textarea
          name="notes"
          maxLength={2000}
          rows={3}
          placeholder="Design details, ease or trial adjustments"
        />
      </label>
      <p className="muted">Only filled fields are saved. Earlier records stay unchanged.</p>
      <div className="inline">
        <button className="primary">Save measurements</button>
        <button className="secondary" type="button" onClick={back}>
          Cancel
        </button>
      </div>
    </form>
  )
}
export function Profile({
  c,
  list,
  ready,
  run,
  open,
}: {
  c: Customer
  list: Customer[]
  ready: boolean
  run: Run
  open: (id: string) => void
}) {
  const [mode, setMode] = useState('view'),
    [revision, reload] = useState(0)
  const [rows, setRows] = useState<Fitting[] | null>(null),
    [failed, fail] = useState(false),
    [selected, select] = useState('')
  useEffect(() => {
    if (!ready) return
    let disposed = false
    getFittings(c.id)
      .then((result) => {
        if (disposed) return
        if ('fittings' in result) setRows(result.fittings)
        else fail(true)
      })
      .catch(() => {
        if (!disposed) fail(true)
      })
    return () => {
      disposed = true
    }
  }, [c.id, ready, revision])
  const refresh = () => {
    setRows(null)
    fail(false)
    select('')
    reload((v) => v + 1)
    setMode('view')
  }
  useEffect(() => {
    document.querySelector('dialog[open]')?.scrollTo({ top: 0, behavior: 'instant' })
  }, [mode])
  if (mode === 'edit')
    return (
      <CardForm
        c={c}
        list={list}
        run={run}
        done={(id) => {
          setMode('view')
          open(id)
        }}
        cancel={() => setMode('view')}
      />
    )
  if (mode === 'fit' && rows)
    return <FittingForm selected={selected} c={c} rows={rows} run={run} back={refresh} />
  const subset = rows?.filter((r) => !selected || r.garment === selected) || []
  const latest = subset[0]
  return (
    <>
      <div className="between">
        <div className="identity">
          <Avatar name={c.name} />
          <h3>{c.name}</h3>
        </div>
        {ready && (
          <button className="link" onClick={() => setMode('edit')}>
            <Pencil />
            Edit
          </button>
        )}
      </div>
      <Contact phone={c.phone} />
      {c.email && (
        <p className="inline">
          <Mail />
          {c.email}
        </p>
      )}
      {c.address && (
        <p className="inline">
          <MapPin />
          {c.address}
        </p>
      )}
      {c.notes && <p className="notice multiline">{c.notes}</p>}
      <section className="fitbox flow">
        <div className="between">
          <h4>
            <Ruler />
            Latest measurements
          </h4>
          {ready && (
            <button disabled={!rows} className="primary" onClick={() => setMode('fit')}>
              <Plus />
              Add set
            </button>
          )}
        </div>
        {!ready ? (
          <p>{setup}</p>
        ) : failed ? (
          <button className="link" onClick={refresh}>
            Measurements unavailable. Retry
          </button>
        ) : !rows ? (
          <p role="status">Loading measurements…</p>
        ) : latest ? (
          <>
            <select
              aria-label="Filter by garment"
              value={selected}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">All garments</option>
              {[...new Set(rows.map((r) => r.garment))].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
            <strong>
              {latest.garment} · {date(latest.measured_on)} · {latest.unit}
            </strong>
            <Measurements row={latest} />
            {subset.length > 1 && (
              <details>
                <summary>Earlier measurements ({subset.length - 1})</summary>
                {subset.slice(1).map((row) => (
                  <section className="past" key={row.id}>
                    <strong>
                      {row.garment} · {date(row.measured_on)}
                    </strong>
                    <Measurements row={row} />
                  </section>
                ))}
              </details>
            )}
          </>
        ) : (
          <p>No measurements yet. Add a set from your book or next fitting.</p>
        )}
      </section>
      <div className="between">
        <h4>
          <History />
          Customer history
        </h4>
        <span>
          {c.orderCount} {c.orderCount === 1 ? 'order' : 'orders'} · {price(c.total)}
        </span>
      </div>
      {c.history.length === 0 ? (
        <p className="muted">No orders or enquiries yet.</p>
      ) : (
        <ol className="timeline">
          {c.history.map((r) => {
            const options: Record<string, string> =
              r.type === 'Enquiry' ? leadStages : r.type === 'Bulk' ? bulkStages : stages
            return (
              <li key={r.id}>
                <small>
                  {date(r.created_at)} · {r.type} {r.type === 'Order' ? '#' + r.id.slice(0, 8) : ''}{' '}
                  · {options[r.status] || r.status}
                </small>
                <strong>
                  {r.title} {r.amount != null ? ' · ' + price(r.amount) : ''}
                </strong>
                <p className="multiline">{r.details}</p>
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}
