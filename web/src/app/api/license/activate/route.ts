import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleClient } from '@/lib/supabase/server'
import { hashDeviceId, hashLicenseKey, isValidKeyFormat, authenticateRequestBody } from '@/lib/license'
import { checkRateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

type ActivateRequestBody = {
  key: string
  deviceId: string
}

export async function GET() {
  return NextResponse.json({ status: "ok", endpoint: "license/activate", method: "POST" })
}

export async function POST(request: NextRequest) {
  try {
    // Rate limit per IP
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    const ipLimit = await checkRateLimit(`activate:ip:${ip}`, { maxRequests: 30, windowMs: 60000 })
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { valid: false, reason: 'RATE_LIMITED' },
        { status: 429, headers: { 'X-RateLimit-Limit': '30', 'X-RateLimit-Remaining': String(ipLimit.remaining) } }
      )
    }

    // Read raw body for signature verification (must read before parsing JSON)
    const rawBody = await request.text()
    const signature = request.headers.get('x-signature')
    
    // Verify HMAC signature
    const isAuthenticated = await authenticateRequestBody(rawBody, signature)
    if (!isAuthenticated) {
      return NextResponse.json(
        { valid: false, reason: 'INVALID_KEY' },
        { status: 401 }
      )
    }

    const body: ActivateRequestBody = JSON.parse(rawBody)
    const { key, deviceId } = body

    if (!key || !deviceId) {
      return NextResponse.json(
        { valid: false, reason: 'INVALID_KEY' },
        { status: 400 }
      )
    }

    // Validate key format to prevent resource exhaustion via long strings
    if (!isValidKeyFormat(key)) {
      return NextResponse.json(
        { valid: false, reason: 'INVALID_KEY' },
        { status: 400 }
      )
    }

    // Rate limit per key
    const keyLimit = await checkRateLimit(`activate:key:${key}`, { maxRequests: 10, windowMs: 60000 })
    if (!keyLimit.allowed) {
      return NextResponse.json(
        { valid: false, reason: 'RATE_LIMITED' },
        { status: 429 }
      )
    }

    const supabase = getServiceRoleClient()

    // Lookup by key_hash ONLY (plaintext key is not stored in DB)
    const keyHash = await hashLicenseKey(key)
    const { data: license, error: licenseError } = await supabase
      .from('licenses')
      .select('*')
      .eq('key_hash', keyHash)
      .single()

    if (licenseError || !license) {
      // Uniform response to prevent key enumeration
      return NextResponse.json({
        valid: false,
        reason: 'INVALID_KEY'
      })
    }

    // Check brute-force lockout: if too many consecutive failed validations
    if (license.last_failed_validation_at && license.failed_validation_count >= 5) {
      const lockoutDeadline = new Date(license.last_failed_validation_at).getTime() + 900_000 // 15 min lockout
      if (Date.now() < lockoutDeadline) {
        return NextResponse.json({
          valid: false,
          reason: 'INVALID_KEY'
        })
      }
      // Reset counter after lockout period
      await supabase.from('licenses').update({
        failed_validation_count: 0,
        last_failed_validation_at: null
      }).eq('id', license.id)
    }

    // Check if license is active
    if (license.status !== 'active') {
      return NextResponse.json({
        valid: false,
        reason: 'INVALID_KEY'
      })
    }

    // Check if pro tier is expired
    if (license.tier === 'pro' && license.expires_at) {
      const expiresAt = new Date(license.expires_at)
      if (expiresAt < new Date()) {
        return NextResponse.json({
          valid: false,
          reason: 'INVALID_KEY'
        })
      }
    }

    // Hash device ID
    const hashedDeviceId = await hashDeviceId(deviceId)

    // Check existing device activations
    const { data: existingDevices, error: devicesError } = await supabase
      .from('device_activations')
      .select('*')
      .eq('license_id', license.id)

    if (devicesError) {
      console.error('Texty: Failed to fetch device activations:', devicesError)
      return NextResponse.json(
        { valid: false, reason: 'DATABASE_ERROR' },
        { status: 500 }
      )
    }

    // Device limits
    const deviceLimit = license.tier === 'lifetime' ? 3 : license.tier === 'pro' ? 5 : 1

    // Check if this device is already registered
    const existingDevice = existingDevices?.find(
      (d) => d.device_fingerprint === hashedDeviceId
    )

    if (existingDevice) {
      // Update last_seen_at
      await supabase
        .from('device_activations')
        .update({ last_seen_at: new Date().toISOString() })
        .eq('id', existingDevice.id)
    } else {
      // Auto-cleanup devices inactive for > 90 days before checking limit
      const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
      await supabase
        .from('device_activations')
        .delete()
        .eq('license_id', license.id)
        .lt('last_seen_at', ninetyDaysAgo)

      // Re-fetch devices after cleanup
      const { data: activeDevices } = await supabase
        .from('device_activations')
        .select('*')
        .eq('license_id', license.id)

      // Check device limit
      if (activeDevices && activeDevices.length >= deviceLimit) {
        return NextResponse.json({
          valid: false,
          reason: 'DEVICE_LIMIT_REACHED',
          message: `Maximum ${deviceLimit} devices allowed for ${license.tier} tier`
        })
      }

      // Register new device
      const { error: insertError } = await supabase
        .from('device_activations')
        .insert({
          license_id: license.id,
          device_fingerprint: hashedDeviceId,
          last_seen_at: new Date().toISOString()
        })

      if (insertError) {
        console.error('Texty: Failed to register device:', insertError)
        return NextResponse.json(
          { valid: false, reason: 'DATABASE_ERROR' },
          { status: 500 }
        )
      }
    }

    // Update last_validated_at and reset failed counter
    await supabase
      .from('licenses')
      .update({
        last_validated_at: new Date().toISOString(),
        failed_validation_count: 0,
        last_failed_validation_at: null
      })
      .eq('id', license.id)

    // Return success response
    return NextResponse.json({
      valid: true,
      tier: license.tier,
      email: license.email,
      expiresAt: license.expires_at || undefined
    })
  } catch (error) {
    console.error('Texty: Activation error:', error)
    return NextResponse.json(
      { valid: false, reason: 'SERVER_ERROR' },
      { status: 500 }
    )
  }
}