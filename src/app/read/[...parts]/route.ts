import { fetchWomensCatalog } from '@/app/actions/catalog'
import { mainPages, markdownPath, servicePages } from '@/lib/public-pages'
import { markdownPage, textResponse } from '@/lib/discovery'

export const dynamic = 'force-static'
export const revalidate = 600

export async function generateStaticParams() {
  const pages = [...mainPages, ...servicePages(await fetchWomensCatalog(true))]
  return pages.map((page) => ({ parts: markdownPath(page.path).slice(1).split('/') }))
}

// Next.js rewrites map the public .md URLs to this handler. Never fetch arbitrary
// pages or accept an external URL or a user-supplied database query.
export async function GET(_request: Request, { params }: { params: Promise<{ parts: string[] }> }) {
  const { parts } = await params
  const file = '/' + parts.join('/')
  const path = file === '/index.md' ? '/' : file.slice(0, -3)
  if (markdownPath(path) !== file) return new Response(null, { status: 404 })
  const body = markdownPage(path, await fetchWomensCatalog(true))
  return body ? textResponse(body, path) : new Response(null, { status: 404 })
}
