import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  if (path.startsWith('/read/')) return new NextResponse(null, { status: 404 })
  if (
    path.startsWith('/stitching/') ||
    /^\/[a-z0-9-]+\.md$/.test(path) ||
    [
      '/',
      '/doorstep-tailoring-gurugram',
      '/sw.js',
      '/robots.txt',
      '/llms.txt',
      '/llms-full.txt',
      '/sitemap.xml',
      '/privacy-policy',
      '/terms-and-conditions',
      '/manifest.webmanifest',
      '/womens',
      '/track',
      '/bulk-order',
      '/rate-list',
    ].includes(path)
  )
    return NextResponse.next()

  let supabaseResponse = NextResponse.next({
    request,
  })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        )
      },
    },
  })

  // Refresh the session if it exists
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isPublicRoute = ['/login', '/auth', '/order'].some(
    (route) => path === route || path.startsWith(route + '/'),
  )

  // Redirect to login if accessing a protected route without being authenticated
  if (!user && !isPublicRoute) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = '/login'
    return NextResponse.redirect(redirectUrl)
  }

  // Redirect logged-in users away from the login page to their respective portals
  if (user && path === '/login') {
    // For now, redirect to /dashboard.
    // Later we can fetch the user's role and redirect to /admin, /runner, etc.
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = '/dashboard'
    return NextResponse.redirect(redirectUrl)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images, icons (public folder assets)
     */
    '/((?!_vercel/insights/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2)$).*)',
  ],
}
