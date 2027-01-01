import { mobile } from './site'
import { label } from './garments'

export const stages = {
  pending_measurement: 'Awaiting measurements',
  measurement_in_progress: 'Taking measurements',
  fabric_received: 'Fabric received',
  in_stitching: 'In stitching',
  stitching_complete: 'Stitching complete',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  returned: 'Returned',
}
export const leadStages = {
  new: 'New',
  contacted: 'Contacted',
  converted: 'Converted',
  rejected: 'Closed',
}
export const bulkStages = {
  pending: 'New',
  contacted: 'Contacted',
  confirmed: 'Confirmed',
  closed: 'Closed',
}
export const discounts = {
  percentage: 'Percentage',
  fixed_amount: 'Fixed amount',
  free_delivery: 'Free delivery',
  free_visit: 'Free visit',
}
export const templates: Record<string, string[]> = {
  'Shirt or top': [
    'Length',
    'Chest',
    'Waist',
    'Hip',
    'Teera',
    'Front neck',
    'Back neck',
    'Full sleeves',
    'Half sleeves',
    'Arm hole',
    'Dola',
    'D.P',
    'Front cross',
    'Back cross',
  ],
  Pants: ['Length', 'Waist', 'Thigh', 'Hip', 'Mori', 'Rise', 'Inseam'],
  Lehenga: ['Length', 'Waist', 'Hip', 'Flare'],
  Blouse: [
    'Length',
    'Waist',
    'Chest',
    'Underbust',
    'Teera',
    'Front neck',
    'Back neck',
    'Sleeve length',
    'Arm hole',
    'Dola',
    'D.P',
    'Front cross',
    'Back cross',
  ],
  Skirt: ['Length', 'Waist', 'Hip', 'Flare'],
}
templates['Kurta'] = [...templates['Shirt or top'], 'Slit height']
templates['Dress'] = [...templates['Shirt or top'], 'Shoulder to waist', 'Flare']
templates['Salwar'] = ['Length', 'Waist', 'Hip', 'Mori', 'Rise']
templates['Other'] = [...new Set(Object.values(templates).flat())]
export const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
export const date = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
type RecordBase = { id: string; created_at: string }
export type Account = RecordBase & {
  full_name: string
  phone: string | null
  role: string
  active: boolean
}
export type Piece = {
  id?: string
  name: string
  quantity: number
  basePrice: number
  addons?: { name: string; price: number }[]
}
export type Order = RecordBase & {
  customer_id: string
  customer_name: string | null
  customer_phone: string | null
  customer_email: string | null
  delivery_address: string | null
  additional_remarks: string | null
  runner_id: string | null
  tailor_id: string | null
  status: string
  cart_items: Piece[]
  total_amount: number
}
export type Lead = RecordBase & {
  name: string
  phone: string
  requirements: string | null
  interested_in: string | null
  source_website: string | null
  status: string
}
export type Bulk = RecordBase & {
  name: string
  contact_info: string
  details: string
  status: string
}
export type Garment = {
  id: string
  name: string
  category: string
  image_url: string | null
  is_active: boolean
  base_price: number
  original_price: number | null
}
export type Extra = { id: string; catalog_item_id: string; name: string; price: number }
export type Promo = {
  id: string
  code: string
  discount_type: keyof typeof discounts
  discount_value: number
  min_cart_value: number
  usage_limit: number | null
  starts_at: string
  expires_at: string | null
  one_time_per_user: boolean
  is_active: boolean
}
export type Card = {
  id: string
  name: string
  phone: string
  email: string
  address: string
  notes: string
}
export type Fitting = RecordBase & {
  client_id: string
  garment: string
  measured_on: string
  unit: 'in' | 'cm'
  dimensions: Record<string, number>
  notes: string
}
export type Summary = Omit<Fitting, 'dimensions' | 'unit' | 'notes'>
export type Studio = {
  accounts: Account[]
  orders: Order[]
  leads: Lead[]
  bulk: Bulk[]
  catalog: Garment[]
  addons: Extra[]
  promos: Promo[]
  cards: (Card & RecordBase)[]
  measurements: Summary[]
  ready: boolean
}
type Activity = RecordBase & {
  type: 'Order' | 'Enquiry' | 'Bulk'
  title: string
  details: string
  status: string
  amount?: number
}
export type Customer = Card & {
  saved: boolean
  last: string
  history: Activity[]
  orderCount: number
  total: number
  latest?: Summary
}
export const pieces = (order: Order) =>
  Array.isArray(order.cart_items)
    ? order.cart_items.filter((i) => i && typeof i.name === 'string')
    : []
export const itemsText = (order: Order) =>
  pieces(order)
    .map((i) => (i.quantity > 1 ? i.quantity + ' × ' : '') + label(i.name))
    .join(', ') || 'Stitching order'
export const bulkPhone = (b: Bulk) =>
  mobile(
    b.contact_info
      .split('|')[0]
      .replace(/^Phone:\s*/i, '')
      .trim(),
  )
export const cleanName = (s: string) => s.trim().replace(/\s+/g, ' ')
export function contactId(name: string, phone: string) {
  const number = mobile(phone),
    n = cleanName(name).toLowerCase()
  return number && n && n.length <= 120 && !['guest', 'unknown'].includes(n)
    ? 'contact:' + number + ':' + n
    : ''
}
export function directory(
  data: Pick<Studio, 'accounts' | 'orders' | 'leads' | 'bulk' | 'cards' | 'measurements'>,
) {
  const people = new Map<string, Customer>(),
    contacts = new Map<string, string>(),
    sources = new Map<string, string>()
  const add = (id: string, name: string, phone: string, last: string) => {
    let c = people.get(id)
    if (!c) {
      c = {
        id,
        name: name.trim() || 'Guest',
        phone: mobile(phone) || phone,
        email: '',
        address: '',
        notes: '',
        saved: false,
        last,
        orderCount: 0,
        total: 0,
        history: [],
      }
      people.set(id, c)
    }
    if (Date.parse(last) > Date.parse(c.last)) c.last = last
    return c
  }
  // An edited card keeps its original link even when contact details change.
  for (const card of data.cards) {
    Object.assign(add(card.id, card.name, card.phone, card.created_at), card, { saved: true })
    if (card.id.startsWith('contact:')) contacts.set(card.id, card.id)
    const key = contactId(card.name, card.phone)
    if (key) contacts.set(key, card.id)
  }
  const accountLinks = new Map<string, string>()
  for (const a of data.accounts.filter((x) => x.role === 'customer')) {
    const natural = contactId(a.full_name, a.phone || ''),
      own = 'account:' + a.id
    const id = people.has(own) ? own : contacts.get(natural) || own
    add(id, a.full_name, a.phone || '', a.created_at)
    accountLinks.set(a.id, id)
    if (natural) contacts.set(natural, id)
  }
  function record(name: string, phone: string, event: Activity, account?: string) {
    const natural = contactId(name, phone)
    const id =
      (account && accountLinks.get(account)) ||
      contacts.get(natural) ||
      natural ||
      event.type + ':' + event.id
    if (natural && !contacts.has(natural)) contacts.set(natural, id)
    const c = add(id, name, phone, event.created_at)
    if (!c.saved && !c.phone) c.phone = mobile(phone) || phone
    c.history.push(event)
    sources.set(event.type + event.id, id)
    return c
  }
  // Orders are newest first. A real account ID wins over guest contact matching.
  for (const o of data.orders) {
    const c = record(
      o.customer_name || '',
      o.customer_phone || '',
      {
        id: o.id,
        created_at: o.created_at,
        type: 'Order',
        title: itemsText(o),
        details: [
          ...pieces(o).flatMap((i) =>
            Array.isArray(i.addons) ? i.addons.map((a) => a?.name) : [],
          ),
          o.additional_remarks,
          o.delivery_address,
        ]
          .filter(Boolean)
          .join(' · '),
        status: o.status,
        amount: o.total_amount,
      },
      o.customer_id,
    )
    c.orderCount++
    c.total += Number(o.total_amount) || 0
    if (!c.saved) {
      c.address ||= o.delivery_address || ''
      c.email ||= o.customer_email || ''
    }
  }
  for (const l of data.leads)
    record(l.name, l.phone, {
      id: l.id,
      type: 'Enquiry',
      title: l.interested_in || 'Home visit',
      details: l.requirements || '',
      created_at: l.created_at,
      status: l.status,
    })
  for (const b of data.bulk) {
    const c = record(b.name, bulkPhone(b), {
      id: b.id,
      type: 'Bulk',
      title: 'Bulk enquiry',
      details: b.details,
      created_at: b.created_at,
      status: b.status,
    })
    if (!c.saved) c.email ||= b.contact_info.match(/[^\s|]+@[^\s|]+/)?.[0] || ''
  }
  for (const m of data.measurements) {
    const c = people.get(m.client_id)
    if (!c) continue
    if (
      !c.latest ||
      m.measured_on > c.latest.measured_on ||
      (m.measured_on === c.latest.measured_on &&
        Date.parse(m.created_at) > Date.parse(c.latest.created_at))
    )
      c.latest = m
    if (Date.parse(m.created_at) > Date.parse(c.last)) c.last = m.created_at
  }
  const list = [...people.values()].sort((a, b) => Date.parse(b.last) - Date.parse(a.last))
  for (const c of list)
    c.history.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  return { list, people, sources }
}
