'use server'

import { createClient } from '@/lib/supabase/server'
export async function savePushSubscription(subscription: {
  endpoint?: string
  keys?: Record<string, string>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const { data: staff } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .eq('active', true)
    .in('role', ['admin', 'runner'])
    .maybeSingle()
  if (!staff) return { success: false }

  // Extract endpoints and keys
  const endpoint = subscription.endpoint
  const p256dh = subscription.keys?.p256dh
  const auth = subscription.keys?.auth

  if (!endpoint || !p256dh || !auth) {
    return { success: false, error: 'Invalid subscription object' }
  }

  // Create an admin client to bypass RLS for this internal operation
  const { createClient: createAdminClient } = await import('@supabase/supabase-js')
  const adminAuthClient = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const { error } = await adminAuthClient
    .from('push_subscriptions')
    .upsert({ user_id: user.id, endpoint, p256dh, auth }, { onConflict: 'endpoint' })
  return { success: !error }
}
