import type { PlasmoCSConfig } from "plasmo"
import { useEffect, useState, useRef, useCallback } from "react"
import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/hook"
import type { Snippet } from "../services/storage"
import { isSensitiveField } from "./sensitive-field"
import { getEditorContext, insertIntoContentEditable } from "./editor-utils"
import cssText from "data-text:~style.css"

export const config: any = {
  matches: ["<all_urls>"],
  all_frames: true,
  match_about_blank: true,
  exclude_matches: [
    "https://accounts.google.com/*",
    "https://login.microsoftonline.com/*",
    "https://login.live.com/*",
    "https://*.stripe.com/*",
    "https://chrome.google.com/webstore/*",
    "https://chromewebstore.google.com/*",
    "https://addons.mozilla.org/*",
    "https://microsoftedge.microsoft.com/addons/*"
  ]
}

export const getStyle = () => {
  const style = document.createElement("style")
  style.id = "texty-inline-search-styles"
  style.textContent = cssText
  return style
}

const storage = new Storage({ area: "local" })

/**
 * Performance: get cached bounding rect.
 */
let cachedRect: DOMRect | null = null
let cachedRectTarget: Element | null = null
let cachedRectTime = 0
const RECT_CACHE_TTL = 200

function clearRectCache() {
  cachedRect = null
  cachedRectTarget = null
  cachedRectTime = 0
}

let resizeTimer: ReturnType<typeof setTimeout> | null = null
if (typeof window !== "undefined") {
  window.addEventListener("resize", () => {
    if (resizeTimer) clearTimeout(resizeTimer)
    resizeTimer = setTimeout(clearRectCache, 50)
  }, { passive: true })
  window.addEventListener("scroll", clearRectCache, { passive: true })
}

function getCachedRect(el: Element): DOMRect | null {
  const now = Date.now()
  if (cachedRect && cachedRectTarget === el && (now - cachedRectTime) < RECT_CACHE_TTL) {
    return cachedRect
  }
  const rect = el.getBoundingClientRect()
  cachedRect = rect
  cachedRectTarget = el
  cachedRectTime = now
  return rect
}

/**
 * Performance: throttle with requestAnimationFrame.
 */
function throttleRAF<T extends (...args: unknown[]) => void>(fn: T): T {
  let rafId: number | null = null
  let lastArgs: unknown[] = []

  return ((...args: unknown[]) => {
    lastArgs = args
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        fn(...lastArgs)
        rafId = null
      })
    }
  }) as T
}

export default function InlineSearch() {
  const [snippets] = useStorage<Snippet[]>({ key: "texty_snippets", instance: storage }, [])
  const [prefix] = useStorage<string>({ key: "texty_prefix", instance: storage }, ";;")

  const [query, setQuery] = useState("")
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0, placement: "below" as "below" | "above" })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const activeElementRef = useRef<HTMLElement | null>(null)

  // Track if we've dispatched the active state
  const isActiveRef = useRef(false)

  // IME composition tracking
  const isComposingRef = useRef(false)

  const filteredSnippets = snippets.filter(s =>
    s.shortcut.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5)

  // Dispatch inline-search active state for expander coordination
  useEffect(() => {
    if (visible !== isActiveRef.current) {
      isActiveRef.current = visible
      document.dispatchEvent(new CustomEvent("texty:inlineSearchState", { detail: { active: visible } }))
    }
  }, [visible])

  // Listen for expander completion to close the popup
  useEffect(() => {
    const handleExpanded = () => {
      setVisible(false)
      setQuery("")
    }
    document.addEventListener("texty:expanded", handleExpanded)
    return () => document.removeEventListener("texty:expanded", handleExpanded)
  }, [])

  // Throttled: compute position update via RAF
  const updatePosition = useCallback(throttleRAF((target: HTMLElement) => {
    let rect: DOMRect | null = null
    if (target.isContentEditable || target.closest('[contenteditable="true"]')) {
      const doc = target.ownerDocument || document
      const win = doc.defaultView || window
      const selection = win.getSelection()
      if (selection && selection.rangeCount > 0) {
        rect = selection.getRangeAt(0).getBoundingClientRect()
      }
    } else {
      rect = getCachedRect(target)
    }

    if (rect) {
      const GAP = 5
      // Popup max height: header ~30px + 5 items × ~44px ≈ 250px
      const POPUP_MAX = 260
      const spaceBelow = window.innerHeight - rect.bottom
      const belowTop = rect.bottom + window.scrollY + GAP
      const aboveTop = rect.top + window.scrollY - GAP

      const placement = spaceBelow >= POPUP_MAX ? "below" : "above"

      setPosition({
        top: placement === "below" ? belowTop : aboveTop,
        left: Math.max(GAP, rect.left + window.scrollX),
        placement
      })
    }
  }), [])

  // ── Extract text before cursor using shared editor-utils ────────
  const getTextBeforeCursorFromTarget = (target: HTMLElement): string | null => {
    const ctx = getEditorContext(target)
    if (!ctx) return null
    return ctx.textBeforeCursor
  }

  useEffect(() => {
    const handleInput = (e: Event) => {
      let target = e.target as HTMLElement
      if (!target) return

      // Synchronous recovery for targets disconnected by React/Draft.js rendering
      if (!target.isConnected) {
        const doc = target.ownerDocument || document
        target = doc.activeElement as HTMLElement || target
      }

      // Security: skip sensitive fields
      if (isSensitiveField(target)) return

      // Skip during IME composition
      if (isComposingRef.current) return

      // Performance: skip if recently expanded on this target or its closest editor root — also close popup
      const editorRoot = target.closest('[contenteditable="true"]') as HTMLElement | null
      const rootElement = editorRoot || target

      const lastExpandedTarget = target.dataset?.textyJustExpanded
      const lastExpandedRoot = rootElement.dataset?.textyJustExpanded
      const lastExpandedTimeVal = Math.max(
        lastExpandedTarget ? parseInt(lastExpandedTarget) : 0,
        lastExpandedRoot ? parseInt(lastExpandedRoot) : 0
      )

      if (lastExpandedTimeVal && (Date.now() - lastExpandedTimeVal) < 1000) {
        setVisible(false)
        setQuery("")
        return
      }

      // Skip non-trusted events (synthetic) — but allow for IME fallback
      if (!e.isTrusted && e.type !== "compositionend") return

      const textBeforeCursor = getTextBeforeCursorFromTarget(target)
      if (!textBeforeCursor) {
        setVisible(false)
        return
      }

      const words = textBeforeCursor.trimEnd().split(/\s+/)
      const lastWord = words[words.length - 1]

      if (lastWord && lastWord.startsWith(prefix) && lastWord.length >= prefix.length) {
        const currentQuery = lastWord.substring(prefix.length)
        setQuery(currentQuery)
        setVisible(true)
        setSelectedIndex(0)
        activeElementRef.current = target

        // Throttled position update
        updatePosition(target)
      } else {
        setVisible(false)
      }
    }

    const handleCompositionStart = () => {
      isComposingRef.current = true
    }

    const handleCompositionEnd = (e: CompositionEvent) => {
      isComposingRef.current = false
      // After composition ends, process the final text
      if (e.target instanceof HTMLElement) {
        handleInput(e)
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!e.isTrusted) return
      let target = e.target as HTMLElement
      if (!target) return

      // Synchronous recovery for targets disconnected by React/Draft.js rendering
      if (!target.isConnected) {
        const doc = target.ownerDocument || document
        target = doc.activeElement as HTMLElement || target
      }
      handleInput(e)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!visible) return

      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex(prev => (prev + 1) % Math.max(filteredSnippets.length, 1))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex(prev => (prev - 1 + Math.max(filteredSnippets.length, 1)) % Math.max(filteredSnippets.length, 1))
      } else if (e.key === "Enter") {
        e.preventDefault()
        e.stopPropagation()
        if (filteredSnippets.length > 0 && filteredSnippets[selectedIndex]) {
          insertSnippet(filteredSnippets[selectedIndex])
        }
      } else if (e.key === "Escape") {
        setVisible(false)
      }
    }

    document.addEventListener("input", handleInput, true)
    document.addEventListener("compositionstart", handleCompositionStart, true)
    document.addEventListener("compositionend", handleCompositionEnd, true)
    document.addEventListener("keydown", handleKeyDown, true)
    document.addEventListener("keyup", handleKeyUp, true)

    // Window-level listeners for Shadow DOM
    window.addEventListener("input", handleInput as EventListener, true)
    window.addEventListener("compositionstart", handleCompositionStart, true)
    window.addEventListener("compositionend", handleCompositionEnd as unknown as EventListener, true)
    window.addEventListener("keyup", handleKeyUp, true)

    return () => {
      document.removeEventListener("input", handleInput, true)
      document.removeEventListener("compositionstart", handleCompositionStart, true)
      document.removeEventListener("compositionend", handleCompositionEnd, true)
      document.removeEventListener("keydown", handleKeyDown, true)
      document.removeEventListener("keyup", handleKeyUp, true)
      window.removeEventListener("input", handleInput as EventListener, true)
      window.removeEventListener("compositionstart", handleCompositionStart, true)
      window.removeEventListener("compositionend", handleCompositionEnd as unknown as EventListener, true)
      window.removeEventListener("keyup", handleKeyUp, true)
    }
  }, [prefix, visible, filteredSnippets, selectedIndex, updatePosition])

  const insertSnippet = (snippet: Snippet) => {
    if (!snippet || !activeElementRef.current) return
    const target = activeElementRef.current

    // Use editor-utils to get context for consistent expansion
    const ctx = getEditorContext(target)
    if (!ctx) return

    if (ctx.mode === "input" || ctx.mode === "textarea") {
      const input = ctx.element as HTMLInputElement | HTMLTextAreaElement
      const value = input.value
      const selectionStart = input.selectionStart
      if (selectionStart !== null) {
        const textBeforeCursor = ctx.textBeforeCursor
        const words = textBeforeCursor.trimEnd().split(/\s+/)
        const lastWord = words[words.length - 1]

        const startIndex = selectionStart - lastWord.length
        const newTextBeforeCursor = value.substring(0, startIndex) + snippet.content + ' '

        input.value = newTextBeforeCursor + value.substring(selectionStart)

        // Mark for race protection
        ;(target as HTMLElement).dataset.textyJustExpanded = String(Date.now())

        const newCursorPos = newTextBeforeCursor.length
        input.setSelectionRange(newCursorPos, newCursorPos)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
    } else if (ctx.mode === "contentEditable") {
      const editorRoot = ctx.element
      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0) return

      const range = sel.getRangeAt(0)

      const textBeforeCursor = ctx.textBeforeCursor
      const words = textBeforeCursor.trimEnd().split(/\s+/)
      const lastWord = words[words.length - 1]

      // Find the start position of lastWord in the editor
      const targetOffset = textBeforeCursor.lastIndexOf(lastWord)

      // Walk text nodes to find DOM position
      const walker = document.createTreeWalker(editorRoot, NodeFilter.SHOW_TEXT, null)

      const textNodes: Array<{ node: Node; text: string; startIdx: number }> = []
      let charCount = 0
      while (walker.nextNode()) {
        const node = walker.currentNode
        const text = node.textContent || ""
        textNodes.push({ node, text, startIdx: charCount })
        charCount += text.length
        if (charCount >= textBeforeCursor.length) break
      }

      let foundStartContainer: Node | null = null
      let foundStartOffset = 0

      for (const tn of textNodes) {
        const endIdx = tn.startIdx + tn.text.length
        if (targetOffset >= tn.startIdx && targetOffset <= endIdx) {
          foundStartContainer = tn.node
          foundStartOffset = targetOffset - tn.startIdx
          break
        }
      }

      if (!foundStartContainer) return

      // Range covering the shortcut text
      const doc = editorRoot.ownerDocument || document
      const deleteRange = doc.createRange()
      deleteRange.setStart(foundStartContainer, foundStartOffset)
      deleteRange.setEnd(range.startContainer, range.startOffset)

      // Use execCommand for framework-compatible insertion
      insertIntoContentEditable(editorRoot, deleteRange, snippet.content + ' ')

      // Mark for race protection on both
      const nowStr = String(Date.now())
      editorRoot.dataset.textyJustExpanded = nowStr
      ;(target as HTMLElement).dataset.textyJustExpanded = nowStr

      // Dispatch input event
      editorRoot.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        inputType: 'insertReplacementText',
        data: snippet.content + ' ',
        composed: true
      }))
    }

    setVisible(false)
    setQuery("")
  }

  if (!visible || filteredSnippets.length === 0) return null

  return (
    <div
      className="fixed z-[999999] w-64 bg-cream border border-sand rounded-xl shadow-2xl overflow-hidden text-sm font-body"
      style={{
        top: position.top,
        left: position.left,
        transform: position.placement === "above" ? "translateY(-100%)" : "none"
      }}
    >
      <div className="bg-white px-3 py-2 border-b border-sand text-[10px] text-accent font-mono font-semibold uppercase tracking-widest flex items-center gap-2">
        <svg className="w-3 h-3 text-accent/60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        {filteredSnippets.length} snippet{filteredSnippets.length !== 1 ? 's' : ''} found
      </div>
      <ul className="py-1">
        {filteredSnippets.map((snippet, idx) => (
          <li
            key={snippet.id}
            className={`px-3 py-2.5 cursor-pointer flex flex-col gap-1 transition-colors ${idx === selectedIndex ? 'bg-accent/10 border-l-2 border-accent' : 'hover:bg-sand/30 border-l-2 border-transparent'}`}
            onClick={() => insertSnippet(snippet)}
          >
            <div className="flex items-center justify-between">
              <span className={`font-mono text-xs ${idx === selectedIndex ? 'text-accent font-semibold' : 'text-ink/80'}`}>
                {prefix}{snippet.shortcut}
              </span>
              {idx === selectedIndex && (
                <span className="text-[10px] text-accent/60 font-mono">↵ Enter</span>
              )}
            </div>
            <span className="text-muted truncate text-xs">{snippet.content}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}