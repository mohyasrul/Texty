import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleClient } from '@/lib/supabase/server'
import { hashDeviceId } from '@/lib/license'

export const dynamic = 'force-dynamic'

type ValidateRequestBody = {
  key: string
  deviceId: string
}

export async function POST(request: NextRequest) {
  try {
    const body: ValidateRequestBody = await request.json()
    const { key, deviceId } = body

    if (!key || !deviceId) {
      return NextResponse.json(
        { valid: false, reason: 'Missing key or deviceId' },
        { status: 400 }
      )
    }

    const supabase = getServiceRoleClient()

    // Find license by key
    const { data: license, error: licenseError } = await supabase
      .from('licenses')
      .select('*')
      .eq('key', key)
      .single()

    if (licenseError || !license) {
      return NextResponse.json({
        valid: false,
        reason: 'LICENSE_NOT_FOUND'
      })
    }

    // Check if license is active
    if (license.status !== 'active') {
      return NextResponse.json({
        valid: false,
        reason: `LICENSE_${license.status.toUpperCase()}`
      })
    }

    // Check if sync tier is expired
    if (license.tier === 'sync' && license.expires_at) {
      const expiresAt = new Date(license.expires_at)
      if (expiresAt < new Date()) {
        return NextResponse.json({
          valid: false,
          reason: 'LICENSE_EXPIRED'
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

    // Update last_validated_at for license
    await supabase
      .from('licenses')
      .update({ last_validated_at: new Date().toISOString() })
      .eq('id', license.id)

    // Return success response
    return NextResponse.json({
      valid: true,
      tier: license.tier,
      email: license.email,
      expiresAt: license.expires_at || undefined
    })
  } catch (error) {
    console.error('Validation error:', error)
    return NextResponse.json(
      { valid: false, reason: 'SERVER_ERROR' },
      { status: 500 }
    )
  }
}
