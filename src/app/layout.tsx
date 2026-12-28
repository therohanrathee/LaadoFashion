import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/site";
import { EnquiryProvider } from "@/context/EnquiryContext";
import EnquiryDrawer from "@/components/ui/EnquiryDrawer";
import Script from "next/script";
import { Analytics } from '@vercel/analytics/next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

const title = "Laado Fashion & Boutique | Women's Tailoring in Gurugram";
const description = "Custom stitching for blouses, salwar suits, Anarkalis, lehengas and dresses. Book home measurements, fabric pickup and delivery in Gurugram.";
const previewImage = '/images/google_ads_womens_landscape.jpg';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: "%s | Laado Fashion & Boutique Gurugram",
    default: title,
  },
  description,
  keywords: [
    "Laado Fashion & Boutique", "ladies tailor in Gurugram", "women's tailoring in Gurgaon",
    "doorstep tailoring in Gurugram", "blouse stitching near me", "bridal blouse stitching",
    "salwar suit stitching", "Anarkali suit stitching", "lehenga stitching", "western dress stitching",
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: 'Laado Fashion & Boutique',
    images: [
      {
        url: previewImage,
        width: 1376,
        height: 768,
        alt: 'Bridal lehenga fitting at Laado Fashion & Boutique',
      }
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  // JSON-LD Structured Data for LocalBusiness
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Tailor",
    "name": "Laado Fashion & Boutique",
    "image": siteUrl + previewImage,
    "@id": siteUrl,
    "url": siteUrl,
    "telephone": "+919716299990",
    "priceRange": "₹₹",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Gurugram",
      "addressRegion": "Haryana",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 28.494207,
      "longitude": 77.025033
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      "opens": "09:00",
      "closes": "20:00"
    },
    "sameAs": [
      "https://www.instagram.com/laadofashion", // placeholders
      "https://www.facebook.com/laadofashion"
    ],
    "makesOffer": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Blouse Stitching"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Anarkali Suit Stitching"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Bridal Lehenga Stitching"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Doorstep Measurements"
        }
      }
    ]
  };

  return (
    <html lang="en" className="h-full antialiased overflow-x-hidden">
      <head>
        <Script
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
        <Analytics />
      </body>
    </html>
  );
}
