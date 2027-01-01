import type { CatalogItem } from '@/app/actions/catalog'
export const groups = ['Blouses', 'Suits & kurtas', 'Lehengas', 'Western wear', 'Sarees & more']
export function group(name: string) {
  if (/blouse/i.test(name)) return groups[0]
  if (/leh[ae]nga/i.test(name)) return groups[2]
  if (/saree|petticoat/i.test(name)) return groups[4]
  if (/suit|kurta|anarkali/i.test(name) && !/two piece|jumpsuit/i.test(name)) return groups[1]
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
export function photo(item: Pick<CatalogItem, 'image'>) {
  const file = item.image?.split('/').pop()
  const key =
    file === 'upload-1788964488953-23226084.webp'
      ? 'kurta'
      : file?.match(/^migrated_\d+_([a-z0-9-]+)\.webp$/)?.[1]
  return key && !key.includes('jutti') ? '/images/laado/' + key + '.webp' : item.image
}

// Stable public paths for the services with an editorial guide. Keep database
// names unchanged in enquiries so existing orders and enquiries still match.
const paths: Record<string, string> = {
  'Anarkali Suit (12 Kaliyan)': 'anarkali-suit',
  Blazer: 'womens-blazer',
  Blouse: 'blouse',
  'Bridal Blouse': 'bridal-blouse',
  'Collar Kurta with Pajama': 'collar-kurta-pajama',
  'Co-ord Set': 'co-ord-set',
  Gown: 'gown',
  Jumpsuit: 'jumpsuit',
  'Lehenga Choli': 'lehenga-choli',
  Lehenga: 'lehenga',
  'Lehenga Semi Stitched': 'semi-stitched-lehenga',
  'Padded Blouse': 'padded-blouse',
  Petticoat: 'petticoat',
  'Ready-to-wear Saree': 'ready-to-wear-saree',
  'Saree Fall Piko': 'saree-fall-pico',
  Shirt: 'womens-shirt',
  Skirt: 'skirt',
  'Suit with Cigarette Pants': 'suit-with-cigarette-pants',
  'Suit with Palazzo': 'palazzo-suit',
  'Suit with Salwar': 'salwar-suit',
  Trouser: 'womens-trousers',
  'Two Piece Suit': 'womens-two-piece-suit',
  'Western Dress': 'western-dress',
}
const guideNames = new Map(Object.entries(paths).map(([name, key]) => [name.toLowerCase(), key]))
export const guideKey = (name: string) => guideNames.get(label(name).trim().toLowerCase()) || ''
export const servicePath = (name: string) =>
  guideKey(name) ? '/stitching/' + guideKey(name) + '-gurugram' : null
export const visitPath = '/doorstep-tailoring-gurugram'
