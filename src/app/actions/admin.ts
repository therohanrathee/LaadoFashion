'use server'
import { revalidatePath, updateTag } from 'next/cache'
import { adminDB, denied } from '@/lib/studio-server'
import { visitPath } from '@/lib/garments'
import { stages, leadStages, bulkStages, discounts } from '@/lib/studio'
import { notifyRunnerAssignment } from './notify'
import { uploadImage } from './upload'

function finish(error: { code?: string } | null, catalog = false) {
  if (error)
    return {
      error:
        error.code === '23505'
          ? 'This entry already exists.'
          : 'Could not save the change. Refresh and try again.',
    }
  if (catalog) {
    updateTag('public-garments')
    for (const path of [
      '/',
      '/rate-list',
      '/womens',
      visitPath,
      '/sitemap.xml',
      '/llms.txt',
      '/llms-full.txt',
    ])
      revalidatePath(path)
    revalidatePath('/stitching/[slug]', 'page')
    revalidatePath('/read/[...parts]', 'page')
  }
  revalidatePath('/dashboard')
  return { success: true }
}
export async function changeStatus(
  table: 'orders' | 'leads' | 'bulk_orders',
  id: string,
  previous: string,
  status: string,
) {
  const db = await adminDB()
  if (!db) return denied
  const options = { orders: stages, leads: leadStages, bulk_orders: bulkStages }
  if (!Object.hasOwn(options, table) || !Object.hasOwn(options[table], status))
    return { error: 'Choose a valid status.' }
  const { error } = await db
    .from(table)
    .update({ status })
    .eq('id', id)
    .eq('status', previous)
    .select('id')
    .single()
  return finish(error)
}
export async function assignOrderStaff(
  id: string,
  staff: string,
  type: 'runner' | 'tailor',
  previous: string | null,
) {
  const db = await adminDB()
  if (!db || !['runner', 'tailor'].includes(type)) return denied
  if (staff) {
    const { data } = await db
      .from('profiles')
      .select('id')
      .eq('id', staff)
      .eq('role', type)
      .eq('active', true)
      .maybeSingle()
    if (!data) return { error: 'Select an active ' + type + '.' }
  }
  const col = type + '_id'
  const q = db
    .from('orders')
    .update({ [col]: staff || null })
    .eq('id', id)
  const { error } = await (previous ? q.eq(col, previous) : q.is(col, null)).select('id').single()
  if (!error && type === 'runner' && staff) await notifyRunnerAssignment(staff).catch(() => {})
  return finish(error)
}
export async function toggleActive(
  table: 'catalog_items' | 'promo_codes',
  id: string,
  active: boolean,
) {
  const db = await adminDB()
  if (!db || !['catalog_items', 'promo_codes'].includes(table) || typeof active !== 'boolean')
    return denied
  const { error } = await db
    .from(table)
    .update({ is_active: !active })
    .eq('id', id)
    .eq('is_active', active)
    .select('id')
    .single()
  return finish(error, table === 'catalog_items')
}
const field = (f: FormData, k: string) => String(f.get(k) || '').trim()
const amount = (n: number) => Number.isFinite(n) && n >= 0 && n <= 99999999
export async function saveItem(id: string, form: FormData) {
  const db = await adminDB()
  if (!db) return denied
  const name = field(form, 'name'),
    category = field(form, 'category'),
    base_price = Number(field(form, 'base_price')),
    original_price = Number(field(form, 'original_price')) || null
  if (
    !name ||
    name.length > 100 ||
    !['Women', 'Jutti'].includes(category) ||
    !amount(base_price) ||
    !base_price ||
    (original_price && (!amount(original_price) || original_price < base_price))
  )
    return { error: 'Check the name and prices. The original price must cover the starting price.' }
  const file = form.get('imageFile')
  const values = { name, category, base_price, original_price, is_active: form.has('is_active') }
  let image_url: string | undefined
  if (file instanceof File && file.size) {
    const upload = await uploadImage(file)
    if (!upload.url) return { error: upload.error || 'Upload failed.' }
    image_url = upload.url
  }
  if (!id && !image_url) return { error: 'Select a photo.' }
  const q = db.from('catalog_items')
  const { error } = await (
    id ? q.update({ ...values, image_url }).eq('id', id) : q.insert({ ...values, image_url })
  )
    .select('id')
    .single()
  return finish(error, true)
}
export async function addExtra(id: string, form: FormData) {
  const db = await adminDB()
  if (!db) return denied
  const name = field(form, 'extra'),
    price = Number(field(form, 'price'))
  if (!name || name.length > 100 || !amount(price)) return { error: 'Check the add-on and price.' }
  const { error } = await db.from('addons').insert({ catalog_item_id: id, name, price })
  return finish(error)
}
export async function removeExtra(id: string) {
  const db = await adminDB()
  if (!db) return denied
  const { error } = await db.from('addons').delete().eq('id', id).select('id').single()
  return finish(error)
}
export async function createPromo(form: FormData) {
  const db = await adminDB()
  if (!db) return denied
  const code = field(form, 'code').toUpperCase(),
    discount_type = field(form, 'discount_type'),
    discount_value = Number(field(form, 'discount_value')),
    min_cart_value = Number(field(form, 'min_cart_value')),
    usage_limit = field(form, 'usage_limit') ? Number(field(form, 'usage_limit')) : null
  const start = field(form, 'starts_at'),
    end = field(form, 'expires_at')
  const starts_at = start ? start + 'T00:00:00+05:30' : new Date().toISOString(),
    expires_at = end ? end + 'T23:59:59+05:30' : null
  if (
    !/^[A-Z0-9_-]{2,40}$/.test(code) ||
    !Object.hasOwn(discounts, discount_type) ||
    !amount(discount_value) ||
    (!discount_type.startsWith('free_') && discount_value <= 0) ||
    (discount_type === 'percentage' && discount_value > 100) ||
    !amount(min_cart_value) ||
    (usage_limit !== null && (!Number.isInteger(usage_limit) || usage_limit < 1)) ||
    (expires_at && Date.parse(expires_at) <= Date.parse(starts_at))
  )
    return { error: 'Check the code, discount, usage limit and dates.' }
  const { error } = await db.from('promo_codes').insert({
    code,
    discount_type,
    discount_value,
    min_cart_value,
    usage_limit,
    starts_at,
    expires_at,
    one_time_per_user: form.has('one_time_per_user'),
    is_active: true,
  })
  return finish(error)
}
