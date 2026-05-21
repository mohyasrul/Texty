import type { PlasmoCSConfig } from "plasmo"
import { Storage } from "@plasmohq/storage"
import type { Snippet } from "../services/storage"
import { isSensitiveField } from "./sensitive-field"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: true, // Needs to be true for iframes like Gmail, Notion, etc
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

// Undo buffer: stores expansion history per target
type UndoEntry = {
  target: EventTarget
  originalValue: string
  originalSelectionStart: number
  expandedAt: number
  // For contentEditable
  originalTextContent?: string
  originalOffset?: number
  originalNode?: Node
}

const undoBuffer = new Map<EventTarget, UndoEntry>()
const UNDO_TTL = 5000 // 5 seconds

const loadData = async () => {
  const loadedSnippets = await storage.get<Snippet[]>("texty_snippets")
  if (loadedSnippets) snippets = loadedSnippets
  const loadedPrefix = await storage.get<string>("texty_prefix")
  if (loadedPrefix) prefix = loadedPrefix
}

// Watch for changes in storage
storage.watch({
  texty_snippets: (c) => {
    snippets = c.newValue || []
  },
  texty_prefix: (c) => {
    prefix = c.newValue || ";;"
  }
})

loadData()

// Undo handler
const handleUndoKey = (e: KeyboardEvent) => {
  // Check for Ctrl+Z or Cmd+Z (without Shift)
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    const target = e.target as EventTarget
    const entry = undoBuffer.get(target)
    
    if (entry && (Date.now() - entry.expandedAt < UNDO_TTL)) {
      e.preventDefault()
      e.stopPropagation()
      
      // Restore based on target type
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        target.value = entry.originalValue
        target.setSelectionRange(entry.originalSelectionStart, entry.originalSelectionStart)
        target.dispatchEvent(new Event('input', { bubbles: true }))
      } else if ((target as HTMLElement).isContentEditable && entry.originalNode && entry.originalTextContent !== undefined && entry.originalOffset !== undefined) {
        // Restore contentEditable
        entry.originalNode.textContent = entry.originalTextContent
        
        const selection = window.getSelection()
        if (selection) {
          const range = document.createRange()
          range.setStart(entry.originalNode, entry.originalOffset)
          range.collapse(true)
          selection.removeAllRanges()
          selection.addRange(range)
        }
        
        (target as HTMLElement).dispatchEvent(new Event('input', { bubbles: true }))
      }
      
      // Remove entry after undo
      undoBuffer.delete(target)
    }
  }
}

// Install undo listener once
document.addEventListener('keydown', handleUndoKey, true)

const handleInput = (e: Event) => {
  const target = e.target as HTMLElement
  if (!target) return

  // Security: skip sensitive fields (passwords, payment, login forms, etc.)
  if (isSensitiveField(target)) return

  try {
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      // Check if the input type supports selection (e.g. text, search, url)
      // Note: `tel` is excluded unless explicitly enabled because phone fields
      // are often adjacent to sensitive flows.
      if (target instanceof HTMLInputElement && !/^(text|search|url)$/i.test(target.type)) {
        return
      }

      const value = target.value
      const selectionStart = target.selectionStart
      
      if (selectionStart === null) return
      
      const textBeforeCursor = value.substring(0, selectionStart)
      
      // Trigger on ANY whitespace (Space, Enter, Non-breaking space)
      if (/\s$/.test(textBeforeCursor)) {
        const words = textBeforeCursor.trimEnd().split(/\s+/)
        const lastWord = words[words.length - 1]
        
        if (lastWord && lastWord.startsWith(prefix)) {
          const shortcut = lastWord.substring(prefix.length)
          const snippet = snippets.find(s => s.shortcut === shortcut)
          
          if (snippet) {
            // Get the exact trailing whitespace that triggered this
            const trailingMatch = textBeforeCursor.match(/\s+$/)
            const trailingWhitespace = trailingMatch ? trailingMatch[0] : " "
            
            // Save undo snapshot before expansion
            undoBuffer.set(target, {
              target,
              originalValue: value,
              originalSelectionStart: selectionStart,
              expandedAt: Date.now()
            })
            
            const startIndex = selectionStart - lastWord.length - trailingWhitespace.length
            const newTextBeforeCursor = value.substring(0, startIndex) + snippet.content + trailingWhitespace
            
            target.value = newTextBeforeCursor + value.substring(selectionStart)
            
            const newCursorPos = newTextBeforeCursor.length
            target.setSelectionRange(newCursorPos, newCursorPos)
            
            target.dispatchEvent(new Event('input', { bubbles: true }))
          }
        }
      }
    } else if (target.isContentEditable) {
      const selection = window.getSelection()
      if (!selection || !selection.focusNode) return
      
      const node = selection.focusNode
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || ""
        const offset = selection.focusOffset
        
        const textBeforeCursor = text.substring(0, offset)
        
        // Trigger on ANY whitespace (Space, Enter, Non-breaking space)
        if (/\s$/.test(textBeforeCursor)) {
          const words = textBeforeCursor.trimEnd().split(/\s+/)
          const lastWord = words[words.length - 1]
          
          if (lastWord && lastWord.startsWith(prefix)) {
            const shortcut = lastWord.substring(prefix.length)
            const snippet = snippets.find(s => s.shortcut === shortcut)
            
            if (snippet) {
              const trailingMatch = textBeforeCursor.match(/\s+$/)
              const trailingWhitespace = trailingMatch ? trailingMatch[0] : " "
              
              // Save undo snapshot before expansion (contentEditable)
              undoBuffer.set(target, {
                target,
                originalValue: '',
                originalSelectionStart: 0,
                originalTextContent: text,
                originalOffset: offset,
                originalNode: node,
                expandedAt: Date.now()
              })
              
              const startIndex = offset - lastWord.length - trailingWhitespace.length
              
              const range = document.createRange()
              range.setStart(node, startIndex)
              range.setEnd(node, offset)
              range.deleteContents()
              
              const frag = document.createDocumentFragment()
              const lines = snippet.content.split('\n')
              
              lines.forEach((line, i) => {
                frag.appendChild(document.createTextNode(line))
                if (i < lines.length - 1) {
                  frag.appendChild(document.createElement('br'))
                }
              })
              
              const afterNode = document.createTextNode(trailingWhitespace)
              frag.appendChild(afterNode)
              
              range.insertNode(frag)
              
              const newRange = document.createRange()
              newRange.setStart(afterNode, trailingWhitespace.length)
              newRange.collapse(true)
              selection.removeAllRanges()
              selection.addRange(newRange)
              
              target.dispatchEvent(new Event('input', { bubbles: true }))
            }
          }
        }
      }
    }
  } catch (err) {
    // Ignore DOM/selection errors
    console.debug("Texty: Ignored input parsing error", err)
  }
}

document.addEventListener('input', handleInput, true)
