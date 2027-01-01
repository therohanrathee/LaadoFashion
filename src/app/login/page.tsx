import Image from 'next/image'
import Link from 'next/link'
import SignIn from './SignIn'
import '../dashboard/studio.css'

export const metadata = { title: 'Staff sign in', robots: { index: false, follow: false } }
export default function LoginPage() {
  return (
    <main className="studio login-page">
      <section className="panel login-panel">
        <div className="login-photo">
          <Image priority fill src="/images/laado/tailor.webp" alt="" unoptimized />
        </div>
        <div className="flow">
          <Link href="/" className="login-brand">
            <Image
              src="/images/laado/light.svg"
              width={178}
              height={56}
              alt="Laado Fashion & Boutique"
            />
          </Link>
          <div>
            <p className="eyebrow">Staff access</p>
            <h1>Studio sign in</h1>
          </div>
          <SignIn />
          <p className="muted">
            Here for your order?{' '}
            <Link href="/track" className="link">
              Check its status
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
