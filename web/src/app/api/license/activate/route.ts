import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleClient } from '@/lib/supabase/server'
import { hashDeviceId } from '@/lib/license'

export const dynamic = 'force-dynamic'

type ActivateRequestBody = {
  key: string
  deviceId: string
}

export async function POST(request: NextRequest) {
  try {
    const body: ActivateRequestBody = await request.json()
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

    // Check existing device activations
    const { data: existingDevices, error: devicesError } = await supabase
      .from('device_activations')
      .select('*')
      .eq('license_id', license.id)

    if (devicesError) {
      console.error('Failed to fetch device activations:', devicesError)
      return NextResponse.json(
        { valid: false, reason: 'DATABASE_ERROR' },
        { status: 500 }
      )
    }

    // Device limits
    const deviceLimit = license.tier === 'lifetime' ? 3 : license.tier === 'sync' ? 5 : 1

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
      // Check device limit
      if (existingDevices && existingDevices.length >= deviceLimit) {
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
        console.error('Failed to register device:', insertError)
        return NextResponse.json(
          { valid: false, reason: 'DATABASE_ERROR' },
          { status: 500 }
        )
      }
    }

    // Update last_validated_at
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
    console.error('Activation error:', error)
    return NextResponse.json(
      { valid: false, reason: 'SERVER_ERROR' },
      { status: 500 }
    )
  }
}
