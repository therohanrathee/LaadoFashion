import 'server-only'
import webpush from 'web-push'

webpush.setVapidDetails(
  'mailto:contact@laadoboutique.in',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!,
)

export async function notifyAdminsNewOrder(orderId: string) {
  const { createClient: createSupabaseClient } = await import('@supabase/supabase-js')
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
  const { data: admins } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('role', 'admin')
    .eq('active', true)

  if (admins && admins.length > 0) {
    const adminIds = admins.map((a) => a.id)
    await sendPushNotification(
      adminIds,
      'New Order Received! 🎉',
      `Order #${orderId.split('-')[0]} has just been placed.`,
      '/dashboard',
    )
  }
}

export async function notifyRunnerAssignment(runnerId: string) {
  await sendPushNotification(
    [runnerId],
    'New Order Assigned 📍',
    'You have a new order in your queue. Please check your tasks.',
    '/dashboard',
  )
}

export async function notifyAdminsNewLead() {
  const { createClient: createSupabaseClient } = await import('@supabase/supabase-js')
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
  const { data: admins } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('role', 'admin')
    .eq('active', true)

  if (admins && admins.length > 0) {
    const adminIds = admins.map((a) => a.id)
    await sendPushNotification(
      adminIds,
      'New Enquiry Received! 📝',
      'Open the studio to view the new enquiry.',
      '/dashboard',
    )
  }
}

async function sendPushNotification(
  userIds: string[],
  title: string,
  body: string,
  url: string = '/dashboard',
) {
  if (!userIds || userIds.length === 0) return { success: true }

  const { createClient: createAdminClient } = await import('@supabase/supabase-js')
  const adminAuthClient = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const { data: subscriptions } = await adminAuthClient
    .from('push_subscriptions')
    .select('*')
    .in('user_id', userIds)

  if (!subscriptions || subscriptions.length === 0) return { success: true }

  const payload = JSON.stringify({ title, body, url })

  const promises = subscriptions.map(async (sub) => {
    const pushSubscription = {
      endpoint: sub.endpoint,
      keys: {
        p256dh: sub.p256dh,
        auth: sub.auth,
      },
    }

    try {
      await webpush.sendNotification(pushSubscription, payload)
    } catch (error) {
      if (
        error instanceof Error &&
        'statusCode' in error &&
        [404, 410].includes(Number(error.statusCode))
      ) {
        await adminAuthClient.from('push_subscriptions').delete().eq('id', sub.id)
      }
    }
  })

  await Promise.all(promises)
  return { success: true }
}
