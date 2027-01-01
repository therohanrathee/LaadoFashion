import { fetchWomensCatalog } from '@/app/actions/catalog'
import { llmsIndex, textResponse } from '@/lib/discovery'

export const dynamic = 'force-static'
export const revalidate = 600

export async function GET() {
  return textResponse(llmsIndex(await fetchWomensCatalog(true)))
}
