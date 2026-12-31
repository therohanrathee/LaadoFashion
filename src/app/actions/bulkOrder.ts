'use server'

import { createClient } from '@supabase/supabase-js'
import { mobile } from '@/lib/site'
import { Resend } from 'resend'

// Initialize Supabase admin client (server-side only)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY)

export async function submitBulkOrder(formData: FormData) {
  try {
    const name = String(formData.get('name') || '').trim()
    const phone = mobile(String(formData.get('phone') || ''))
    const email = String(formData.get('email') || '').trim()
    const details = String(formData.get('details') || '').trim()
    const token = formData.get('cf-turnstile-response') as string

    if (!token) return { success: false, error: 'Please verify that you are human.' }

    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: token,
      }),
    })
    const verifyData = await verifyRes.json()
    if (!verifyData.success) {
      return { success: false, error: 'CAPTCHA verification failed.' }
    }

    if (
      !name ||
      !phone ||
      !details ||
      name.length > 90 ||
      details.length > 1800 ||
      email.length > 254 ||
      (email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))
    ) {
      return { success: false, error: 'Name, Phone, and Details are required.' }
    }

    const contactInfo = `Phone: ${phone}${email ? ` | Email: ${email}` : ''}`

    // 1. Save to Supabase
    const { error: dbError } = await supabase.from('bulk_orders').insert([
      {
        name,
        contact_info: contactInfo,
        details,
        status: 'pending',
      },
    ])

    if (dbError) {
      console.error('Supabase Error:', dbError)
      return { success: false, error: 'Failed to save order to database.' }
    }

    // 2. Send email notification via Resend
    try {
      const { error } = await resend.emails.send({
        from: 'Laado Boutique <orders@laadoboutique.in>',
        to: 'contact@laadoboutique.in',
        subject: 'New bulk stitching enquiry',
        replyTo: email || undefined,
        text: [name, contactInfo, details].join('\n\n'),
      })
      if (error) console.error('Resend error', error)
    } catch (emailError) {
      console.error('Resend Email Error:', emailError)
      // We don't fail the whole request if email fails, as it's saved in DB
    }

    return { success: true }
  } catch (err) {
    console.error('Action Error:', err)
    return { success: false, error: 'An unexpected error occurred.' }
  }
}
