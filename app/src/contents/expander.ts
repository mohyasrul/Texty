import type { PlasmoCSConfig } from "plasmo"
import { Storage } from "@plasmohq/storage"
import type { Snippet } from "../services/storage"
import { isSensitiveField } from "./sensitive-field"
import { getEditorContext, insertIntoContentEditable, type EditorContext } from "./editor-utils"
import { observeEditors } from "./editor-observer"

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

const storage = new Storage({ area: "local" })

let snippets: Snippet[] = []
let prefix = ";;"
let lastExpandedTime = 0
let isExpanding = false

// ── Undo buffer ──────────────────────────────────────────────────
type UndoEntry = {
  target: EventTarget
  originalValue: string
  originalSelectionStart: number
  expandedAt: number
  // For contentEditable
  originalTextContent?: string
  originalOffset?: number
  originalNode?: Node
  insertedNodes?: Node[]
}

const undoBuffer = new Map<EventTarget, UndoEntry>()
const UNDO_TTL = 5000

// ── IME composition tracking ─────────────────────────────────────
let isComposing = false

// ── Data loading ─────────────────────────────────────────────────
const loadData = async () => {
  const loadedSnippets = await storage.get<Snippet[]>("texty_snippets")
  if (loadedSnippets) snippets = loadedSnippets
  const loadedPrefix = await storage.get<string>("texty_prefix")
  if (loadedPrefix) prefix = loadedPrefix
}

storage.watch({
  texty_snippets: (c) => {
    snippets = c.newValue || []
  },
  texty_prefix: (c) => {
    prefix = c.newValue || ";;"
  }
})

loadData()

// ── Undo handler ─────────────────────────────────────────────────
const handleUndoKey = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    const target = e.target as EventTarget
    const entry = undoBuffer.get(target)

    if (entry && (Date.now() - entry.expandedAt < UNDO_TTL)) {
      e.preventDefault()
      e.stopPropagation()

      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        target.value = entry.originalValue
        target.setSelectionRange(entry.originalSelectionStart, entry.originalSelectionStart)
        target.dispatchEvent(new Event('input', { bubbles: true }))
      } else if ((target as HTMLElement).isContentEditable && entry.originalNode && entry.originalTextContent !== undefined && entry.originalOffset !== undefined) {
        if (entry.insertedNodes) {
          for (const n of entry.insertedNodes) {
            if (n.parentNode) {
              n.parentNode.removeChild(n)
            }
          }
        }

        entry.originalNode.textContent = entry.originalTextContent

        const doc = entry.originalNode.ownerDocument || document
        const win = doc.defaultView || window
        const selection = win.getSelection()
        if (selection) {
          const range = doc.createRange()
          range.setStart(entry.originalNode, entry.originalOffset)
          range.collapse(true)
          selection.removeAllRanges()
          selection.addRange(range)
        }

        (target as HTMLElement).dispatchEvent(new Event('input', { bubbles: true }))
      }

      undoBuffer.delete(target)
    }
  }
}

// ── IME composition handlers ─────────────────────────────────────
const handleCompositionStart = () => {
  isComposing = true
}

const handleCompositionEnd = (e: CompositionEvent) => {
  isComposing = false
  // After composition ends, process the final text by re-running
  // the input handler on the composition target
  if (e.target instanceof HTMLElement) {
    processExpansion(e.target)
  }
}

// ── Core: Find and execute snippet expansion ─────────────────────
const findSnippet = (ctx: EditorContext): Snippet | null => {
  const text = ctx.textBeforeCursor

  // Normal trigger: text ends with whitespace (Space, Enter, etc.)
  if (/\s$/.test(text)) {
    const words = text.trimEnd().split(/\s+/)
    const lastWord = words[words.length - 1]
    if (!lastWord || !lastWord.startsWith(prefix)) return null
    const shortcut = lastWord.substring(prefix.length)
    return snippets.find(s => s.shortcut === shortcut) || null
  }

  // Edge case: space just inserted but in a separate DOM node
  // (WhatsApp Web, Slack split text across <span> elements —
  //  cursor lands between <span>word</span> and <span> </span>)
  if (ctx.textAfterCursor && /^\s/.test(ctx.textAfterCursor)) {
    // Treat first char of textAfterCursor as the trailing whitespace
    const textWithTrigger = text + ctx.textAfterCursor[0]
    const words = textWithTrigger.trimEnd().split(/\s+/)
    const lastWord = words[words.length - 1]
    if (!lastWord || !lastWord.startsWith(prefix)) return null
    const shortcut = lastWord.substring(prefix.length)
    return snippets.find(s => s.shortcut === shortcut) || null
  }

  return null
}

const getTrailingWhitespace = (text: string, _textAfterCursor?: string): string => {
  const match = text.match(/\s+$/)
  if (match) return match[0]
  // Whitespace is in textAfterCursor (separate DOM node), already in DOM
  return ""
}

// ── Perform expansion ────────────────────────────────────────────
const performExpansion = (ctx: EditorContext, snippet: Snippet): void => {
  lastExpandedTime = Date.now()
  const { element, textBeforeCursor, textAfterCursor, mode } = ctx
  const trailingWs = getTrailingWhitespace(textBeforeCursor, textAfterCursor)

  const words = textBeforeCursor.trimEnd().split(/\s+/)
  const lastWord = words[words.length - 1]
  // position of lastWord within textBeforeCursor (from the left)
  const lastWordStartInBefore = textBeforeCursor.lastIndexOf(lastWord)

  if (mode === "input" || mode === "textarea") {
    const target = element as HTMLInputElement | HTMLTextAreaElement
    const value = target.value
    const selectionStart = target.selectionStart
    if (selectionStart === null) return

    // Save undo snapshot
    undoBuffer.set(target, {
      target,
      originalValue: value,
      originalSelectionStart: selectionStart,
      expandedAt: Date.now()
    })

    const startIndex = selectionStart - (textBeforeCursor.length - lastWordStartInBefore)
    const newTextBeforeCursor = value.substring(0, startIndex) + snippet.content + trailingWs

    target.value = newTextBeforeCursor + value.substring(selectionStart)
    const newCursorPos = newTextBeforeCursor.length
    target.setSelectionRange(newCursorPos, newCursorPos)
    target.dispatchEvent(new Event('input', { bubbles: true }))

    // Signal inline-search to close its popup
    document.dispatchEvent(new CustomEvent('texty:expanded'))

  } else if (mode === "contentEditable") {
    const editorRoot = element
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return

    const range = sel.getRangeAt(0)
    const targetOffset = lastWordStartInBefore

    // Walk text nodes to find the DOM position matching targetOffset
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

    // Range covering shortcut + trailing whitespace
    const doc = editorRoot.ownerDocument || document
    const deleteRange = doc.createRange()
    deleteRange.setStart(foundStartContainer, foundStartOffset)
    deleteRange.setEnd(range.startContainer, range.startOffset)

    // Save undo snapshot (pre-insertion state)
    undoBuffer.set(editorRoot, {
      target: editorRoot,
      originalValue: '',
      originalSelectionStart: 0,
      originalTextContent: editorRoot.textContent || '',
      originalOffset: foundStartOffset,
      originalNode: foundStartContainer,
      insertedNodes: [],
      expandedAt: Date.now()
    })

    // Use execCommand-based insertion for framework compatibility
    // (Draft.js, Quill, Slate.js intercept execCommand and update internal state)
    insertIntoContentEditable(editorRoot, deleteRange, snippet.content + trailingWs)

    // Dispatch events to notify frameworks of the change
    editorRoot.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      inputType: 'insertReplacementText',
      data: snippet.content + trailingWs,
      composed: true
    }))

    // Signal inline-search to close its popup
    document.dispatchEvent(new CustomEvent('texty:expanded'))
  }

  // Save expansion timestamp on the editor element to prevent duplication
  element.dataset.textyJustExpanded = String(Date.now())
}

// ── Main entry point: process expansion ──────────────────────────
const processExpansion = (target: HTMLElement): void => {
  if (isExpanding) return

  // Security: skip sensitive fields
  if (isSensitiveField(target)) return

  // Skip during IME composition
  if (isComposing) return

  // Skip if recently expanded on this target or its closest editor root (duplicate protection)
  const editorRoot = target.closest('[contenteditable="true"]') as HTMLElement | null
  const rootElement = editorRoot || target

  const lastExpandedTarget = target.dataset?.textyJustExpanded
  const lastExpandedRoot = rootElement.dataset?.textyJustExpanded
  const lastExpandedTimeVal = Math.max(
    lastExpandedTarget ? parseInt(lastExpandedTarget) : 0,
    lastExpandedRoot ? parseInt(lastExpandedRoot) : 0
  )

  if (lastExpandedTimeVal && (Date.now() - lastExpandedTimeVal) < 1000) {
    return
  }

  try {
    const ctx = getEditorContext(target)
    if (!ctx) return

    const snippet = findSnippet(ctx)
    if (!snippet) return

    isExpanding = true
    try {
      performExpansion(ctx, snippet)
      // Set the lock on both the editor root and the leaf target
      const nowStr = String(Date.now())
      ctx.element.dataset.textyJustExpanded = nowStr
      target.dataset.textyJustExpanded = nowStr
    } finally {
      isExpanding = false
    }
  } catch (err) {
    console.debug("Texty: Ignored expansion error", err)
  }
}

// ── Input event handler ──────────────────────────────────────────
const handleInput = (e: Event) => {
  if (!e.isTrusted) return
  let target = e.target as HTMLElement
  if (!target) return

  // Synchronous recovery for targets disconnected by React/Draft.js rendering
  if (!target.isConnected) {
    const doc = target.ownerDocument || document
    target = doc.activeElement as HTMLElement || target
  }

  processExpansion(target)
}

// ── KeyDown Trigger handler (intercept Space/Enter before browser/Draft.js insert them) ──
const handleTriggerKeyDown = (e: KeyboardEvent) => {
  if (!e.isTrusted) return
  if (e.key !== " " && e.key !== "Enter") return
  if (e.ctrlKey || e.metaKey || e.altKey) return // Ignore keyboard shortcuts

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
  if (isComposing) return

  // Skip if recently expanded on this target or its closest editor root (duplicate protection)
  const editorRoot = target.closest('[contenteditable="true"]') as HTMLElement | null
  const rootElement = editorRoot || target

  const lastExpandedTarget = target.dataset?.textyJustExpanded
  const lastExpandedRoot = rootElement.dataset?.textyJustExpanded
  const lastExpandedTimeVal = Math.max(
    lastExpandedTarget ? parseInt(lastExpandedTarget) : 0,
    lastExpandedRoot ? parseInt(lastExpandedRoot) : 0
  )

  if (lastExpandedTimeVal && (Date.now() - lastExpandedTimeVal) < 1000) {
    return
  }

  try {
    const ctx = getEditorContext(target)
    if (!ctx) return

    // Since this is keydown, the trigger space/enter has not been inserted yet.
    // So the text before the cursor is exactly the shortcut (no trailing whitespace).
    const text = ctx.textBeforeCursor
    const words = text.split(/\s+/)
    const lastWord = words[words.length - 1]
    if (!lastWord || !lastWord.startsWith(prefix)) return

    const shortcut = lastWord.substring(prefix.length)
    const snippet = snippets.find(s => s.shortcut === shortcut)
    if (!snippet) return

    // Found match! Intercept the keystroke to prevent Draft.js collision
    e.preventDefault()
    e.stopPropagation()

    const triggerChar = e.key === "Enter" ? "\n" : " "

    // Perform expansion
    isExpanding = true
    try {
      const targetOffset = text.lastIndexOf(lastWord)

      if (ctx.mode === "input" || ctx.mode === "textarea") {
        const input = ctx.element as HTMLInputElement | HTMLTextAreaElement
        const value = input.value
        const selectionStart = input.selectionStart
        if (selectionStart === null) return

        // Save undo snapshot
        undoBuffer.set(input, {
          target: input,
          originalValue: value,
          originalSelectionStart: selectionStart,
          expandedAt: Date.now()
        })

        const startIndex = selectionStart - lastWord.length
        const newTextBeforeCursor = value.substring(0, startIndex) + snippet.content + triggerChar

        input.value = newTextBeforeCursor + value.substring(selectionStart)
        const newCursorPos = newTextBeforeCursor.length
        input.setSelectionRange(newCursorPos, newCursorPos)
        input.dispatchEvent(new Event('input', { bubbles: true }))

        // Signal inline-search to close its popup
        document.dispatchEvent(new CustomEvent('texty:expanded'))
      } else if (ctx.mode === "contentEditable") {
        const sel = window.getSelection()
        if (!sel || sel.rangeCount === 0) return

        const range = sel.getRangeAt(0)

        // Walk text nodes to find DOM position of targetOffset
        const walker = document.createTreeWalker(ctx.element, NodeFilter.SHOW_TEXT, null)
        const textNodes: Array<{ node: Node; text: string; startIdx: number }> = []
        let charCount = 0
        while (walker.nextNode()) {
          const node = walker.currentNode
          const textNodeContent = node.textContent || ""
          textNodes.push({ node, text: textNodeContent, startIdx: charCount })
          charCount += textNodeContent.length
          if (charCount >= text.length) break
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

        const doc = ctx.element.ownerDocument || document
        const deleteRange = doc.createRange()
        deleteRange.setStart(foundStartContainer, foundStartOffset)
        deleteRange.setEnd(range.startContainer, range.startOffset)

        // Save undo snapshot (pre-insertion state)
        undoBuffer.set(ctx.element, {
          target: ctx.element,
          originalValue: '',
          originalSelectionStart: 0,
          originalTextContent: ctx.element.textContent || '',
          originalOffset: foundStartOffset,
          originalNode: foundStartContainer,
          insertedNodes: [],
          expandedAt: Date.now()
        })

        // Use execCommand-based insertion for framework compatibility
        insertIntoContentEditable(ctx.element, deleteRange, snippet.content + triggerChar)

        // Dispatch events to notify frameworks of the change
        ctx.element.dispatchEvent(new InputEvent('input', {
          bubbles: true,
          inputType: 'insertReplacementText',
          data: snippet.content + triggerChar,
          composed: true
        }))

        // Signal inline-search to close its popup
        document.dispatchEvent(new CustomEvent('texty:expanded'))
      }

      // Set the lock on both the editor root and the leaf target
      const nowStr = String(Date.now())
      ctx.element.dataset.textyJustExpanded = nowStr
      target.dataset.textyJustExpanded = nowStr
    } finally {
      isExpanding = false
    }
  } catch (err) {
    console.debug("Texty: Ignored keydown expansion error", err)
  }
}

// ── KeyUp event handler ──────────────────────────────────────────
const handleKeyUp = (e: KeyboardEvent) => {
  if (!e.isTrusted) return
  let target = e.target as HTMLElement
  if (!target) return

  // Synchronous recovery for targets disconnected by React/Draft.js rendering
  if (!target.isConnected) {
    const doc = target.ownerDocument || document
    target = doc.activeElement as HTMLElement || target
  }

  processExpansion(target)
}

// ── Attach listeners ─────────────────────────────────────────────
// Document-level capture phase (standard)
document.addEventListener('keydown', handleUndoKey, true)
document.addEventListener('keydown', handleTriggerKeyDown, true)
document.addEventListener('input', handleInput, true)
document.addEventListener('keyup', handleKeyUp, true)

// IME composition events
document.addEventListener('compositionstart', handleCompositionStart, true)
document.addEventListener('compositionend', handleCompositionEnd, true)

// Window-level listener for Shadow DOM events that get retargeted
window.addEventListener('keydown', handleUndoKey, true)
window.addEventListener('keydown', handleTriggerKeyDown, true)
window.addEventListener('input', handleInput, true)
window.addEventListener('keyup', handleKeyUp, true)
window.addEventListener('compositionstart', handleCompositionStart, true)
window.addEventListener('compositionend', handleCompositionEnd as unknown as EventListener, true)

// ── Dynamic editor observer ──────────────────────────────────────
let disconnectObserver: (() => void) | null = null

const initObserver = () => {
  if (document.body) {
    disconnectObserver = observeEditors((editor) => {
      // New editor appeared — no need to re-attach listeners since
      // they are on document/window, but log for debugging
      console.debug("Texty: Detected new editor", editor.tagName, editor.getAttribute("role"))
    })
  } else {
    // Body not ready yet; retry on DOMContentLoaded
    document.addEventListener("DOMContentLoaded", initObserver, { once: true })
  }
}

initObserver()

// Cleanup on navigation (content script unload)
// Note: in practice, Plasmo content scripts don't have a standard
// unload hook, but we keep the disconnect reference for completeness.
if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", () => {
    disconnectObserver?.()
  })
}