import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleClient } from '@/lib/supabase/server'
import { hashDeviceId, hashLicenseKey, isValidKeyFormat, authenticateRequestBody } from '@/lib/license'
import { checkRateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

type ValidateRequestBody = {
  key: string
  deviceId: string
}

export async function GET() {
  return NextResponse.json({ status: "ok", endpoint: "license/validate", method: "POST" })
}

export async function POST(request: NextRequest) {
  try {
    // Rate limit per IP
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    const ipLimit = await checkRateLimit(`validate:ip:${ip}`, { maxRequests: 30, windowMs: 60000 })
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { valid: false, reason: 'RATE_LIMITED' },
        { status: 429, headers: { 'X-RateLimit-Limit': '30', 'X-RateLimit-Remaining': String(ipLimit.remaining) } }
      )
    }

    // Read raw body for signature verification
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

    const body: ValidateRequestBody = JSON.parse(rawBody)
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
    const keyLimit = await checkRateLimit(`validate:key:${key}`, { maxRequests: 10, windowMs: 60000 })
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

    // Check brute-force lockout
    if (license.last_failed_validation_at && license.failed_validation_count >= 5) {
      const lockoutDeadline = new Date(license.last_failed_validation_at).getTime() + 900_000
      if (Date.now() < lockoutDeadline) {
        return NextResponse.json({
          valid: false,
          reason: 'INVALID_KEY'
        })
      }
    }

    // Check if license is active
    if (license.status !== 'active') {
      // Increment failed counter
      await supabase.from('licenses').update({
        failed_validation_count: (license.failed_validation_count || 0) + 1,
        last_failed_validation_at: new Date().toISOString()
      }).eq('id', license.id)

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

    // Check if this device is registered
    const { data: device, error: deviceError } = await supabase
      .from('device_activations')
      .select('*')
      .eq('license_id', license.id)
      .eq('device_fingerprint', hashedDeviceId)
      .single()

    if (deviceError || !device) {
      return NextResponse.json({
        valid: false,
        reason: 'DEVICE_NOT_REGISTERED'
      })
    }

    // Update last_seen_at for this device
    await supabase
      .from('device_activations')
      .update({ last_seen_at: new Date().toISOString() })
      .eq('id', device.id)

    // Update last_validated_at for license and reset failed counter
    await supabase
      .from('licenses')
      .update({
        last_validated_at: new Date().toISOString(),
        failed_validation_count: 0,
        last_failed_validation_at: null
      })
      .eq('id', license.id)

    // Return success response with device list
    // Fetch all device activations for this license
    const { data: devices } = await supabase
      .from('device_activations')
      .select('device_fingerprint, last_seen_at, created_at')
      .eq('license_id', license.id)
      .order('last_seen_at', { ascending: false })

    return NextResponse.json({
      valid: true,
      tier: license.tier,
      email: license.email,
      expiresAt: license.expires_at || undefined,
      devices: (devices || []).map((d, i) => ({
        id: i,
        label: `Device ${i + 1}`,
        fingerprint: d.device_fingerprint.substring(0, 12) + '...',
        lastSeen: d.last_seen_at,
        createdAt: d.created_at
      }))
    })
  } catch (error) {
    console.error('Texty: Validation error:', error)
    return NextResponse.json(
      { valid: false, reason: 'SERVER_ERROR' },
      { status: 500 }
    )
  }
}