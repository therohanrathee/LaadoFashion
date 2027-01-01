import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'

export const metadata = {
  alternates: { canonical: '/privacy-policy' },
  title: 'Privacy Policy',
  description: 'Privacy Policy for Laado Fashion & Boutique in Gurugram.',
}

export default function PrivacyPolicy() {
  return (
    <div>
      <Navbar />
      <main className="store policy">
        <h1>Privacy Policy</h1>

        <div>
          <p>
            At Laado Fashion & Boutique, we take your privacy seriously. This policy explains how we
            collect and use your information.
          </p>

          <h2>1. Information We Collect</h2>
          <p>
            When you enquire, book a fitting or place an order, we may record your name, phone
            number, email, address, garment choices, measurements and fitting preferences.
          </p>

          <h2>2. How We Use Your Information</h2>
          <p>
            The information we collect is used strictly to provide our tailoring services. We use it
            to call you back, discuss your tailoring needs, schedule home visits, and send you
            updates about the status of your order. We keep previous measurements and order details
            so we can refer to them at future fittings. Only active boutique administrators can
            access the digital measurement book.
          </p>

          <h2>3. Data Protection & Sharing</h2>
          <p>
            We value your trust and privacy. We <strong>never</strong> sell, rent, or share your
            phone number or personal details with any third-party marketing companies. Your data is
            kept secure and used only by the Laado Boutique team.
          </p>

          <h2>4. Contact Us</h2>
          <p>
            If you have any questions about this privacy policy, please contact us at our Ashok
            Vihar boutique in Gurugram, or call us at +91 97162 99990 or +91 70119 17290.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
