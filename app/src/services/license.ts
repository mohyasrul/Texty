import { Storage } from "@plasmohq/storage"

const storage = new Storage({ area: "local" })

export type LicenseTier = "free" | "lifetime"

export type License = {
  tier: LicenseTier
  licenseKey?: string
  email?: string
  activatedAt?: number
  lastValidatedAt?: number
}

const LICENSE_KEY = "texty_license"
const DEVICE_UUID_KEY = "texty_device_uuid"
export const FREE_SNIPPET_LIMIT = 10
export const UPGRADE_URL = "https://textysnippets.vercel.app/#harga"

const DEFAULT_LICENSE: License = { tier: "free" }

export const API_BASE = process.env.PLASMO_PUBLIC_API_BASE || "https://textysnippets.vercel.app"

export const getLicense = async (): Promise<License> => {
  const license = await storage.get<License>(LICENSE_KEY)
  return license || DEFAULT_LICENSE
}

export const setLicense = async (license: License): Promise<void> => {
  await storage.set(LICENSE_KEY, license)
}

export const isPro = async (): Promise<boolean> => {
  const license = await getLicense()
  return license.tier === "lifetime"
}

/**
 * Generate a stable, opaque device UUID using crypto.randomUUID().
 * Persisted to chrome.storage.local on first use. Does NOT fingerprint
 * the browser (no userAgent, no screen resolution, etc.).
 */
export const getDeviceId = async (): Promise<string> => {
  let uuid = await storage.get<string>(DEVICE_UUID_KEY)
  if (!uuid) {
    uuid = crypto.randomUUID()
    await storage.set(DEVICE_UUID_KEY, uuid)
  }
  
  // Hash with SHA-256 to get a deterministic, URL-safe device ID
  const encoder = new TextEncoder()
  const data = encoder.encode(`${chrome.runtime.id}:${uuid}`)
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
  const response = await fetchWithTimeout(`${API_BASE}/api/license/activate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ key, deviceId })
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
    
    // Wrap fetch in a race with a 10s timeout for background validation
    const fetchPromise = fetchWithTimeout(`${API_BASE}/api/license/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ 
        key: license.licenseKey, 
        deviceId 
      })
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
      // Grace period: keep license valid for 30 days after last validation
      const daysSinceValidation = license.lastValidatedAt 
        ? (Date.now() - license.lastValidatedAt) / (1000 * 60 * 60 * 24)
        : 999
      
      if (daysSinceValidation > 30) {
        // Revert to free tier after grace period
        const freeLicense: License = { tier: "free" }
        await setLicense(freeLicense)
        
        // Log diagnostics
        await storage.set("texty_last_validate", { 
          ts: Date.now(), 
          ok: false, 
          reason: "GRACE_EXPIRED" 
        })
        
        return freeLicense
      }
      
      // Still in grace period, return cached license
      await storage.set("texty_last_validate", { 
        ts: Date.now(), 
        ok: false, 
        reason: "IN_GRACE_PERIOD", 
        days: Math.round(daysSinceValidation) 
      })
      
      return license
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
    
    // Return cached license if offline
    return license
  }
}

/**
 * Deactivate license. Optimistic: clear local first, then fire-and-forget server.
 */
export const deactivate = async (): Promise<void> => {
  const license = await getLicense()
  
  if (license.licenseKey && license.tier !== "free") {
    const deviceId = await getDeviceId()
    
    // Optimistic: clear local license BEFORE server request
    await setLicense(DEFAULT_LICENSE)
    
    // Fire-and-forget server deactivation (best-effort, 5s timeout)
    fetchWithTimeout(`${API_BASE}/api/license/deactivate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ 
        key: license.licenseKey, 
        deviceId 
      })
    }, 5000).catch(err => {
      console.error("Texty: Failed to call deactivate API (non-fatal)", err)
    })
    
    return
  }

  await setLicense(DEFAULT_LICENSE)
}