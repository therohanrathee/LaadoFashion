import type { Metadata, Viewport } from 'next'
import './globals.css'
import './store.css'
import { siteUrl, phones, address } from '@/lib/site'
import { EnquiryProvider } from '@/context/EnquiryContext'
import EnquiryDrawer from '@/components/ui/EnquiryDrawer'

import { Analytics } from '@vercel/analytics/next'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fffcf7' },
    { media: '(prefers-color-scheme: dark)', color: '#091824' },
  ],
}

const title = "Laado Fashion & Boutique | Women's Tailoring in Gurugram"
const description =
  'Custom stitching for blouses, salwar suits, Anarkalis, lehengas and dresses. Book home measurements, fabric pickup and delivery in Gurugram.'
const previewImage = '/images/laado/share.jpg'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: '%s | Laado Fashion & Boutique Gurugram',
    default: title,
  },
  description,
  keywords: [
    'Laado Fashion & Boutique',
    'ladies tailor in Gurugram',
    "women's tailoring in Gurgaon",
    'doorstep tailoring in Gurugram',
    'blouse stitching near me',
    'bridal blouse stitching',
    'salwar suit stitching',
    'Anarkali suit stitching',
    'lehenga stitching',
    'western dress stitching',
  ],

  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: 'Laado Fashion & Boutique',
    images: [
      {
        url: previewImage,
        width: 1200,
        height: 630,
        alt: 'Laado Fashion & Boutique',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [previewImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // JSON-LD Structured Data for LocalBusiness
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Laado Fashion & Boutique',
    image: siteUrl + previewImage,
    '@id': siteUrl,
    url: siteUrl,
    telephone: phones.map((n) => n.replaceAll(' ', '')),
    priceRange: '₹₹',
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.split(', Gurugram')[0],
      postalCode: '122006',
      addressLocality: 'Gurugram',
      addressRegion: 'Haryana',
      addressCountry: 'IN',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '09:00',
      closes: '20:00',
    },
    makesOffer: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Blouse Stitching',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Anarkali Suit Stitching',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Bridal Lehenga Stitching',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Doorstep Measurements',
        },
      },
    ],
  }

  return (
    <html lang="en" className="h-full antialiased overflow-x-hidden">
      <head>
        <script
          id="local-business-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col overflow-x-hidden">
        <EnquiryProvider>
          {children}
          <EnquiryDrawer />
        </EnquiryProvider>
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  )
}
