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

// TODO: Replace with real /api/license/activate call in Phase 1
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
