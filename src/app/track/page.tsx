import Navbar from '@/components/home/Navbar'
import Footer from '@/components/home/Footer'
import { createClient } from '@supabase/supabase-js'
export const metadata = {
  title: 'Track your order',
  robots: { index: false },
  alternates: { canonical: '/track' },
  referrer: 'no-referrer' as const,
}
const steps = new Map(
  Object.entries({
    pending_measurement: 'Awaiting measurements',
    measurement_in_progress: 'Taking measurements',
    fabric_received: 'Fabric received',
    in_stitching: 'Stitching in progress',
    stitching_complete: 'Stitching complete',
    out_for_delivery: 'Out for delivery',
    delivered: 'Delivered',
  }),
)
async function statusFor(id: string) {
  if (!id) return ''
  if (!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id)) return 'missing'
  // Public tracking never sends an order record or a privileged key to the browser.
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )
  const { data, error } = await db.from('orders').select('status').eq('id', id).maybeSingle()
  return error ? 'offline' : data?.status || 'missing'
}
export default async function TrackPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams
  const query = typeof id === 'string' ? id.trim() : ''
  const status = await statusFor(query)
  return (
    <>
      <Navbar />
      <main className="store">
        <div className="wrap narrow section">
          <div className="heading">
            <p className="kicker">Order status</p>
            <h1>Track your order</h1>
            <p>Enter the full order ID from your confirmation email.</p>
          </div>
          <div className="tracker">
            <form className="request" action="/track" method="get">
              <label>
                Tracking ID
                <input required name="id" maxLength={40} defaultValue={query} />
              </label>
              <button className="btn">Track order</button>
            </form>
            <div role="status">
              {status &&
                (steps.has(status) ? (
                  <ol>
                    {Array.from(steps).map(([id, text]) => (
                      <li key={id} aria-current={id === status ? 'step' : undefined}>
                        {text}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p>
                    {status === 'missing'
                      ? 'No match. Check your tracking ID.'
                      : status === 'returned'
                        ? 'Order returned. Please contact the boutique.'
                        : 'Please call us for an update.'}
                  </p>
                ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
