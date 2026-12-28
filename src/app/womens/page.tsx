import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import { fetchWomensCatalog } from '@/app/actions/catalog'
import SplitBookButton from '@/components/ui/SplitBookButton'
import ProductCard from '@/components/cart/ProductCard'

export const metadata = {
  title: "Women's Tailoring & Stitching",
  description: "Browse blouse, suit, lehenga and dress stitching prices. Request a home measurement in Gurugram with Laado Fashion & Boutique.",
  alternates: { canonical: '/womens' },
}

export default async function WomensCollectionPage() {
  const womensCatalog = await fetchWomensCatalog()

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-grow pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-[#E91E63] text-sm font-semibold uppercase tracking-[0.2em]">Boutique Stitching Near You</span>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#1a1a1a] dark:text-white mt-4 mb-4">
              Women&apos;s Tailoring in Gurugram
            </h1>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto text-lg leading-relaxed">
              Choose a blouse, suit, lehenga or dress and tell us how you want it stitched. We take your measurements and collect your fabric at home.
            </p>
          </div>

          {/* Standard CSS Grid instead of buggy CSS Columns */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {womensCatalog.map((item) => (
              <div key={item.id} className="w-full">
                <ProductCard item={item} />
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center">
            <SplitBookButton 
              defaultText="Start Your Order"
              className="bg-[#E91E63] text-white font-bold text-sm uppercase tracking-wider px-10 py-4 rounded-lg hover:bg-[#C2185B] transition-colors shadow-md whitespace-nowrap"
              splitClassName="px-6 py-3 text-sm"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
          

