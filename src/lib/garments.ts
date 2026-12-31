import type { CatalogItem } from '@/app/actions/catalog'
export const groups = ['Blouses', 'Suits & kurtas', 'Lehengas', 'Western wear', 'Sarees & more']
export function group(name: string) {
  if (/blouse/i.test(name)) return groups[0]
  if (/leh[ae]nga/i.test(name)) return groups[2]
  if (/saree|petticoat/i.test(name)) return groups[4]
  if (/suit|kurta|anarkali/i.test(name) && !/two piece/i.test(name)) return groups[1]
  return groups[3]
}
export const label = (name: string) =>
  name
    .replace('Lehanga', 'Lehenga')
    .replace('Plazo', 'Palazzo')
    .replace('Cord set', 'Co-ord Set')
    .replace('RTW Saree', 'Ready-to-wear Saree')
export const price = (value: number) => '₹' + value.toLocaleString('en-IN')
export const filterLink = (category: string) => '/womens?category=' + encodeURIComponent(category)

// Use local editorial photos only for the original imports. New admin uploads take priority.
export function photo(item: CatalogItem) {
  const file = item.image?.split('/').pop()
  const key =
    file === 'upload-1788964488953-23226084.webp'
      ? 'kurta'
      : file?.match(/^migrated_\d+_([a-z0-9-]+)\.webp$/)?.[1]
  return key ? '/images/laado/' + key + '.webp' : item.image
}
