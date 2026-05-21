import type { PlasmoCSConfig } from "plasmo"
import { useEffect, useState, useRef, useCallback } from "react"
import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/hook"
import type { Snippet } from "../services/storage"
import { isSensitiveField } from "./sensitive-field"
import cssText from "data-text:~style.css"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: false,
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
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const activeElementRef = useRef<HTMLElement | null>(null)
  
  // Track if we've dispatched the active state
  const isActiveRef = useRef(false)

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

  // Throttled: compute position update via RAF
  const updatePosition = useCallback(throttleRAF((target: HTMLElement) => {
    let rect: DOMRect | null = null
    if (target.isContentEditable) {
      const selection = window.getSelection()
      if (selection && selection.rangeCount > 0) {
        rect = selection.getRangeAt(0).getBoundingClientRect()
      }
    } else {
      rect = getCachedRect(target)
    }

    if (rect) {
      setPosition({
        top: rect.bottom + window.scrollY + 5,
        left: rect.left + window.scrollX
      })
    }
  }), [])

  useEffect(() => {
    const handleInput = (e: Event) => {
      const target = e.target as HTMLElement
      if (!target) return

      // Security: skip sensitive fields
      if (isSensitiveField(target)) return
      
      // Performance: skip if recently expanded
      const lastExpanded = (target as HTMLElement).dataset?.textyJustExpanded
      if (lastExpanded && (Date.now() - parseInt(lastExpanded)) < 50) {
        return
      }

      let textBeforeCursor = ""

      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        // Security: exclude password and restricted input types
        if (target instanceof HTMLInputElement && !/^(text|search|url)$/i.test(target.type)) return
        const selectionStart = target.selectionStart
        if (selectionStart === null) return
        textBeforeCursor = target.value.substring(0, selectionStart)
      } else if (target.isContentEditable) {
        const selection = window.getSelection()
        if (selection && selection.focusNode && selection.focusNode.nodeType === Node.TEXT_NODE) {
          textBeforeCursor = selection.focusNode.textContent?.substring(0, selection.focusOffset) || ""
        }
      }

      if (!textBeforeCursor) return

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
    document.addEventListener("keydown", handleKeyDown, true)

    return () => {
      document.removeEventListener("input", handleInput, true)
      document.removeEventListener("keydown", handleKeyDown, true)
    }
  }, [prefix, visible, filteredSnippets, selectedIndex, updatePosition])

  const insertSnippet = (snippet: Snippet) => {
    if (!snippet || !activeElementRef.current) return
    const target = activeElementRef.current

    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      const value = target.value
      const selectionStart = target.selectionStart
      if (selectionStart !== null) {
        const textBeforeCursor = value.substring(0, selectionStart)
        const words = textBeforeCursor.trimEnd().split(/\s+/)
        const lastWord = words[words.length - 1]
        
        const startIndex = selectionStart - lastWord.length
        const newTextBeforeCursor = value.substring(0, startIndex) + snippet.content + ' '
        
        target.value = newTextBeforeCursor + value.substring(selectionStart)
        
        // Mark for race protection
        ;(target as HTMLElement).dataset.textyJustExpanded = String(Date.now())
        
        const newCursorPos = newTextBeforeCursor.length
        target.setSelectionRange(newCursorPos, newCursorPos)
        target.dispatchEvent(new Event('input', { bubbles: true }))
      }
    } else if (target.isContentEditable) {
      const selection = window.getSelection()
      if (selection && selection.focusNode && selection.focusNode.nodeType === Node.TEXT_NODE) {
        const node = selection.focusNode
        const text = node.textContent || ""
        const offset = selection.focusOffset
        
        const textBeforeCursor = text.substring(0, offset)
        const words = textBeforeCursor.trimEnd().split(/\s+/)
        const lastWord = words[words.length - 1]
        
        const startIndex = offset - lastWord.length
        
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
        
        const afterNode = document.createTextNode(' ')
        frag.appendChild(afterNode)
        
        range.insertNode(frag)
        
        // Mark for race protection
        ;(target as HTMLElement).dataset.textyJustExpanded = String(Date.now())
        
        const newRange = document.createRange()
        newRange.setStart(afterNode, 1)
        newRange.collapse(true)
        selection.removeAllRanges()
        selection.addRange(newRange)
        
        target.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }

    setVisible(false)
    setQuery("")
  }

  if (!visible || filteredSnippets.length === 0) return null

  return (
    <div 
      className="fixed z-[999999] w-64 bg-cream border border-sand rounded-xl shadow-2xl overflow-hidden text-sm font-body"
      style={{ top: position.top, left: position.left }}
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