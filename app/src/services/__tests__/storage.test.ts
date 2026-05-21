import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock getLicense to return free tier by default  
vi.mock("../license", async (importOriginal) => {
  const actual = await importOriginal() as any
  return {
    ...actual,
    getLicense: vi.fn(async () => ({ tier: "free" })),
    FREE_SNIPPET_LIMIT: 10,
  }
})

// Mock @plasmohq/storage
const mockStore: Record<string, any> = {}
vi.mock("@plasmohq/storage", () => ({
  Storage: vi.fn().mockImplementation(() => ({
    get: vi.fn(async (key: string) => mockStore[key] ?? undefined),
    set: vi.fn(async (key: string, value: any) => {
      mockStore[key] = value
    }),
  })),
}))

// Mock crypto using vi.stubGlobal
const mockDigest = vi.fn().mockResolvedValue(new Uint8Array(32).buffer)
vi.stubGlobal("crypto", {
  randomUUID: () => "00000000-0000-0000-0000-000000000000",
  subtle: { digest: mockDigest },
  getRandomValues: (arr: Uint8Array) => arr,
})

// Mock navigator.locks
vi.stubGlobal("navigator", {
  locks: {
    request: vi.fn((_name: string, cb: () => Promise<any>) => cb()),
  },
})

beforeEach(() => {
  Object.keys(mockStore).forEach(k => delete mockStore[k])
  mockDigest.mockResolvedValue(new Uint8Array(32).buffer)
})

// Need dynamic import AFTER mocks are set up
const { sanitizeSnippetContent, saveSnippet, importSnippets, deleteSnippet, validatePrefix, validateShortcut } = await import("../storage")

describe("sanitizeSnippetContent", () => {
  it("trims whitespace", () => {
    expect(sanitizeSnippetContent("  hello  ")).toBe("hello")
  })

  it("strips control characters but keeps newlines and tabs", () => {
    const input = "hello\x00world\x01\nwith\ttab\x02"
    const result = sanitizeSnippetContent(input)
    expect(result).not.toContain("\x00")
    expect(result).not.toContain("\x01")
    expect(result).not.toContain("\x02")
    expect(result).toContain("\n")
    expect(result).toContain("\t")
  })

  it("strips bidi override characters", () => {
    const input = "normal\u202Atext\u202Ehere"
    const result = sanitizeSnippetContent(input)
    expect(result).toBe("normaltexthere")
  })

  it("normalizes line endings to LF", () => {
    expect(sanitizeSnippetContent("line1\r\nline2\rline3")).toBe("line1\nline2\nline3")
  })

  it("truncates to 10,000 characters", () => {
    const long = "x".repeat(20_000)
    expect(sanitizeSnippetContent(long).length).toBe(10_000)
  })
})

describe("saveSnippet", () => {
  it("rejects duplicate shortcuts", async () => {
    mockStore["texty_snippets"] = [{
      shortcut: "test",
      content: "content",
      id: "1",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }]
    mockStore["texty_license"] = { tier: "free" }

    await expect(saveSnippet("test", "new content")).rejects.toThrow("Shortcut already exists")
  })

  it("rejects when free limit reached", async () => {
    mockStore["texty_snippets"] = Array.from({ length: 10 }, (_, i) => ({
      shortcut: `s${i}`,
      content: `c${i}`,
      id: `${i}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }))
    mockStore["texty_license"] = { tier: "free" }

    await expect(saveSnippet("new", "content")).rejects.toThrow("FREE_LIMIT_REACHED")
  })

  it("saves successfully when under limit", async () => {
    mockStore["texty_snippets"] = []
    mockStore["texty_license"] = { tier: "free" }

    const result = await saveSnippet("new", "content")
    expect(result.shortcut).toBe("new")
    expect(result.content).toBe("content")
  })
})

describe("importSnippets", () => {
  it("enforces free limit during import", async () => {
    mockStore["texty_snippets"] = Array.from({ length: 8 }, (_, i) => ({
      shortcut: `s${i}`,
      content: `c${i}`,
      id: `${i}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }))
    mockStore["texty_license"] = { tier: "free" }

    const incoming = Array.from({ length: 5 }, (_, i) => ({
      shortcut: `new${i}`,
      content: `new content ${i}`,
    }))

    const result = await importSnippets(incoming)
    expect(result.imported).toBe(2)
    expect(result.limitReached).toBe(true)
  })
})

describe("deleteSnippet", () => {
  it("removes snippet by id and updates metadata", async () => {
    mockStore["texty_snippets"] = [{
      shortcut: "test",
      content: "content",
      id: "id-to-delete",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }]
    mockStore["texty_license"] = { tier: "free" }
    mockStore["texty_device_uuid"] = "test-uuid"

    await deleteSnippet("id-to-delete")

    const updated = mockStore["texty_snippets"]
    expect(updated).toHaveLength(0)

    // Verify meta was updated
    const meta = mockStore["texty_meta"]
    expect(meta).toBeDefined()
    expect(meta.sig).toBeDefined()
    expect(meta.lastModified).toBeDefined()
  })
})

describe("validatePrefix", () => {
  it("rejects empty prefix", () => {
    expect(validatePrefix("").valid).toBe(false)
    expect(validatePrefix("   ").valid).toBe(false)
  })

  it("rejects prefix longer than 5 characters", () => {
    expect(validatePrefix("abcdef").valid).toBe(false)
  })

  it("rejects prefix without symbols", () => {
    expect(validatePrefix("abc12").valid).toBe(false)
  })

  it("rejects prefix with whitespace", () => {
    expect(validatePrefix("a b").valid).toBe(false)
  })

  it("accepts valid prefix ;;", () => {
    expect(validatePrefix(";;").valid).toBe(true)
  })

  it("accepts valid prefix ..", () => {
    expect(validatePrefix("..").valid).toBe(true)
  })

  it("accepts valid prefix with mixed symbols", () => {
    expect(validatePrefix("//ab").valid).toBe(true)
  })
})

describe("validateShortcut", () => {
  it("rejects empty shortcut", () => {
    expect(validateShortcut("").valid).toBe(false)
  })

  it("rejects shortcut with uppercase", () => {
    expect(validateShortcut("Hello").valid).toBe(false)
  })

  it("rejects shortcut with spaces", () => {
    expect(validateShortcut("my shortcut").valid).toBe(false)
  })

  it("rejects shortcut with symbols", () => {
    expect(validateShortcut("hello!").valid).toBe(false)
  })

  it("accepts valid alphanumeric shortcut", () => {
    expect(validateShortcut("test123").valid).toBe(true)
  })

  it("accepts shortcut with hyphens and underscores", () => {
    expect(validateShortcut("my-snippet_name").valid).toBe(true)
  })
})

describe("saveSnippet with locks unavailable", () => {
  it("saves successfully when navigator.locks is unavailable", async () => {
    // Remove locks from navigator
    const origNavigator = globalThis.navigator
    vi.stubGlobal("navigator", {
      ...origNavigator,
      locks: undefined,
    })

    mockStore["texty_snippets"] = []
    mockStore["texty_license"] = { tier: "free" }

    // Need to re-import after mock change
    const mod = await import("../storage")
    const result = await mod.saveSnippet("fallback", "fallback content")

    expect(result.shortcut).toBe("fallback")
    expect(result.content).toBe("fallback content")

    // Restore navigator
    vi.stubGlobal("navigator", origNavigator)
  })
})