'use client'
import { useState } from 'react'
import { ChevronRight, MapPin, ArrowUpRight } from 'lucide-react'
import {
  type Studio,
  type Order,
  stages,
  leadStages,
  bulkStages,
  bulkPhone,
  date,
  pieces,
  itemsText,
} from '@/lib/studio'
import { label, price } from '@/lib/garments'
import { Filter, matches, Photo, Contact, Status, PageList, type Run } from './controls'
import { assignOrderStaff, changeStatus } from '@/app/actions/admin'

export function Inbox({
  data,
  run,
  profile,
  initial,
}: {
  data: Studio
  run: Run
  profile: (id: string) => void
  initial: string
}) {
  const [q, set] = useState(''),
    [filter, choose] = useState(initial)
  const entries = [
    ...data.leads.map((l) => ({
      ...l,
      bulk: false,
      details: l.requirements,
      title: l.interested_in || 'Home visit',
      source: l.source_website,
    })),
    ...data.bulk.map((b) => ({
      ...b,
      bulk: true,
      phone: bulkPhone(b),
      title: 'Bulk enquiry',
      source: b.contact_info,
    })),
  ]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .filter(
      (l) =>
        matches(q, l.name, l.phone, l.title, l.details, l.source) &&
        (filter === 'all' ||
          filter === l.status ||
          (filter === 'new' && l.status === 'pending') ||
          (filter === 'bulk' && l.bulk)),
    )
  return (
    <>
      <Filter value={q} set={set} placeholder="Enquiry, name or mobile">
        <select aria-label="Enquiry filter" value={filter} onChange={(e) => choose(e.target.value)}>
          <option value="all">All enquiries</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="bulk">Bulk requests</option>
          <option value="converted">Converted</option>
          <option value="confirmed">Confirmed</option>
          <option value="rejected">Closed enquiries</option>
          <option value="closed">Closed bulk</option>
        </select>
      </Filter>
      <PageList
        items={entries}
        render={(l) => (
          <article className="record request" key={l.id}>
            <div>
              <button
                className="link"
                onClick={() => profile((l.bulk ? 'Bulk' : 'Enquiry') + l.id)}
              >
                {l.name} <ArrowUpRight />
              </button>
              <small>{date(l.created_at)}</small>
              <Contact phone={l.phone} />
            </div>
            <div>
              <strong>{l.title}</strong>
              <p className="multiline">{l.details}</p>
              {l.source && l.source !== 'LaadoFashion' && <small>{l.source}</small>}
            </div>
            <Status
              title={'Enquiry status for ' + l.name}
              value={l.status}
              options={l.bulk ? bulkStages : leadStages}
              onChange={(s) =>
                run(
                  () => changeStatus(l.bulk ? 'bulk_orders' : 'leads', l.id, l.status, s),
                  'Enquiry status updated',
                )
              }
            />
          </article>
        )}
      />
      <p className="muted">
        “Converted” records the result of a conversation. It doesn’t create a stitching order.
      </p>
    </>
  )
}
export function Orders({
  data,
  run,
  profile,
  initial,
}: {
  data: Studio
  run: Run
  profile: (id: string) => void
  initial: string
}) {
  const [q, set] = useState(''),
    [filter, choose] = useState(initial)
  const orders = data.orders.filter(
    (o) =>
      matches(q, o.id, o.customer_name, o.customer_phone, itemsText(o), o.delivery_address) &&
      (filter === 'all' || filter === o.status || (filter === 'open' && o.status !== 'delivered')),
  )
  return (
    <>
      <Filter value={q} set={set} placeholder="Order, name or garment">
        <select aria-label="Order filter" value={filter} onChange={(e) => choose(e.target.value)}>
          <option value="all">All orders</option>
          <option value="open">Open orders</option>
          {Object.entries(stages).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Filter>
      <PageList
        items={orders}
        render={(order) => (
          <OrderRow
            key={order.id}
            order={order}
            data={data}
            run={run}
            view={() => profile('Order' + order.id)}
          />
        )}
      />
    </>
  )
}
function OrderRow({
  order: o,
  data,
  run,
  view,
}: {
  order: Order
  data: Studio
  run: Run
  view: () => void
}) {
  const items = pieces(o)
  function staff(type: 'runner' | 'tailor') {
    const id = type === 'runner' ? o.runner_id : o.tailor_id
    return (
      <label key={type}>
        {type === 'runner' ? 'Runner' : 'Tailor'}
        <select
          value={id || ''}
          onChange={(e) => {
            const next = e.target.value
            run(() => assignOrderStaff(o.id, next, type, id), 'Assignment updated')
          }}
        >
          <option value="">Unassigned</option>
          {data.accounts
            .filter((a) => a.id === id || (a.role === type && a.active))
            .map((a) => (
              <option key={a.id} value={a.id} disabled={!a.active}>
                {a.full_name}
                {a.active ? '' : ' (inactive)'}
              </option>
            ))}
        </select>
      </label>
    )
  }
  const item = (name: string) =>
    data.catalog.find((g) => g.name === name || label(g.name) === label(name || ''))
  return (
    <article className="record job">
      <div className="between">
        <button className="identity" onClick={view}>
          <Photo item={item(items[0]?.name)} />
          <span>
            <small>
              #{o.id.slice(0, 8)} · {date(o.created_at)}
            </small>
            <strong>
              {o.customer_name || 'Guest'} <ChevronRight />
            </strong>
            <small>{itemsText(o)}</small>
          </span>
        </button>
        <strong>{price(o.total_amount)}</strong>
        <Status
          title={'Status of order ' + o.id}
          value={o.status}
          options={stages}
          onChange={(s) =>
            run(() => changeStatus('orders', o.id, o.status, s), 'Order status updated')
          }
        />
      </div>
      <details>
        <summary>Order details &amp; assignments</summary>
        <section className="flow">
          <Contact phone={o.customer_phone || ''} />
          {o.delivery_address && (
            <p className="inline">
              <MapPin />
              {o.delivery_address}
            </p>
          )}
          {o.additional_remarks && <p className="multiline">{o.additional_remarks}</p>}
          {items.map((i, k) => (
            <div key={k} className="identity">
              <Photo item={item(i.name)} />
              <span>
                {i.quantity || 1} × {label(i.name)} · {price(Number(i.basePrice) || 0)} each
                {Array.isArray(i.addons) &&
                  i.addons.map((a, j) => (
                    <small key={j}>
                      + {a.name} · {price(Number(a.price) || 0)}
                    </small>
                  ))}
              </span>
            </div>
          ))}
          <div className="pair">
            {staff('runner')}
            {staff('tailor')}
          </div>
        </section>
      </details>
    </article>
  )
}
