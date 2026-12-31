import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'

export const metadata = {
  alternates: { canonical: '/terms-and-conditions' },
  title: 'Terms & Conditions',
  description: 'Terms and Conditions for Laado Fashion & Boutique in Gurugram.',
}

export default function TermsAndConditions() {
  return (
    <div>
      <Navbar />
      <main className="store policy">
        <h1>Terms & Conditions</h1>

        <div>
          <p>
            Welcome to Laado Fashion & Boutique. By using our services, you agree to the following terms
            and conditions.
          </p>

          <h2>1. Our Services</h2>
          <p>
            We provide custom tailoring, boutique stitching, and doorstep measurement services primarily
            in Gurugram, Haryana.
          </p>

          <h2>2. Pricing & Payments</h2>
          <p>
            The prices shown on our website and Rate List are starting/indicative prices. The final price
            depends on the exact design, fabric, and complexity of the stitching required. An advance
            payment may be required before the cutting and stitching process begins.
          </p>

          <h2>3. Alterations</h2>
          <p>
            We strive for the perfect fit. If your custom outfit does not fit as expected upon delivery,
            we will provide minor alterations to ensure it fits perfectly, provided the issue is raised
            within a reasonable timeframe after delivery.
          </p>

          <h2>4. Cancellations & Refunds</h2>
          <p>
            Because custom clothing is stitched exactly to your specific body measurements and design
            requests, <strong>we cannot offer refunds</strong> once the fabric has been cut and the
            stitching process has started. Orders cannot be cancelled once production has begun.
          </p>

          <h2>5. Home Visits</h2>
          <p>
            Our doorstep measurement services are subject to the availability of our master tailors and
            are limited to specific service areas within Gurugram.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
