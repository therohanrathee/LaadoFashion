'use client'
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { loginWithPassword } from '@/app/actions/auth'
import { useRouter } from 'next/navigation'

export default function SignIn() {
  const router = useRouter()
  const [loading, start] = useState(false),
    [error, warn] = useState('')
  return (
    <form
      className="flow"
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        start(true)
        warn('')
        try {
          const result = await loginWithPassword(
            String(data.get('email')).trim(),
            String(data.get('password')),
          )
          if (result.error) {
            warn(result.error)
            start(false)
          } else router.replace('/dashboard')
        } catch {
          warn('Could not connect. Please try again.')
          start(false)
        }
      }}
    >
      <label>
        Email address
        <input type="email" autoComplete="username" name="email" required />
      </label>
      <label>
        Password
        <input type="password" autoComplete="current-password" name="password" required />
      </label>
      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={loading}>
        {loading ? 'Signing in…' : 'Sign in'} <ArrowRight />
      </button>
    </form>
  )
}
