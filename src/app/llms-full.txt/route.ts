import { fetchWomensCatalog } from '@/app/actions/catalog'
import { fullGuide, textResponse } from '@/lib/discovery'

export const dynamic = 'force-static'
export const revalidate = 600

export async function GET() {
  return textResponse(fullGuide(await fetchWomensCatalog(true)))
}
