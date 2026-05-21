import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock @plasmohq/storage
const mockStore: Record<string, any> = {}
vi.mock("@plasmohq/storage", () => ({
  Storage: vi.fn().mockImplementation(() => ({
    get: vi.fn(async (key: string) => mockStore[key] ?? null),
    set: vi.fn(async (key: string, value: any) => {
      mockStore[key] = value
    }),
  })),
}))

// Mock fetch
const mockFetch = vi.fn()
vi.stubGlobal("fetch", mockFetch)

// Mock crypto
const mockDigestFn = vi.fn().mockResolvedValue(new Uint8Array(16).buffer)
vi.stubGlobal("crypto", {
  randomUUID: () => "00000000-0000-0000-0000-000000000000",
  subtle: { digest: mockDigestFn },
  getRandomValues: (arr: Uint8Array) => arr,
})

// Mock chrome.runtime.id
vi.stubGlobal("chrome", {
  runtime: { id: "test-extension-id" },
})

beforeEach(() => {
  Object.keys(mockStore).forEach(k => delete mockStore[k])
  mockFetch.mockReset()
  mockDigestFn.mockResolvedValue(new Uint8Array(16).buffer)
})

const { fetchWithTimeout, getLicense, setLicense, activate, deactivate } = await import("../license")

describe("fetchWithTimeout", () => {
  it("throws REQUEST_TIMEOUT on abort", async () => {
    // Mock fetch that checks for AbortSignal and rejects when aborted
    mockFetch.mockImplementation((_url: string, opts?: RequestInit) => {
      return new Promise((_resolve, reject) => {
        if (opts?.signal) {
          opts.signal.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted", "AbortError"))
          })
        }
        // Never resolve — simulates hung request
      })
    })
    
    await expect(
      fetchWithTimeout("https://example.com", {}, 50)
    ).rejects.toThrow("REQUEST_TIMEOUT")
  }, 10_000)

  it("returns response on success", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ valid: true, tier: "lifetime" }),
    })
    
    const response = await fetchWithTimeout("https://example.com")
    const data = await response.json()
    expect(data.valid).toBe(true)
  })
})

describe("getLicense / setLicense", () => {
  it("returns default free license when no data stored", async () => {
    const license = await getLicense()
    expect(license.tier).toBe("free")
  })

  it("returns stored license", async () => {
    await setLicense({ tier: "lifetime", licenseKey: "TXTY-AAAA-BBBB-CCCC-DDDD" })
    const license = await getLicense()
    expect(license.tier).toBe("lifetime")
    expect(license.licenseKey).toBe("TXTY-AAAA-BBBB-CCCC-DDDD")
  })
})

describe("activate", () => {
  it("throws when response is not ok", async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 })
    
    await expect(activate("TXTY-AAAA-BBBB-CCCC-DDDD", "device1")).rejects.toThrow("HTTP_500")
  })

  it("throws when JSON parse fails", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => { throw new Error("Parse error") },
    })
    
    await expect(activate("TXTY-AAAA-BBBB-CCCC-DDDD", "device1")).rejects.toThrow("INVALID_RESPONSE")
  })
})

describe("deactivate", () => {
  it("clears license optimistically", async () => {
    await setLicense({ tier: "lifetime", licenseKey: "TXTY-AAAA-BBBB-CCCC-DDDD" })
    
    await deactivate()
    
    const license = await getLicense()
    expect(license.tier).toBe("free")
  })
})