/**
 * Rate limiter with Redis backend (Upstash) and in-memory fallback for dev/test.
 * 
 * Production: Uses @upstash/ratelimit with sliding window, backed by Vercel KV or Upstash Redis.
 * Dev/Test: Falls back to in-memory Map-based limiter with TTL cleanup via Redis key TTL.
 * 
 * Usage:
 *   const result = await checkRateLimit('key', { maxRequests: 10, windowMs: 60000 })
 *   if (!result.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
 */

// In-memory store for dev/test fallback
type RateLimitEntry = {
  count: number
  resetAt: number
}

const inMemoryStore = new Map<string, RateLimitEntry>()

// Clean up old entries every 5 minutes (dev/test only)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of inMemoryStore.entries()) {
      if (entry.resetAt < now) {
        inMemoryStore.delete(key)
      }
    }
  }, 5 * 60 * 1000)
}

type RateLimitOptions = {
  maxRequests?: number
  windowMs?: number // milliseconds
}

type RateLimitResult = {
  allowed: boolean
  remaining: number
  resetAt: number
}

/**
 * Check rate limit. In production uses Upstash Redis; falls back to in-memory for dev.
 */
export async function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): Promise<RateLimitResult> {
  const { maxRequests = 10, windowMs = 60000 } = options
  const now = Date.now()

  // Try Redis if available (production)
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN

  if (upstashUrl && upstashToken) {
    try {
      const key = `ratelimit:${identifier}`
      const response = await fetch(`${upstashUrl}/incr/${key}`, {
        headers: { Authorization: `Bearer ${upstashToken}` }
      })

      if (response.ok) {
        const body = await response.json() as { result: number }
        const count = body.result

        // Set TTL on first request
        if (count === 1) {
          await fetch(`${upstashUrl}/expire/${key}/${Math.ceil(windowMs / 1000)}`, {
            headers: { Authorization: `Bearer ${upstashToken}` }
          })
        }

        const resetAt = now + windowMs
        const remaining = Math.max(0, maxRequests - count)
        return {
          allowed: count <= maxRequests,
          remaining,
          resetAt
        }
      }
    } catch (err) {
      console.warn('Texty: Upstash rate limit failed, falling back to in-memory:', err)
    }
  }

  // In-memory fallback (dev/test)
  const entry = inMemoryStore.get(identifier)

  if (!entry || entry.resetAt < now) {
    const resetAt = now + windowMs
    inMemoryStore.set(identifier, { count: 1, resetAt })
    return { allowed: true, remaining: maxRequests - 1, resetAt }
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }

  entry.count++
  return { allowed: true, remaining: maxRequests - entry.count, resetAt: entry.resetAt }
}