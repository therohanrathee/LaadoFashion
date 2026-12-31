import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Laado Fashion & Boutique',
    short_name: 'Laado Fashion',
    description: "Women's tailoring with home measurements and delivery in Gurugram.",
    start_url: '/',
    display: 'standalone',
    background_color: '#fffcf7',
    theme_color: '#08253b',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
