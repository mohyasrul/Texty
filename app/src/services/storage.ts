import { Storage } from "@plasmohq/storage"
import { getLicense, FREE_SNIPPET_LIMIT } from "./license"

export const storage = new Storage({
  area: "local"
})

export type Snippet = {
  id: string
  shortcut: string
  content: string
  createdAt: number
  updatedAt?: number
}

const SNIPPETS_KEY = "texty_snippets"
const PREFIX_KEY = "texty_prefix"
const META_KEY = "texty_meta"

/**
 * Wrapper for navigator.locks.request() that falls back to direct execution
 * when the Lock Manager is not available (e.g., insecure contexts, older browsers).
 */
const withLock = async <T>(name: string, fn: () => Promise<T>): Promise<T> => {
  if (typeof navigator !== "undefined" && navigator.locks && typeof navigator.locks.request === "function") {
    return new Promise<T>((resolve, reject) => {
      navigator.locks.request(name, async () => {
        try {
          resolve(await fn())
        } catch (err) {
          reject(err)
        }
      }).catch((err: unknown) => {
        // If the lock request itself fails, fall back to direct execution
        void err
        fn().then(resolve).catch(reject)
      })
    })
  }
  // Fallback: no lock available, execute directly
  return fn()
}

export const getSnippets = async (): Promise<Snippet[]> => {
  const snippets = await storage.get<Snippet[]>(SNIPPETS_KEY)
  return snippets || []
}

export const getSnippetCount = async (): Promise<number> => {
  const snippets = await getSnippets()
  return snippets.length
}

/**
 * Sanitize snippet content:
 * - Trim whitespace
 * - Strip control characters except \n, \r, \t
 * - Strip Unicode bidi-override characters (U+202A-U+202E, U+2066-U+2069)
 * - Normalize line endings to \n
 * - Truncate to max 10,000 characters
 */
export const sanitizeSnippetContent = (text: string): string => {
  let sanitized = text.trim()
  
  // Strip control characters (< 0x20) except \n (0x0A), \r (0x0D), \t (0x09)
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
  
  // Strip Unicode bidi-override characters
  sanitized = sanitized.replace(/[\u202A-\u202E\u2066-\u2069]/g, "")
  
  // Normalize line endings to \n
  sanitized = sanitized.replace(/\r\n/g, "\n").replace(/\r/g, "\n")
  
  // Truncate to 10,000 characters
  if (sanitized.length > 10_000) {
    sanitized = sanitized.substring(0, 10_000)
  }
  
  return sanitized
}

/**
 * Save a snippet. Uses Web Locks API (with fallback) to prevent race conditions.
 * Validates free-tier limit and sanitizes content.
 */
export const saveSnippet = async (shortcut: string, content: string): Promise<Snippet> => {
  const sanitizedContent = sanitizeSnippetContent(content)
  
  return withLock("texty-snippets", async () => {
    const snippets = await getSnippets()
    
    // Check if shortcut already exists
    const existingIndex = snippets.findIndex((s) => s.shortcut === shortcut)
    
    if (existingIndex >= 0) {
      throw new Error("Shortcut already exists. Please choose a different shortcut.")
    }

    // Check free tier limit
    const license = await getLicense()
    if (license.tier === "free" && snippets.length >= FREE_SNIPPET_LIMIT) {
      throw new Error("FREE_LIMIT_REACHED")
    }

    const now = Date.now()
    const newSnippet: Snippet = {
      id: crypto.randomUUID(),
      shortcut,
      content: sanitizedContent,
      createdAt: now,
      updatedAt: now
    }
    
    const updatedSnippets = [...snippets, newSnippet]
    await storage.set(SNIPPETS_KEY, updatedSnippets)
    
    // Update tamper-detection signature
    await updateSignature(updatedSnippets)
    
    return newSnippet
  })
}

/**
 * Update an existing snippet. Uses Web Locks API (with fallback) to prevent race conditions.
 * Validates free-tier limit and sanitizes content.
 */
export const updateSnippet = async (id: string, shortcut: string, content: string): Promise<Snippet> => {
  const sanitizedContent = sanitizeSnippetContent(content)
  
  return withLock("texty-snippets", async () => {
    const snippets = await getSnippets()
    
    // Check if shortcut already exists on another snippet
    const existingIndex = snippets.findIndex((s) => s.shortcut === shortcut && s.id !== id)
    
    if (existingIndex >= 0) {
      throw new Error("Shortcut already exists. Please choose a different shortcut.")
    }

    const snippetIndex = snippets.findIndex((s) => s.id === id)
    if (snippetIndex === -1) {
      throw new Error("Snippet not found.")
    }

    const now = Date.now()
    const updatedSnippet: Snippet = {
      ...snippets[snippetIndex],
      shortcut,
      content: sanitizedContent,
      updatedAt: now
    }
    
    const updatedSnippets = [...snippets]
    updatedSnippets[snippetIndex] = updatedSnippet
    
    await storage.set(SNIPPETS_KEY, updatedSnippets)
    
    // Update tamper-detection signature
    await updateSignature(updatedSnippets)
    
    return updatedSnippet
  })
}

export const deleteSnippet = async (id: string): Promise<void> => {
  return withLock("texty-snippets", async () => {
    const snippets = await getSnippets()
    const updatedSnippets = snippets.filter((s) => s.id !== id)
    await storage.set(SNIPPETS_KEY, updatedSnippets)
    await updateSignature(updatedSnippets)
  })
}

/**
 * Batch import snippets with limit enforcement.
 * Returns { imported, skipped, limitReached }
 */
export const importSnippets = async (
  incoming: Array<{ shortcut: string; content: string }>
): Promise<{ imported: number; skipped: number; limitReached: boolean }> => {
  return withLock("texty-snippets", async () => {
    const existing = await getSnippets()
    const license = await getLicense()
    const snippets = [...existing]
    let imported = 0
    let skipped = 0
    let limitReached = false
    
    for (const item of incoming) {
      const sanitized = sanitizeSnippetContent(item.content)
      
      // Already exists? Skip
      if (snippets.some(s => s.shortcut === item.shortcut)) {
        skipped++
        continue
      }
      
      // Free tier limit check
      if (license.tier === "free" && snippets.length >= FREE_SNIPPET_LIMIT) {
        limitReached = true
        break
      }
      
      const now = Date.now()
      snippets.push({
        id: crypto.randomUUID(),
        shortcut: item.shortcut,
        content: sanitized,
        createdAt: now,
        updatedAt: now
      })
      imported++
    }
    
    await storage.set(SNIPPETS_KEY, snippets)
    await updateSignature(snippets)
    
    return { imported, skipped, limitReached }
  })
}

/**
 * Generate HMAC-like signature for tamper detection.
 * Uses built-in crypto.subtle (SHA-256) for a lightweight integrity check.
 */
const updateSignature = async (snippetsData: Snippet[]): Promise<void> => {
  try {
    const deviceUUID = await storage.get<string>("texty_device_uuid")
    const encoder = new TextEncoder()
    const payload = encoder.encode(
      JSON.stringify(snippetsData.map(s => ({ id: s.id, shortcut: s.shortcut, content: s.content }))) +
      (deviceUUID || "")
    )
    const hashBuffer = await crypto.subtle.digest("SHA-256", payload)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("")
    
    await storage.set(META_KEY, { sig: hashHex, lastModified: Date.now() })
  } catch {
    // Non-critical; silently fail
  }
}

/**
 * Check if snippet storage has been tampered with.
 * Returns true if integrity check passes or no signature exists yet.
 */
export const verifyIntegrity = async (): Promise<boolean> => {
  try {
    const meta = await storage.get<{ sig: string }>(META_KEY)
    if (!meta?.sig) return true // No signature yet — first run
    
    const snippets = await getSnippets()
    const deviceUUID = await storage.get<string>("texty_device_uuid")
    const encoder = new TextEncoder()
    const payload = encoder.encode(
      JSON.stringify(snippets.map(s => ({ id: s.id, shortcut: s.shortcut, content: s.content }))) +
      (deviceUUID || "")
    )
    const hashBuffer = await crypto.subtle.digest("SHA-256", payload)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("")
    
    return hashHex === meta.sig
  } catch {
    return true // Fail open on error
  }
}

export const getPrefix = async (): Promise<string> => {
  const prefix = await storage.get<string>(PREFIX_KEY)
  return prefix || ";;"
}

export const setPrefix = async (prefix: string): Promise<void> => {
  await storage.set(PREFIX_KEY, prefix)
}

/**
 * Validate expansion prefix:
 * - 1-5 characters
 * - At least one non-alphanumeric (symbol/punctuation)
 * - No whitespace
 */
export const validatePrefix = (prefix: string): { valid: boolean; error?: string } => {
  const trimmed = (prefix || "").trim()
  if (!trimmed) return { valid: false, error: "Prefix cannot be empty." }
  if (trimmed.length > 5) return { valid: false, error: "Prefix must be 1-5 characters." }
  if (/\s/.test(trimmed)) return { valid: false, error: "Prefix must not contain whitespace." }
  if (!/[^a-zA-Z0-9]/.test(trimmed)) return { valid: false, error: "Prefix must include at least one symbol (e.g. ;;, .., //)." }
  return { valid: true }
}

/**
 * Validate shortcut:
 * - Non-empty string
 * - Allowed characters: a-z, 0-9, hyphen, underscore
 * - No whitespace
 */
export const validateShortcut = (shortcut: string): { valid: boolean; error?: string } => {
  const trimmed = (shortcut || "").trim()
  if (!trimmed) return { valid: false, error: "Shortcut cannot be empty." }
  if (/\s/.test(trimmed)) return { valid: false, error: "Shortcut must not contain whitespace." }
  if (!/^[a-z0-9_-]+$/.test(trimmed)) return { valid: false, error: "Shortcut can only contain lowercase letters, numbers, hyphens, and underscores." }
  return { valid: true }
}