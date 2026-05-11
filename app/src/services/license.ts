import { Storage } from "@plasmohq/storage"

const storage = new Storage({ area: "local" })

export type LicenseTier = "free" | "lifetime" | "sync"

export type License = {
  tier: LicenseTier
  licenseKey?: string
  email?: string
  activatedAt?: number
  expiresAt?: number      // only for tier "sync"
  lastValidatedAt?: number
}

const LICENSE_KEY = "texty_license"
export const FREE_SNIPPET_LIMIT = 10

const DEFAULT_LICENSE: License = { tier: "free" }

const API_BASE = process.env.PLASMO_PUBLIC_API_BASE || "https://texty.app"

export const getLicense = async (): Promise<License> => {
  const license = await storage.get<License>(LICENSE_KEY)
  return license || DEFAULT_LICENSE
}

export const setLicense = async (license: License): Promise<void> => {
  await storage.set(LICENSE_KEY, license)
}

export const isPro = async (): Promise<boolean> => {
  const license = await getLicense()
  return license.tier === "lifetime" || license.tier === "sync"
}

export const isSyncActive = async (): Promise<boolean> => {
  const license = await getLicense()
  if (license.tier !== "sync") return false
  
  // Check if subscription is still valid
  if (license.expiresAt && license.expiresAt < Date.now()) {
    return false
  }
  
  return true
}

// Generate device ID from browser fingerprint
export const getDeviceId = async (): Promise<string> => {
  const INSTALL_TIME_KEY = "texty_install_time"
  
  let installTime = await storage.get<number>(INSTALL_TIME_KEY)
  if (!installTime) {
    installTime = Date.now()
    await storage.set(INSTALL_TIME_KEY, installTime)
  }
  
  const fingerprint = `${navigator.userAgent}|${chrome.runtime.id}|${installTime}`
  
  // Simple hash function
  let hash = 0
  for (let i = 0; i < fingerprint.length; i++) {
    const char = fingerprint.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  
  return Math.abs(hash).toString(36)
}

// Real activation via API
export const activate = async (key: string, deviceId: string): Promise<License> => {
  try {
    const response = await fetch(`${API_BASE}/api/license/activate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ key, deviceId })
    })
    
    const data = await response.json()
    
    if (!data.valid) {
      throw new Error(data.reason || "ACTIVATION_FAILED")
    }
    
    const license: License = {
      tier: data.tier,
      licenseKey: key,
      email: data.email,
      activatedAt: Date.now(),
      expiresAt: data.expiresAt ? new Date(data.expiresAt).getTime() : undefined,
      lastValidatedAt: Date.now()
    }
    
    await setLicense(license)
    return license
  } catch (error) {
    console.error("Activation error:", error)
    throw error
  }
}

// Validate license with server
export const validate = async (): Promise<License> => {
  const license = await getLicense()
  
  if (license.tier === "free" || !license.licenseKey) {
    return license
  }
  
  try {
    const deviceId = await getDeviceId()
    
    const response = await fetch(`${API_BASE}/api/license/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ 
        key: license.licenseKey, 
        deviceId 
      })
    })
    
    const data = await response.json()
    
    if (!data.valid) {
      // Grace period: keep license valid for 30 days after last validation
      const daysSinceValidation = license.lastValidatedAt 
        ? (Date.now() - license.lastValidatedAt) / (1000 * 60 * 60 * 24)
        : 999
      
      if (daysSinceValidation > 30) {
        // Revert to free tier after grace period
        const freeLicense: License = { tier: "free" }
        await setLicense(freeLicense)
        return freeLicense
      }
      
      // Still in grace period, return cached license
      return license
    }
    
    // Update license with fresh data
    const updatedLicense: License = {
      ...license,
      tier: data.tier,
      email: data.email,
      expiresAt: data.expiresAt ? new Date(data.expiresAt).getTime() : undefined,
      lastValidatedAt: Date.now()
    }
    
    await setLicense(updatedLicense)
    return updatedLicense
  } catch (error) {
    console.error("Validation error (offline?):", error)
    // Return cached license if offline
    return license
  }
}

// TODO: Replace with real /api/license/activate call in Phase 1
// DEPRECATED: This is now replaced by activate() above, kept for backward compatibility
export const activateStub = async (key: string): Promise<License> => {
  const keyFormat = /^TXTY(-[A-Z0-9]{4}){4}$/
  
  if (!keyFormat.test(key)) {
    throw new Error("INVALID_KEY_FORMAT")
  }
  
  const license: License = {
    tier: "lifetime",
    licenseKey: key,
    activatedAt: Date.now()
  }
  
  await setLicense(license)
  return license
}
