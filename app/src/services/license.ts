import { Storage } from "@plasmohq/storage"
import { API_SECRET, API_BASE_URL } from "./api-secret"

const storage = new Storage({ area: "local" })

export type LicenseTier = "free" | "lifetime" | "pro"

export type License = {
  tier: LicenseTier
  licenseKey?: string
  email?: string
  activatedAt?: number
  lastValidatedAt?: number
}

const LICENSE_KEY = "texty_license"
const DEVICE_UUID_KEY = "texty_device_uuid"
const DEVICE_INSTALL_KEY = "texty_device_install_ts"
const DEFAULT_LICENSE: License = { tier: "free" }

export const API_BASE = API_BASE_URL
export const FREE_SNIPPET_LIMIT = 10
export const UPGRADE_URL = "https://texty.algorhytme.site/#harga"

/**
 * Sign a request body with HMAC-SHA256 using the shared API secret.
 * Returns the signature as a hex string, or null if no secret is configured.
 */
const signBody = async (body: string): Promise<string | null> => {
  if (!API_SECRET) return null

  const encoder = new TextEncoder()
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(API_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(body))
  const hashArray = Array.from(new Uint8Array(signature))
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
}

/**
 * Create headers with HMAC signature for authenticated requests.
 */
export const signedHeaders = async (body: string): Promise<Record<string, string>> => {
  const sig = await signBody(body)
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  }
  if (sig) {
    headers["X-Signature"] = sig
  }
  return headers
}

export const getLicense = async (): Promise<License> => {
  const license = await storage.get<License>(LICENSE_KEY)
  return license || DEFAULT_LICENSE
}

export const setLicense = async (license: License): Promise<void> => {
  await storage.set(LICENSE_KEY, license)
}

export const isPro = async (): Promise<boolean> => {
  const license = await getLicense()
  return license.tier === "lifetime" || license.tier === "pro"
}

/**
 * Generate a stable, opaque device UUID using multiple entropy sources.
 * Combines crypto.randomUUID() with an installation timestamp to prevent
 * trivial regeneration by deleting a single storage key.
 * Persisted to chrome.storage.local on first use.
 */
export const getDeviceId = async (): Promise<string> => {
  let uuid = await storage.get<string>(DEVICE_UUID_KEY)
  let installTs = await storage.get<number>(DEVICE_INSTALL_KEY)
  
  if (!uuid || !installTs) {
    uuid = crypto.randomUUID()
    installTs = Date.now()
    await storage.set(DEVICE_UUID_KEY, uuid)
    await storage.set(DEVICE_INSTALL_KEY, installTs)
  }
  
  // Combine multiple entropy sources: extension ID + random UUID + install timestamp
  const encoder = new TextEncoder()
  const entropy = `${chrome.runtime.id}:${uuid}:${installTs}`
  const data = encoder.encode(entropy)
  const hashBuffer = await crypto.subtle.digest("SHA-256", data)
  
  // Take first 16 bytes and encode as base64url
  const bytes = new Uint8Array(hashBuffer, 0, 16)
  let binary = ""
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

/**
 * Helper: fetch with AbortController timeout.
 */
export const fetchWithTimeout = async (
  url: string,
  options: RequestInit = {},
  ms: number = 8000
): Promise<Response> => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    })
    clearTimeout(timer)
    return response
  } catch (err) {
    clearTimeout(timer)
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("REQUEST_TIMEOUT")
    }
    throw err
  }
}

/**
 * Real activation via API with timeout and error handling.
 */
export const activate = async (key: string, deviceId: string): Promise<License> => {
  const body = JSON.stringify({ key, deviceId })
  const headers = await signedHeaders(body)
  const response = await fetchWithTimeout(`${API_BASE}/api/license/activate`, {
    method: "POST",
    headers,
    body
  })
  
  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`)
  }
  
  let data: Record<string, unknown>
  try {
    data = await response.json()
  } catch {
    throw new Error("INVALID_RESPONSE")
  }

  if (!data.valid) {
    throw new Error((data.reason as string) || "ACTIVATION_FAILED")
  }

  const license: License = {
    tier: data.tier as LicenseTier,
    licenseKey: key,
    email: data.email as string,
    activatedAt: Date.now(),
    lastValidatedAt: Date.now()
  }
  
  await setLicense(license)
  return license
}

/**
 * Validate license with server. Includes timeout handling.
 */
export const validate = async (): Promise<License> => {
  const license = await getLicense()
  
  if (license.tier === "free" || !license.licenseKey) {
    return license
  }
  
  try {
    const deviceId = await getDeviceId()
    const body = JSON.stringify({ 
      key: license.licenseKey, 
      deviceId 
    })
    const headers = await signedHeaders(body)
    
    // Wrap fetch in a race with a 10s timeout for background validation
    const fetchPromise = fetchWithTimeout(`${API_BASE}/api/license/validate`, {
      method: "POST",
      headers,
      body
    }, 10_000)
    
    const response = await fetchPromise
    
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`)
    }
    
    let data: Record<string, unknown>
    try {
      data = await response.json()
    } catch {
      throw new Error("INVALID_RESPONSE")
    }

    if (!data.valid) {
      // Server explicitly rejected the license — revert immediately (no grace period)
      const freeLicense: License = { tier: "free" }
      await setLicense(freeLicense)

      // Log diagnostics
      await storage.set("texty_last_validate", {
        ts: Date.now(),
        ok: false,
        reason: data.reason || "SERVER_REJECTED"
      })

      return freeLicense
    }
    
    // Update license with fresh data
    const updatedLicense: License = {
      ...license,
      tier: data.tier as LicenseTier,
      email: data.email as string,
      lastValidatedAt: Date.now()
    }
    
    await setLicense(updatedLicense)
    await storage.set("texty_last_validate", { ts: Date.now(), ok: true })
    
    return updatedLicense
  } catch (error) {
    console.warn("Texty: Validation error (offline?)", error)
    
    await storage.set("texty_last_validate", { 
      ts: Date.now(), 
      ok: false, 
      reason: error instanceof Error ? error.message : "UNKNOWN" 
    })

    // Network error grace period: keep cached license for 7 days
    const daysSinceValidation = license.lastValidatedAt
      ? (Date.now() - license.lastValidatedAt) / (1000 * 60 * 60 * 24)
      : 999

    if (daysSinceValidation > 7) {
      const freeLicense: License = { tier: "free" }
      await setLicense(freeLicense)
      await storage.set("texty_last_validate", {
        ts: Date.now(),
        ok: false,
        reason: "NETWORK_GRACE_EXPIRED"
      })
      return freeLicense
    }

    // Return cached license if within network grace period
    return license
  }
}

/**
 * Deactivate license. Optimistic: clear local first, then fire-and-forget server.
 */
export const deactivate = async (targetFingerprint?: string): Promise<void> => {
  const license = await getLicense()
  
  if (license.licenseKey && license.tier !== "free") {
    const deviceId = await getDeviceId()
    const body = JSON.stringify({ 
      key: license.licenseKey, 
      deviceId,
      ...(targetFingerprint ? { targetFingerprint } : {})
    })
    const headers = await signedHeaders(body)
    
    // Remote removal: don't clear local license, just fire-and-forget to server
    if (targetFingerprint) {
      fetchWithTimeout(`${API_BASE}/api/license/deactivate`, {
        method: "POST",
        headers,
        body
      }, 5000).catch(err => {
        console.error("Texty: Failed to remove device remotely (non-fatal)", err)
      })
      return
    }
    
    // Local deactivation: clear local license first (optimistic)
    await setLicense(DEFAULT_LICENSE)
    
    // Fire-and-forget server deactivation (best-effort, 5s timeout)
    fetchWithTimeout(`${API_BASE}/api/license/deactivate`, {
      method: "POST",
      headers,
      body
    }, 5000).catch(err => {
      console.error("Texty: Failed to call deactivate API (non-fatal)", err)
    })
    
    return
  }

  await setLicense(DEFAULT_LICENSE)
}