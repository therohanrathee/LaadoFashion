import 'server-only'
import { createClient } from './supabase/server'
import type { Studio, Fitting } from './studio'

type DB = Awaited<ReturnType<typeof createClient>>
export async function adminDB() {
  const db = await createClient()
  const {
    data: { user },
  } = await db.auth.getUser()
  if (!user) return null
  const { data } = await db
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .eq('role', 'admin')
    .eq('active', true)
    .maybeSingle()
  return data ? db : null
}
export const denied = { error: 'Active administrator access is required. Please sign in again.' }

// Page all source tables with a stable order, including when the API caps rows.
async function rows<T>(
  db: DB,
  table: string,
  columns: string,
  options: { client?: string; optional?: boolean; newest?: boolean } = {},
) {
  const all: T[] = []
  for (;;) {
    let query = db.from(table).select(columns, { count: 'exact' })
    if (table === 'catalog_items') query = query.in('category', ['Women', 'Jutti'])
    if (options.client)
      query = query.eq('client_id', options.client).order('measured_on', { ascending: false })
    if (options.newest) query = query.order('created_at', { ascending: false })
    const { data, error, count } = await query.order('id').range(all.length, all.length + 499)
    if (error) {
      if (options.optional && ['42P01', 'PGRST205'].includes(error.code)) return null
      throw new Error('Unable to load ' + table + ' (' + error.code + ')')
    }
    if (!data?.length) break
    all.push(...(data as T[]))
    if (count !== null && all.length >= count) break
  }
  return all
}
export async function loadStudio(db: DB): Promise<Studio> {
  const read = async <K extends keyof Omit<Studio, 'ready'>>(
    key: K,
    table: string,
    columns: string,
    newest = false,
  ) => {
    const result = await rows<Studio[K][number]>(db, table, columns, {
      newest,
      optional: key === 'cards' || key === 'measurements',
    })
    return result as Studio[K] | null
  }
  const [accounts, orders, leads, bulk, catalog, addons, promos, cards, measurements] =
    await Promise.all([
      read('accounts', 'profiles', 'id,full_name,phone,role,active,created_at'),
      read(
        'orders',
        'orders',
        'id,created_at,status,runner_id,tailor_id,customer_id,customer_name,customer_phone,customer_email,delivery_address,additional_remarks,total_amount,cart_items',
        true,
      ),
      read(
        'leads',
        'leads',
        'id,created_at,phone,name,status,requirements,interested_in,source_website',
        true,
      ),
      read('bulk', 'bulk_orders', 'id,created_at,name,contact_info,status,details', true),
      read(
        'catalog',
        'catalog_items',
        'id,name,image_url,base_price,original_price,category,is_active',
      ),
      read('addons', 'addons', 'id,catalog_item_id,name,price'),
      read(
        'promos',
        'promo_codes',
        'id,discount_value,discount_type,one_time_per_user,usage_limit,expires_at,starts_at,min_cart_value,code,is_active',
        true,
      ),
      read('cards', 'client_cards', 'id,name,phone,email,address,notes,created_at'),
      read('measurements', 'measurements', 'id,client_id,garment,measured_on,created_at'),
    ])
  if (!accounts || !orders || !leads || !bulk || !catalog || !addons || !promos)
    throw new Error('Could not load studio')
  return {
    accounts,
    orders,
    leads,
    bulk,
    catalog: catalog.sort((a, b) => a.name.localeCompare(b.name)),
    addons,
    promos,
    cards: cards || [],
    measurements: measurements || [],
    ready: !!cards && !!measurements,
  }
}
export const loadFittings = (db: DB, client: string) =>
  rows<Fitting>(
    db,
    'measurements',
    'id,client_id,created_at,measured_on,unit,garment,dimensions,notes',
    { client, newest: true },
  )
