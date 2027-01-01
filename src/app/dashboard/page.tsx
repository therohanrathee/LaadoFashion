import { createClient } from '@/lib/supabase/server'
import { loadStudio } from '@/lib/studio-server'
import { redirect } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import RunnerPortal from './RunnerPortal'
import AdminPortal from './AdminPortal'
import NotificationManager from '@/components/admin/NotificationManager'
import './studio.css'

export const metadata = { title: 'Studio dashboard', robots: { index: false, follow: false } }
export default async function DashboardPage() {
  const db = await createClient()
  const {
    data: { user },
  } = await db.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await db
    .from('profiles')
    .select('full_name,role,active')
    .eq('id', user.id)
    .single()
  if (profile?.active && profile.role === 'admin') {
    const data = await loadStudio(db)
    return <AdminPortal data={data} name={profile.full_name} userId={user.id} />
  }
  const runner = profile?.active && profile?.role === 'runner'
  const { data } = runner
    ? await db
        .from('orders')
        .select(
          'id,status,delivery_address,total_amount,customer_name,customer_phone,cart_items,location_lat,location_lng',
        )
        .eq('runner_id', user.id)
        .neq('status', 'delivered')
    : { data: null }
  return (
    <div className="studio">
      <header className="bar">
        <strong>Laado Fashion &amp; Boutique</strong>
        <span>{profile?.full_name}</span>
        <form action={logout}>
          <button className="secondary">Sign out</button>
        </form>
      </header>
      <main className="workspace">
        {runner && <NotificationManager userId={user.id} />}
        {!profile?.active ? (
          <p>This account is unavailable. Please contact the boutique.</p>
        ) : runner ? (
          <RunnerPortal
            orders={(data || []).map((o) => ({
              ...o,
              address: o.delivery_address,
              customer: { full_name: o.customer_name, phone: o.customer_phone },
            }))}
          />
        ) : (
          <h1>{profile.role === 'tailor' ? 'Tailor' : 'Customer'} portal</h1>
        )}
      </main>
    </div>
  )
}
