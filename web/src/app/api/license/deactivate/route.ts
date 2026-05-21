import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleClient } from '@/lib/supabase/server'
import { hashDeviceId, hashLicenseKey, isValidKeyFormat, authenticateRequestBody } from '@/lib/license'
import { checkRateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

type DeactivateRequestBody = {
  key: string
  deviceId: string
  targetFingerprint?: string  // If provided, remove this specific device instead of current
}

export async function GET() {
  return NextResponse.json({ status: "ok", endpoint: "license/deactivate", method: "POST" })
}

export async function POST(request: NextRequest) {
  try {
    // Rate limit: per IP
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    
    // Read raw body first for signature verification
    const rawBody = await request.text()
    const signature = request.headers.get('x-signature')
    const body: DeactivateRequestBody = JSON.parse(rawBody)
    const { key, deviceId, targetFingerprint } = body

    if (!key || !deviceId) {
      return NextResponse.json(
        { success: false, reason: 'INVALID_KEY' },
        { status: 400 }
      )
    }

    // Verify HMAC signature
    const isAuthenticated = await authenticateRequestBody(rawBody, signature)
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, reason: 'INVALID_KEY' },
        { status: 401 }
      )
    }

    // Validate key format
    if (!isValidKeyFormat(key)) {
      return NextResponse.json(
        { success: false, reason: 'INVALID_KEY' },
        { status: 400 }
      )
    }

    // Rate limit per IP (10 deactivations per hour)
    const ipLimit = await checkRateLimit(`deactivate:ip:${ip}`, { maxRequests: 10, windowMs: 3600_000 })
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { success: false, reason: 'RATE_LIMITED' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': '10',
            'X-RateLimit-Remaining': String(ipLimit.remaining),
            'X-RateLimit-Reset': new Date(ipLimit.resetAt).toISOString()
          }
        }
      )
    }

    // Rate limit per key (5 deactivations per hour)
    const keyLimit = await checkRateLimit(`deactivate:key:${key}`, { maxRequests: 5, windowMs: 3600_000 })
    if (!keyLimit.allowed) {
      return NextResponse.json(
        { success: false, reason: 'RATE_LIMITED' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': '5',
            'X-RateLimit-Remaining': String(keyLimit.remaining),
            'X-RateLimit-Reset': new Date(keyLimit.resetAt).toISOString()
          }
        }
      )
    }

    const supabase = getServiceRoleClient()

    // Find license by key_hash (plaintext key is NOT stored in DB)
    const keyHash = await hashLicenseKey(key)
    const { data: license, error: licenseError } = await supabase
      .from('licenses')
      .select('id')
      .eq('key_hash', keyHash)
      .single()

    if (licenseError || !license) {
      // Uniform response to prevent key enumeration
      return NextResponse.json({
        success: false,
        reason: 'INVALID_KEY'
      })
    }

    // Hash device ID for lookup
    const hashedDeviceId = await hashDeviceId(deviceId)

    // Determine which device to remove
    const fingerprintToRemove = targetFingerprint || hashedDeviceId
    const isRemoteRemoval = !!targetFingerprint && targetFingerprint !== hashedDeviceId

    // Verify the target device is registered (for remote removal, verify it belongs to this license)
    if (isRemoteRemoval) {
      const { data: targetDevice } = await supabase
        .from('device_activations')
        .select('id')
        .eq('license_id', license.id)
        .eq('device_fingerprint', fingerprintToRemove)
        .single()

      if (!targetDevice) {
        return NextResponse.json({
          success: false,
          reason: 'DEVICE_NOT_FOUND'
        })
      }
    } else {
      // Current device — verify it's registered
      const { data: existingDevice } = await supabase
        .from('device_activations')
        .select('id')
        .eq('license_id', license.id)
        .eq('device_fingerprint', hashedDeviceId)
        .single()

      if (!existingDevice) {
        return NextResponse.json({
          success: false,
          reason: 'DEVICE_NOT_REGISTERED'
        })
      }
    }

    // Remove the device activation
    const { error: deleteError } = await supabase
      .from('device_activations')
      .delete()
      .eq('license_id', license.id)
      .eq('device_fingerprint', fingerprintToRemove)

    if (deleteError) {
      console.error('Texty: Failed to remove device activation:', deleteError)
      return NextResponse.json(
        { success: false, reason: 'DATABASE_ERROR' },
        { status: 500 }
      )
    }

    // Audit log: record deactivation event
    try {
      await supabase.from('license_events').insert({
        license_id: license.id,
        event: 'deactivated',
        ip_address: ip,
        user_agent: request.headers.get('user-agent') || 'unknown',
        metadata: { device_fingerprint: hashedDeviceId.substring(0, 8) + '...' }
      })
    } catch (auditError) {
      console.error('Texty: Failed to write audit log:', auditError)
      // Non-fatal; don't block the deactivation
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Texty: Deactivation error:', error)
    return NextResponse.json(
      { success: false, reason: 'SERVER_ERROR' },
      { status: 500 }
    )
  }
}