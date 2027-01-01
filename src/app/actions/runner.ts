'use server'

import { kMeansClustering } from '@/lib/clustering'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

import { adminDB, denied } from '@/lib/studio-server'
export async function reclusterOrders() {
  const supabase = await adminDB()
  if (!supabase) return denied

  // 1. Get all active runners
  const { data: runners, error: staffError } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'runner')
    .eq('active', true)

  if (staffError) return { error: 'Unable to load runners.' }
  if (!runners || runners.length === 0) return { error: 'No active runners available' }

  // 2. Get all open orders that need a runner
  // pending_measurement, stitching_complete, returned
  const { data: orders, error: readError } = await supabase
    .from('orders')
    .select('id, location_lat, location_lng, status')
    .in('status', ['pending_measurement', 'stitching_complete', 'returned'])
    .is('runner_id', null)

  if (readError) return { error: 'Unable to load orders.' }
  if (!orders || orders.length === 0)
    return { success: true, message: 'No unassigned orders to cluster' }

  const ordersToCluster = orders
    .filter((o) => o.location_lat != null && o.location_lng != null)
    .map((o) => ({
      id: o.id,
      lat: Number(o.location_lat),
      lng: Number(o.location_lng),
    }))

  // 3. Cluster
  if (!ordersToCluster.length)
    return { error: 'Assign manually. No unassigned orders have coordinates.' }
  const k = runners.length
  const clusters = kMeansClustering(ordersToCluster, k)

  // 4. Assign clusters to runners
  const { notifyRunnerAssignment } = await import('./notify')

  for (let i = 0; i < k; i++) {
    const runnerId = runners[i].id
    const cluster = clusters[i]

    if (cluster && cluster.length > 0) {
      const orderIds = cluster.map((c) => c.id)

      // Update orders in DB
      const { error, data: assigned } = await supabase
        .from('orders')
        .update({ runner_id: runnerId })
        .in('id', orderIds)
        .is('runner_id', null)
        .in('status', ['pending_measurement', 'stitching_complete', 'returned'])
        .select('id')
      if (error) {
        revalidatePath('/dashboard')
        return { error: 'Could not complete assignments. Please check the order list.' }
      }

      if (assigned?.length) await notifyRunnerAssignment(runnerId).catch(console.error)
    }
  }

  revalidatePath('/dashboard')

  return { success: true }
}

export async function updateOrderStatus(orderId: string, newStatus: string) {
  const supabase = await createClient() // Uses current authenticated user (runner)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId)

  if (error) return { error: error.message }

  // Log task
  await supabase.from('task_logs').insert({
    employee_id: user.id,
    order_id: orderId,
    action: `updated_status_to_${newStatus}`,
  })

  revalidatePath('/dashboard')
  return { success: true }
}
