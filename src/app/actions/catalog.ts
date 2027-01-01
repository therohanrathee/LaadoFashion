'use server'

import { unstable_cache } from 'next/cache'
import { createClient as publicClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

export type CatalogCategory = 'Women' | 'Jutti'

export interface CatalogItem {
  id: string
  name: string
  basePrice: number
  originalPrice?: number
  image: string
  category: CatalogCategory
  isActive: boolean
}

export interface CatalogAddon {
  id: string
  name: string
  price: number
  isActive: boolean
  catalogItemId: string | null
}

// Never put the cookie-authenticated dashboard client in this shared cache.
const publicCatalog = unstable_cache(
  async (): Promise<CatalogItem[]> => {
    const supabase = publicClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    )
    const { data, error } = await supabase
      .from('catalog_items')
      .select('id, name, base_price, original_price, image_url, category, is_active')
      .eq('category', 'Women')
      .eq('is_active', true)
      // Older juttis were filed under Women.
      .not('name', 'ilike', '%jutti%')
      .order('name', { ascending: true })

    if (error || !data) throw new Error('Public catalogue unavailable')

    return data.map((item) => ({
      id: item.id,
      name: item.name,
      basePrice: item.base_price,
      originalPrice: item.original_price,
      image: item.image_url || '/images/laado/making.webp',
      category: item.category as CatalogCategory,
      isActive: item.is_active,
    }))
  },
  ['womens-catalog-v1'],
  { revalidate: 600, tags: ['public-garments'] },
)

export async function fetchWomensCatalog(strict = false) {
  try {
    return await publicCatalog()
  } catch (error) {
    if (strict) throw error
    return []
  }
}

export async function fetchAddons(): Promise<CatalogAddon[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('addons')
    .select('*')
    .order('name', { ascending: true })

  if (error || !data) return []

  return data.map((addon) => ({
    id: addon.id,
    name: addon.name,
    price: addon.price,
    isActive: addon.is_active,
    catalogItemId: addon.catalog_item_id || null,
  }))
}
