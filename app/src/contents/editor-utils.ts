/**
 * Shared editor context utilities for content scripts.
 *
 * Provides `getEditorContext()` — a unified way to detect the active
 * text editor (input, textarea, or contentEditable) and extract
 * the text before the cursor, regardless of whether the cursor
 * is on a TEXT_NODE or ELEMENT_NODE (e.g. <br>, <span>).
 *
 * This solves the main bug where Facebook/Draft.js editors place
 * the caret on element nodes, causing expansion to silently fail.
 */
import type { PlasmoCSConfig } from "plasmo"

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

export type EditorMode = "input" | "textarea" | "contentEditable"

export type EditorContext = {
  /** The editor root element */
  element: HTMLElement
  /** All text from the start of the editor up to (but not including) the cursor */
  textBeforeCursor: string
  /** Text from cursor to end of editor. Used to detect just-inserted
   *  whitespace in a separate DOM node (WhatsApp, Slack split text
   *  across <span> elements) */
  textAfterCursor: string
  /** The editor mode */
  mode: EditorMode
}

/**
 * Resolve the active editor context from an event target.
 *
 * Handles three editor types:
 * 1. HTMLInputElement  (type text/search/url/email)
 * 2. HTMLTextAreaElement
 * 3. contentEditable elements (including nested children of contentEditable)
 *
 * For contentEditable, uses Range.toString() to extract text before cursor,
 * which correctly handles cursor on ELEMENT_NODE (e.g. <br>, <span>).
 *
 * Returns null if:
 * - The target is not inside any valid editor
 * - The input type is restricted (password, tel, number, etc.)
 * - There is no active selection
 * - The element is disconnected from the DOM
 */
export function getEditorContext(target: HTMLElement): EditorContext | null {
  // ── Guard: element disconnected ────────────────────────────────
  if (!target.isConnected) return null

  // ── 1. Input / Textarea ────────────────────────────────────────
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    // Skip non-textual input types
    if (target instanceof HTMLInputElement && !/^(text|search|url|email)$/i.test(target.type)) {
      return null
    }

    const ss = target.selectionStart
    if (ss === null) return null

    return {
      element: target,
      textBeforeCursor: target.value.substring(0, ss),
      textAfterCursor: target.value.substring(ss),
      mode: target instanceof HTMLTextAreaElement ? "textarea" : "input"
    }
  }

  // ── 2. ContentEditable ─────────────────────────────────────────
  // Walk up the DOM tree to find the contentEditable ancestor.
  // This handles the case where e.target is a <span> or other child
  // of the actual contentEditable div.
  const editable = target.closest("[contenteditable=\"true\"]") as HTMLElement | null
  const root = editable || ((target as HTMLElement).isContentEditable ? target : null)

  if (!root) return null

  const doc = root.ownerDocument || document
  const win = doc.defaultView || window

  // Get selection
  const sel = win.getSelection()
  if (!sel || sel.rangeCount === 0) return null

  const range = sel.getRangeAt(0)

  // Guard: selection must be inside the editor
  if (!root.contains(range.startContainer)) return null

  // Create a range from the start of the editor to the cursor
  const prefixRange = doc.createRange()
  prefixRange.setStart(root, 0)
  prefixRange.setEnd(range.startContainer, range.startOffset)

  const textBeforeCursor = prefixRange.toString()

  // Also capture text after cursor for edge-case detection:
  // when editors split text across DOM nodes (WhatsApp, Slack),
  // a just-inserted space may be in a separate <span> with the
  // cursor at the boundary — textBeforeCursor won't include it.
  const suffixRange = doc.createRange()
  suffixRange.setStart(range.startContainer, range.startOffset)
  if (root.lastChild) {
    suffixRange.setEndAfter(root.lastChild)
  } else {
    suffixRange.setEnd(root, 0)
  }
  const textAfterCursor = suffixRange.toString()

  return {
    element: root,
    textBeforeCursor,
    textAfterCursor,
    mode: "contentEditable"
  }
}

/**
 * Find all contentEditable and role=textbox editors currently in the DOM.
 * Used by MutationObserver to detect new editors.
 */
export function findAllEditors(root: Document | Element | ShadowRoot = document): HTMLElement[] {
  const editors: HTMLElement[] = []

  // Select all known editor patterns
  const selector = [
    '[contenteditable="true"]',
    '[role="textbox"]',
    'div[contenteditable]' // catch contenteditable="" (empty value = inherited true, but still editable)
  ].join(", ")

  root.querySelectorAll(selector).forEach(el => {
    if (el instanceof HTMLElement && el.isConnected) {
      editors.push(el)
    }
  })

  return editors
}

/**
 * Check if the given element is inside a contentEditable region.
 * More robust than isContentEditable alone because it walks ancestors.
 */
export function isInsideContentEditable(el: HTMLElement): boolean {
  return el.closest('[contenteditable="true"]') !== null || el.isContentEditable
}

/**
 * Insert text into a contentEditable editor using execCommand,
 * which routes through the browser's editing pipeline so that
 * frameworks (Draft.js, Quill, Slate, ProseMirror) can intercept
 * and update their internal state correctly.
 *
 * Falls back to direct DOM manipulation if execCommand is unavailable.
 *
 * @param editorRoot — the contentEditable root element
 * @param replaceRange — the Range covering text to replace (will be selected)
 * @param replacementText — the text to insert in place of the selection
 * @returns true if insertion was successful
 */
export function insertIntoContentEditable(
  editorRoot: HTMLElement,
  replaceRange: Range,
  replacementText: string
): boolean {
  const doc = editorRoot.ownerDocument || document
  const win = doc.defaultView || window
  const sel = win.getSelection()
  if (!sel) return false

  // Focus the editor — required for execCommand to work
  try {
    editorRoot.focus()
  } catch {
    // Some editors may prevent focus, continue anyway
  }

  // Select the range to replace
  sel.removeAllRanges()
  sel.addRange(replaceRange)

  // Use execCommand('insertText') — this goes through the browser's
  // editing pipeline and triggers beforeinput/input events that
  // frameworks (Draft.js, Quill, Slate.js) intercept.
  try {
    // 1. Delete the selection first to force controlled editors (Draft.js/Lexical)
    //    to synchronize their internal selection and delete the shortcut text.
    doc.execCommand("delete", false)

    // 2. Insert the replacement text at the newly synchronized selection point.
    const success = doc.execCommand("insertText", false, replacementText)
    if (success) return true
  } catch {
    // execCommand may throw in some contexts (e.g., designMode="off")
  }

  // Fallback: direct DOM manipulation
  // This won't work with Draft.js but may work with simpler editors
  try {
    replaceRange.deleteContents()

    const frag = doc.createDocumentFragment()
    const lines = replacementText.split("\n")

    lines.forEach((line, i) => {
      frag.appendChild(doc.createTextNode(line))
      if (i < lines.length - 1) {
        frag.appendChild(doc.createElement("br"))
      }
    })

    replaceRange.insertNode(frag)
    return true
  } catch {
    return false
  }
}