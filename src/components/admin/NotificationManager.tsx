'use client'
import { Bell, BellRing } from 'lucide-react'
import { useEffect, useState } from 'react'
import { savePushSubscription } from '@/app/actions/push'

async function subscribe() {
  await navigator.serviceWorker.register('/sw.js')
  const registration = await navigator.serviceWorker.ready
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
  const sub =
    (await registration.pushManager.getSubscription()) ||
    (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }))
  return (await savePushSubscription(sub.toJSON())).success
}
export default function NotificationManager({ userId }: { userId: string }) {
  const [status, setStatus] = useState('Enable alerts')
  useEffect(() => {
    if (
      'Notification' in window &&
      Notification.permission === 'granted' &&
      'PushManager' in window
    )
      subscribe()
        .then((ok) => setStatus(ok ? 'Alerts on' : 'Retry alerts'))
        .catch(() => setStatus('Retry alerts'))
  }, [userId])
  return (
    <button
      className="secondary"
      disabled={status === 'Alerts on' || status === 'Connecting…'}
      onClick={async () => {
        if (
          !('PushManager' in window) ||
          !('Notification' in window) ||
          !('serviceWorker' in navigator)
        ) {
          setStatus('Alerts unavailable')
          return
        }
        try {
          if ((await Notification.requestPermission()) !== 'granted') {
            setStatus('Allow in browser')
            return
          }
          setStatus('Connecting…')
          setStatus((await subscribe()) ? 'Alerts on' : 'Retry alerts')
        } catch {
          setStatus('Retry alerts')
        }
      }}
    >
      {status === 'Alerts on' ? <BellRing /> : <Bell />}
      {status}
    </button>
  )
}
