// Run with npx tsx --test tests/studio.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { directory, contactId, type Studio, type Order, type Lead } from '../src/lib/studio'
import { photo, group, servicePath } from '../src/lib/garments'
const phone = '9000000000',
  name = 'Example Client',
  created_at = '2026-05-10T04:00:00Z'
const lead: Lead = {
  id: 'l',
  phone,
  name,
  created_at,
  requirements: 'Sleeves',
  source_website: null,
  interested_in: 'Blouse',
  status: 'new',
}
const order: Order = {
  id: 'a',
  customer_id: 'guest',
  customer_name: name,
  customer_phone: '+91 90000 00000',
  customer_email: null,
  delivery_address: 'Gurugram',
  additional_remarks: '',
  cart_items: [{ name: 'Blouse', quantity: 1, basePrice: 700 }],
  status: 'delivered',
  total_amount: 700,
  runner_id: null,
  tailor_id: null,
  created_at,
}
const data: Parameters<typeof directory>[0] = {
  cards: [],
  measurements: [],
  accounts: [],
  leads: [lead],
  orders: [order],
  bulk: [],
}
test('normalises local numbers, groups guest activity and keeps shared phones separate', () => {
  const { list, people, sources } = directory({
    ...data,
    leads: [lead, { ...lead, id: 'other', name: 'Different Name' }],
    bulk: [
      {
        id: 'b',
        name: '  EXAMPLE  Client ',
        contact_info: 'Phone: 09000000000 | Email: customer@example.invalid',
        created_at: '2026-05-11',
        details: 'Party',
        status: 'pending',
      },
    ],
  })
  assert.equal(list.length, 2)
  const c = people.get(contactId(name, phone))!
  assert.equal(c.history.length, 3)
  assert.equal(c.history[0].type, 'Bulk')
  assert.equal(c.email, 'customer@example.invalid')
  assert.equal(c.total, 700)
  assert.equal(sources.get('Ordera'), sources.get('Enquiryl'))
  assert.notEqual(sources.get('Ordera'), sources.get('Enquiryother'))
})
test('includes account-only customers, keeps anonymous records separate and excludes staff', () => {
  const profile = {
    id: 'account',
    role: 'customer',
    active: true,
    full_name: 'Account',
    created_at,
    phone: null,
  }
  const { list } = directory({
    ...data,
    orders: [],
    accounts: [profile, { ...profile, id: 'staff', role: 'admin' }],
    leads: [
      { ...lead, phone: '' },
      { ...lead, id: 'other', phone: '' },
    ],
  })
  assert.equal(list.length, 3)
  assert.ok(list.some((c) => c.id === 'account:account'))
})
test('saved contact links persist after an edit and measurements sort by fitting date, then entry time', () => {
  const id = contactId(name, phone)
  const card: Studio['cards'][number] = {
    id,
    name: 'Updated',
    phone,
    created_at,
    email: '',
    address: '',
    notes: 'Keep',
  }
  const m = { client_id: id, measured_on: '2026-05-09', created_at, garment: 'Blouse' }
  const { list } = directory({
    ...data,
    cards: [card],
    measurements: [
      { ...m, id: 'latest', created_at: '2026-05-10T06:00:00Z' },
      { ...m, id: 'first' },
      { ...m, id: 'older', measured_on: '2025-05-09', created_at: '2026-05-11T06:00:00Z' },
    ],
  })
  assert.equal(list.length, 1)
  assert.equal(list[0].latest?.id, 'latest')
  assert.equal(list[0].name, 'Updated')
  assert.equal(list[0].history.length, 2)
})
test('preserves new uploads and maps imported images and legacy names consistently', () => {
  assert.equal(
    photo({ image: 'https://example.invalid/migrated_123_blouse.webp' }),
    '/images/laado/blouse.webp',
  )
  assert.equal(photo({ image: '/upload-123.webp' }), '/upload-123.webp')
  assert.equal(group('Jumpsuit'), 'Western wear')
  assert.equal(servicePath('Lehanga Choli'), '/stitching/lehenga-choli-gurugram')
  assert.equal(servicePath('Suit with Plazo'), '/stitching/palazzo-suit-gurugram')
  assert.equal(servicePath('Jutti'), null)
})
