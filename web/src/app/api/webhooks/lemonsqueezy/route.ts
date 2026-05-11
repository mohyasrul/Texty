import { NextRequest, NextResponse } from 'next/server'
import { createHmac } from 'crypto'
import { getServiceRoleClient } from '@/lib/supabase/server'
import { generateLicenseKey } from '@/lib/license'
import { sendLicenseEmail } from '@/lib/email/license'

export const dynamic = 'force-dynamic'

// Verify LemonSqueezy webhook signature
function verifySignature(payload: string, signature: string, secret: string): boolean {
  const hmac = createHmac('sha256', secret)
  hmac.update(payload)
  const digest = hmac.digest('hex')
  
  // Timing-safe comparison
  if (signature.length !== digest.length) return false
  
  let result = 0
  for (let i = 0; i < signature.length; i++) {
    result |= signature.charCodeAt(i) ^ digest.charCodeAt(i)
  }
  
  return result === 0
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text()
    const signature = request.headers.get('x-signature')
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET

    if (!secret) {
      console.error('LEMONSQUEEZY_WEBHOOK_SECRET not configured')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    if (!signature) {
      console.error('Missing x-signature header')
      return NextResponse.json({ error: 'Missing signature' }, { status: 401 })
    }

    // Verify signature
    if (!verifySignature(rawBody, signature, secret)) {
      console.error('Invalid webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload = JSON.parse(rawBody)
    const eventName = payload.meta?.event_name

    console.log('LemonSqueezy webhook received:', eventName)

    const supabase = getServiceRoleClient()

    switch (eventName) {
      case 'order_created': {
        const customerEmail = payload.data?.attributes?.user_email
        const orderId = payload.data?.attributes?.identifier || payload.data?.id
        const total = payload.data?.attributes?.total
        const currency = payload.data?.attributes?.currency
        const customerId = payload.data?.attributes?.customer_id

        if (!customerEmail || !orderId) {
          console.error('Missing required order data')
          return NextResponse.json({ ok: true }) // Return 200 to prevent retry
        }

        // Upsert user
        const { data: user, error: userError } = await supabase
          .from('users')
          .upsert({ email: customerEmail }, { onConflict: 'email' })
          .select()
          .single()

        if (userError || !user) {
          console.error('Failed to upsert user:', userError)
          return NextResponse.json({ ok: true })
        }

        // Generate license key
        const licenseKey = generateLicenseKey()

        // Insert license
        const { data: license, error: licenseError } = await supabase
          .from('licenses')
          .insert({
            user_id: user.id,
            key: licenseKey,
            tier: 'lifetime',
            status: 'active',
            gateway: 'lemonsqueezy',
            gateway_customer_id: customerId?.toString(),
            email: customerEmail,
            activated_at: new Date().toISOString()
          })
          .select()
          .single()

        if (licenseError || !license) {
          console.error('Failed to insert license:', licenseError)
          return NextResponse.json({ ok: true })
        }

        // Insert payment record
        await supabase.from('payments').insert({
          license_id: license.id,
          gateway: 'lemonsqueezy',
          gateway_payment_id: orderId.toString(),
          amount: total || 0,
          currency: currency || 'USD',
          status: 'paid',
          raw_payload: payload
        })

        // Send email
        try {
          await sendLicenseEmail({
            to: customerEmail,
            key: licenseKey,
            lang: 'en' // Default to English, can be enhanced with locale detection
          })
          console.log('License email sent to:', customerEmail)
        } catch (emailError) {
          console.error('Failed to send license email:', emailError)
          // Don't fail the webhook if email fails
        }

        break
      }

      case 'subscription_payment_success': {
        const subscriptionId = payload.data?.attributes?.subscription_id
        
        if (!subscriptionId) {
          console.error('Missing subscription_id')
          return NextResponse.json({ ok: true })
        }

        // Extend expires_at for sync tier (add 1 month/year based on billing cycle)
        const { error: updateError } = await supabase
          .from('licenses')
          .update({
            expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // +1 year
            status: 'active'
          })
          .eq('gateway_subscription_id', subscriptionId.toString())
          .eq('tier', 'sync')

        if (updateError) {
          console.error('Failed to extend subscription:', updateError)
        }

        break
      }

      case 'subscription_cancelled':
      case 'order_refunded': {
        const orderId = payload.data?.attributes?.identifier || payload.data?.attributes?.order_id || payload.data?.id

        if (!orderId) {
          console.error('Missing order/subscription ID for cancellation/refund')
          return NextResponse.json({ ok: true })
        }

        // Find license by gateway_payment_id and set status to refunded
        const { error: refundError } = await supabase
          .from('licenses')
          .update({ status: 'refunded' })
          .eq('id', supabase.rpc('get_license_by_payment', { payment_id: orderId.toString() }))

        // Alternative: find via payments table join
        const { data: payment } = await supabase
          .from('payments')
          .select('license_id')
          .eq('gateway_payment_id', orderId.toString())
          .single()

        if (payment) {
          await supabase
            .from('licenses')
            .update({ status: 'refunded' })
            .eq('id', payment.license_id)
        }

        if (refundError) {
          console.error('Failed to mark license as refunded:', refundError)
        }

        break
      }

      default:
        console.log('Unhandled event:', eventName)
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    // Always return 200 to prevent LemonSqueezy from retrying
    return NextResponse.json({ ok: true })
  }
}
