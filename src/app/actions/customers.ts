'use server'
import { adminDB, denied, loadFittings } from '@/lib/studio-server'
import { type Card, cleanName, contactId, templates, today } from '@/lib/studio'
import { mobile } from '@/lib/site'
import { revalidatePath } from 'next/cache'

function parseCard(input: Card) {
  const { id, name, phone, email, address, notes } = input
  if (![id, name, phone, email, address, notes].every((s) => typeof s === 'string')) return
  if (
    !id ||
    id.length > 300 ||
    !name.trim() ||
    name.length > 120 ||
    (phone && !mobile(phone)) ||
    email.length > 254 ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
    address.length > 1000 ||
    notes.length > 2000
  )
    return
  return {
    id,
    name: cleanName(name),
    phone: mobile(phone),
    email: email.trim(),
    address: address.trim(),
    notes: notes.trim(),
  }
}
export async function saveCustomer(input: Card, edit: boolean) {
  const db = await adminDB()
  if (!db) return denied
  const id = input.id || contactId(input.name, input.phone)
  const card = parseCard({ ...input, id })
  if (!card || (!input.id && !card.phone))
    return { error: 'Check the name, mobile number and email.' }
  const { id: key, ...fields } = card
  const mutation = edit
    ? db.from('client_cards').update(fields).eq('id', key)
    : db.from('client_cards').insert(card)
  const { error } = await mutation.select('id').single()
  if (error)
    return {
      error:
        error.code === '23505'
          ? 'This customer already exists. Open their profile instead.'
          : 'Could not save this profile. Refresh and retry.',
    }
  revalidatePath('/dashboard')
  return { success: true, id }
}
export async function getFittings(id: string) {
  const db = await adminDB()
  if (!db) return denied
  if (!id || id.length > 300) return { error: 'Select a customer.' }
  try {
    return { fittings: (await loadFittings(db, id)) || [] }
  } catch {
    return { error: 'Unable to load measurements. Please retry.' }
  }
}
export async function saveFitting(input: Card, saved: boolean, form: FormData) {
  const db = await adminDB()
  if (!db) return denied
  const card = parseCard(input)
  if (!card) return { error: 'Please check and save the contact details first.' }
  const garment = String(form.get('garment')),
    measured_on = String(form.get('measured_on')),
    unit = String(form.get('unit')),
    notes = String(form.get('notes') || '').trim()
  if (
    !Object.hasOwn(templates, garment) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(measured_on) ||
    measured_on > today() ||
    measured_on < '1900-01-01' ||
    !['in', 'cm'].includes(unit) ||
    notes.length > 2000
  )
    return { error: 'Check the garment, date and unit.' }
  const dimensions: Record<string, number> = {}
  for (const field of templates[garment]) {
    const raw = String(form.get(field) || '').trim()
    if (!raw) continue
    const n = Number(raw)
    if (!Number.isFinite(n) || n <= 0 || n > (unit === 'cm' ? 500 : 196))
      return { error: 'Check the value for ' + field + '.' }
    dimensions[field] = n
  }
  if (!Object.keys(dimensions).length) return { error: 'Enter at least one measurement.' }
  if (!saved) {
    const { error } = await db
      .from('client_cards')
      .upsert(card, { onConflict: 'id', ignoreDuplicates: true })
    if (error) return { error: 'Please save or check the customer profile first.' }
  }
  const { error } = await db
    .from('measurements')
    .insert({ client_id: card.id, garment, measured_on, unit, dimensions, notes })
  if (error) return { error: 'Could not save the measurements. Check the date and try again.' }
  revalidatePath('/dashboard')
  return { success: true }
}
