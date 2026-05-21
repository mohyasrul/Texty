/**
 * Test script for license activation endpoint.
 * Usage: node scripts/test-activate.js <license-key>
 * 
 * Set ACTIVATE_ENDPOINT env var for custom target:
 *   ACTIVATE_ENDPOINT=https://textysnippets.vercel.app node scripts/test-activate.js TXTY-XXXX-XXXX-XXXX-XXXX
 */

const BASE = process.env.ACTIVATE_ENDPOINT || 'https://textysnippets.vercel.app'
const key = process.argv[2]

if (!key) {
  console.error('Usage: node scripts/test-activate.js <license-key>')
  console.error('Optional: ACTIVATE_ENDPOINT env var')
  process.exit(1)
}

fetch(`${BASE}/api/license/activate`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ key, deviceId: 'test-device-script' })
})
.then(async res => {
  const text = await res.text()
  console.log(`Status: ${res.status}`)
  console.log("Response:", text.substring(0, 500))
})
.catch(console.error)