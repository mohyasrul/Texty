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
 * Hash a license key using HMAC-SHA256 with a server-side secret.
 * This allows us to look up licenses without storing plaintext keys.
 */
export async function hashLicenseKey(key: string): Promise<string> {
  const secret = process.env.LICENSE_HASH_SECRET
  if (!secret) {
    throw new Error('LICENSE_HASH_SECRET not configured')
  }

  const encoder = new TextEncoder()
  let keyBuffer: ArrayBuffer

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    // Web Crypto API
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const signature = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(key))
    keyBuffer = signature
  } else {
    // Node.js fallback
    const nodeCrypto = require('crypto')
    const hmac = nodeCrypto.createHmac('sha256', secret)
    hmac.update(key)
    const buffer = hmac.digest()
    keyBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
  }

  const hashArray = Array.from(new Uint8Array(keyBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Get key prefix (first 4 chars) for identification without revealing full key.
 */
export function getKeyPrefix(key: string): string {
  return key.substring(0, 4)
}

/**
 * Validate license key format: TXTY-XXXX-XXXX-XXXX-XXXX
 * where X is an uppercase base32 character (A-Z, 2-7)
 */
export const LICENSE_KEY_REGEX = /^TXTY-[A-Z2-7]{4}-[A-Z2-7]{4}-[A-Z2-7]{4}-[A-Z2-7]{4}$/

export function isValidKeyFormat(key: string): boolean {
  return LICENSE_KEY_REGEX.test(key)
}

/**
 * HMAC-SHA256 sign a payload using the API secret (for client authentication).
 * Only used server-side to verify client requests.
 */
export async function signPayload(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder()
  
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const signature = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(payload))
    const hashArray = Array.from(new Uint8Array(signature))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  
  // Node.js fallback
  const nodeCrypto = require('crypto')
  return nodeCrypto.createHmac('sha256', secret).update(payload).digest('hex')
}

/**
 * Verify HMAC signature (timing-safe).
 */
export function verifySignature(sig1: string, sig2: string): boolean {
  if (sig1.length !== sig2.length) return false
  try {
    const nodeCrypto = require('crypto')
    return nodeCrypto.timingSafeEqual(Buffer.from(sig1), Buffer.from(sig2))
  } catch {
    // Fallback for edge runtime without timingSafeEqual
    let result = 0
    for (let i = 0; i < sig1.length; i++) {
      result |= sig1.charCodeAt(i) ^ sig2.charCodeAt(i)
    }
    return result === 0
  }
}

/**
 * Verify HMAC signature on incoming request body.
 * Returns true if signature is valid or if API secret is not configured (dev mode).
 */
export async function authenticateRequestBody(
  rawBody: string,
  signatureHeader: string | null
): Promise<boolean> {
  const secret = process.env.LICENSE_API_SECRET
  if (!secret) {
    // No secret configured — allow all requests (dev/debug mode)
    console.warn("Texty: LICENSE_API_SECRET not configured — skipping auth check")
    return true
  }

  if (!signatureHeader) return false

  try {
    const expected = await signPayload(rawBody, secret)
    return verifySignature(signatureHeader, expected)
  } catch {
    return false
  }
}

/**
 * Hash a license key synchronously (for verification, uses Node crypto).
 */
export function hashLicenseKeySync(key: string): string {
  const secret = process.env.LICENSE_HASH_SECRET
  if (!secret) {
    throw new Error('LICENSE_HASH_SECRET not configured')
  }
  const crypto = require('crypto')
  return crypto.createHmac('sha256', secret).update(key).digest('hex')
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
