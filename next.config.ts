import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Use internal rewrites so the same cached document is served to all readers.
  // Restrict .md aliases to public pages and route them before the HTML slug.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/:page(index|womens|rate-list|bulk-order|doorstep-tailoring-gurugram)\\.md',
          destination: '/read/:page.md',
        },
        { source: '/stitching/:slug([a-z0-9-]+)\\.md', destination: '/read/stitching/:slug.md' },
      ],
    }
  },
  async redirects() {
    return [
      {
        source: '/mens',
        destination: '/womens',
        permanent: true,
      },
      {
        source: '/admin',
        destination: '/dashboard',
        permanent: true,
      },
    ]
  },
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'sujoujnjokslgmytlrok.supabase.co',
      },
    ],
  },
}

export default nextConfig
