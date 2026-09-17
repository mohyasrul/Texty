import { NextRequest, NextResponse } from 'next/server'
import { createHmac, timingSafeEqual } from 'crypto'
import { getServiceRoleClient } from '@/lib/supabase/server'
import { generateLicenseKey, hashLicenseKey, getKeyPrefix } from '@/lib/license'
import { sendLicenseEmail } from '@/lib/email/license'
import { checkRateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

// Verify LemonSqueezy webhook signature
function verifySignature(payload: string, signature: string, secret: string): boolean {
  const hmac = createHmac('sha256', secret)
  hmac.update(payload)
  const digest = hmac.digest('hex')
  
  // Timing-safe comparison using Node.js crypto.timingSafeEqual
  const sigBuffer = Buffer.from(signature, 'hex')
  const digestBuffer = Buffer.from(digest, 'hex')
  
  if (sigBuffer.length !== digestBuffer.length) return false
  
  try {
    return timingSafeEqual(sigBuffer, digestBuffer)
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: max 20 requests per minute per IP
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    const rateLimit = await checkRateLimit(`webhook:${ip}`, { maxRequests: 20, windowMs: 60000 })
    
    if (!rateLimit.allowed) {
      console.warn(`Texty: Rate limit exceeded for IP ${ip}`)
      return NextResponse.json(
        { error: 'Too many requests' },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': '20',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString()
          }
        }
      )
    }

    const rawBody = await request.text()
    const signature = request.headers.get('x-signature')
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET

    if (!secret) {
      console.error('Texty: LEMONSQUEEZY_WEBHOOK_SECRET not configured')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    if (!signature) {
      console.error('Texty: Missing x-signature header')
      return NextResponse.json({ error: 'Missing signature' }, { status: 401 })
    }

    // Verify signature
    if (!verifySignature(rawBody, signature, secret)) {
      console.error('Texty: Invalid webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload = JSON.parse(rawBody)
    const eventName = payload.meta?.event_name

    console.log('Texty: LemonSqueezy webhook received:', eventName)

    const supabase = getServiceRoleClient()

    switch (eventName) {
      case 'order_created': {
        const customerEmail = payload.data?.attributes?.user_email
        const orderId = payload.data?.attributes?.identifier || payload.data?.id
        const total = payload.data?.attributes?.total
        const currency = payload.data?.attributes?.currency
        const customerId = payload.data?.attributes?.customer_id
        const variantId = payload.data?.attributes?.first_order_item?.variant_id?.toString()

        if (!customerEmail || !orderId) {
          console.error('Texty: Missing required order data')
          return NextResponse.json({ ok: true }) // Return 200 to prevent retry
        }

        // Determine tier based on product variant
        const LIFETIME_VARIANT = process.env.LEMONSQUEEZY_VARIANT_ID_LIFETIME
        const MONTHLY_VARIANT = process.env.LEMONSQUEEZY_VARIANT_ID_MONTHLY
        const SYNC_VARIANT = process.env.LEMONSQUEEZY_VARIANT_ID_SYNC

        let tier: 'lifetime' | 'pro' = 'lifetime'
        let expiresAt: string | null = null

        if (SYNC_VARIANT && variantId === SYNC_VARIANT) {
          tier = 'pro'
          expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // +1 year
        } else if (MONTHLY_VARIANT && variantId === MONTHLY_VARIANT) {
          tier = 'pro'
          expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // +30 days
        } else if (LIFETIME_VARIANT && variantId === LIFETIME_VARIANT) {
          tier = 'lifetime'
        } else {
          console.warn(`Texty: Unknown variant_id=${variantId}, defaulting to lifetime tier`)
        }

        // Upsert user
        const { data: user, error: userError } = await supabase
          .from('users')
          .upsert({ email: customerEmail }, { onConflict: 'email' })
          .select()
          .single()

        if (userError || !user) {
          console.error('Texty: Failed to upsert user:', userError)
          return NextResponse.json({ ok: true })
        }

        // Generate license key and hash
        const licenseKey = generateLicenseKey()
        const keyHash = await hashLicenseKey(licenseKey).catch(() => null)
        const keyPrefix = getKeyPrefix(licenseKey)

        // Insert license with determined tier (key_hash ONLY — no plaintext key stored)
        const { data: license, error: licenseError } = await supabase
          .from('licenses')
          .insert({
            user_id: user.id,
            key_hash: keyHash,
            key_prefix: keyPrefix,
            tier: tier,
            status: 'active',
            gateway: 'lemonsqueezy',
            gateway_customer_id: customerId?.toString(),
            email: customerEmail,
            activated_at: new Date().toISOString(),
            expires_at: expiresAt
          })
          .select()
          .single()

        if (licenseError || !license) {
          console.error('Texty: Failed to insert license:', licenseError)
          return NextResponse.json({ ok: true })
        }

        // Insert payment record (convert cents to dollars)
        await supabase.from('payments').insert({
          license_id: license.id,
          gateway: 'lemonsqueezy',
          gateway_payment_id: orderId.toString(),
          amount: total ? total / 100 : 0,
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
          console.log('Texty: License email sent to:', customerEmail)
        } catch (emailError) {
          console.error('Texty: Failed to send license email:', emailError)
          // Don't fail the webhook if email fails
        }

        break
      }

      case 'subscription_created': {
        const customerEmail = payload.data?.attributes?.user_email
        const subscriptionId = payload.data?.attributes?.subscription_id?.toString()
        const variantId = payload.data?.attributes?.variant_id?.toString()
        const customerId = payload.data?.attributes?.customer_id?.toString()

        if (!customerEmail || !subscriptionId) {
          console.error('Texty: Missing subscription data')
          return NextResponse.json({ ok: true })
        }

        // Upsert user
        const { data: user, error: userError } = await supabase
          .from('users')
          .upsert({ email: customerEmail }, { onConflict: 'email' })
          .select()
          .single()

        if (userError || !user) {
          console.error('Texty: Failed to upsert user for subscription:', userError)
          return NextResponse.json({ ok: true })
        }

        // Generate license key and hash
        const licenseKey2 = generateLicenseKey()
        const keyHash2 = await hashLicenseKey(licenseKey2).catch(() => null)
        const keyPrefix2 = getKeyPrefix(licenseKey2)

        // Determine tier and expires_at
        const SYNC_VARIANT2 = process.env.LEMONSQUEEZY_VARIANT_ID_SYNC
        const tier2: 'lifetime' | 'pro' = 'pro'
        let expiresAt2: string | null = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // Default 30 days

        if (SYNC_VARIANT2 && variantId === SYNC_VARIANT2) {
          expiresAt2 = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // +1 year for sync
        }

        // Insert license (key_hash ONLY — no plaintext key stored)
        await supabase.from('licenses').insert({
          user_id: user.id,
          key_hash: keyHash2,
          key_prefix: keyPrefix2,
          tier: tier2,
          status: 'active',
          gateway: 'lemonsqueezy',
          gateway_customer_id: customerId,
          gateway_subscription_id: subscriptionId,
          email: customerEmail,
          activated_at: new Date().toISOString(),
          expires_at: expiresAt2
        })

        // Send email
        try {
          await sendLicenseEmail({
            to: customerEmail,
            key: licenseKey2,
            lang: 'en'
          })
        } catch (emailError) {
          console.error('Texty: Failed to send license email:', emailError)
        }
        break
      }

      case 'subscription_payment_success': {
        const subscriptionId = payload.data?.attributes?.subscription_id?.toString()

        if (!subscriptionId) {
          console.error('Texty: Missing subscription_id')
          return NextResponse.json({ ok: true })
        }

        // Extend expires_at by 1 year from now (or use renews_at if available)
        const renewsAt = payload.data?.attributes?.renews_at
        const newExpiresAt = renewsAt
          ? new Date(renewsAt).toISOString()
          : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()

        const { error: updateError } = await supabase
          .from('licenses')
          .update({
            expires_at: newExpiresAt,
            status: 'active'
          })
          .eq('gateway_subscription_id', subscriptionId)

        if (updateError) {
          console.error('Texty: Failed to extend subscription:', updateError)
        }

        break
      }

      case 'subscription_cancelled': {
        const subscriptionId = payload.data?.attributes?.subscription_id?.toString()

        if (!subscriptionId) {
          console.error('Texty: Missing subscription_id for cancellation')
          return NextResponse.json({ ok: true })
        }

        // Find license by gateway_subscription_id and set status to expired
        const { data: subLicense } = await supabase
          .from('licenses')
          .select('id, status')
          .eq('gateway_subscription_id', subscriptionId)
          .single()

        if (subLicense) {
          await supabase
            .from('licenses')
            .update({ status: 'expired' })
            .eq('id', subLicense.id)
        } else {
          console.warn(`Texty: No license found for subscription_id=${subscriptionId}, cannot cancel`)
        }

        break
      }

      case 'order_refunded': {
        const orderId = payload.data?.attributes?.identifier || payload.data?.attributes?.order_id || payload.data?.id
        const orderIdStr = orderId?.toString()

        if (!orderIdStr) {
          console.error('Texty: Missing order ID for refund')
          return NextResponse.json({ ok: true })
        }

        // Find payment by gateway_payment_id, then update the linked license
        const { data: payment, error: paymentError } = await supabase
          .from('payments')
          .select('license_id')
          .eq('gateway_payment_id', orderIdStr)
          .single()

        if (paymentError || !payment) {
          console.warn(`Texty: No payment found for refunded order ${orderIdStr}`)
          // Still return 200 but log for investigation
          return NextResponse.json({ ok: true, warning: 'payment_not_found' })
        }

        // Mark payment as refunded
        await supabase
          .from('payments')
          .update({ status: 'refunded' })
          .eq('gateway_payment_id', orderIdStr)

        // Mark license as refunded
        await supabase
          .from('licenses')
          .update({ status: 'refunded' })
          .eq('id', payment.license_id)

        break
      }

      case 'subscription_expired': {
        const subscriptionId = payload.data?.attributes?.subscription_id?.toString()

        if (!subscriptionId) {
          console.error('Texty: Missing subscription_id for expiration')
          return NextResponse.json({ ok: true })
        }

        const { data: expLicense } = await supabase
          .from('licenses')
          .select('id, status')
          .eq('gateway_subscription_id', subscriptionId)
          .single()

        if (expLicense) {
          await supabase
            .from('licenses')
            .update({ status: 'expired' })
            .eq('id', expLicense.id)
        } else {
          console.warn(`Texty: No license found for expired subscription_id=${subscriptionId}`)
        }

        break
      }

      default:
        console.log('Texty: Unhandled event:', eventName)
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Texty: Webhook error:', error)
    // Always return 200 to prevent LemonSqueezy from retrying
    return NextResponse.json({ ok: true })
  }
}
