/**
 * Generate a license key in format: TXTY-XXXX-XXXX-XXXX-XXXX
 * Uses 16 random bytes encoded as base32 (uppercase, no padding)
 */
export function generateLicenseKey(): string {
  // Generate 16 random bytes
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
  } else {
    // Fallback for Node.js
    const nodeCrypto = require('crypto')
    nodeCrypto.randomFillSync(bytes)
  }

  // Base32 alphabet (RFC 4648)
  const base32Alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let result = ''

  // Convert bytes to base32
  for (let i = 0; i < bytes.length; i += 5) {
    const chunk = [
      bytes[i] || 0,
      bytes[i + 1] || 0,
      bytes[i + 2] || 0,
      bytes[i + 3] || 0,
      bytes[i + 4] || 0
    ]

    result += base32Alphabet[(chunk[0] >> 3) & 0x1f]
    result += base32Alphabet[((chunk[0] << 2) | (chunk[1] >> 6)) & 0x1f]
    result += base32Alphabet[(chunk[1] >> 1) & 0x1f]
    result += base32Alphabet[((chunk[1] << 4) | (chunk[2] >> 4)) & 0x1f]
    result += base32Alphabet[((chunk[2] << 1) | (chunk[3] >> 7)) & 0x1f]
    result += base32Alphabet[(chunk[3] >> 2) & 0x1f]
    result += base32Alphabet[((chunk[3] << 3) | (chunk[4] >> 5)) & 0x1f]
    result += base32Alphabet[chunk[4] & 0x1f]
  }

  // Take first 16 characters and split into 4 groups of 4
  const key = result.substring(0, 16)
  const parts = [
    key.substring(0, 4),
    key.substring(4, 8),
    key.substring(8, 12),
    key.substring(12, 16)
  ]

  return `TXTY-${parts.join('-')}`
}

/**
 * Hash a device ID using SHA-256
 * Returns hex string
 */
export async function hashDeviceId(raw: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(raw)

  let hashBuffer: ArrayBuffer

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    // Browser or modern Node.js with Web Crypto
    hashBuffer = await crypto.subtle.digest('SHA-256', data)
  } else {
    // Node.js fallback
    const nodeCrypto = require('crypto')
    const hash = nodeCrypto.createHash('sha256')
    hash.update(raw)
    const buffer = hash.digest()
    hashBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength
    )
  }

  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')

  return hashHex
}
