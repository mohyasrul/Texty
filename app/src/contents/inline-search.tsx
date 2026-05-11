import type { PlasmoCSConfig } from "plasmo"
import { useEffect, useState, useRef } from "react"
import { Storage } from "@plasmohq/storage"
import { useStorage } from "@plasmohq/storage/hook"
import type { Snippet } from "../services/storage"
import cssText from "data-text:~style.css"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: true
}

export const getStyle = () => {
  const style = document.createElement("style")
  style.textContent = cssText
  return style
}

const storage = new Storage({ area: "local" })

export default function InlineSearch() {
  const [snippets] = useStorage<Snippet[]>({ key: "texty_snippets", instance: storage }, [])
  const [prefix] = useStorage<string>({ key: "texty_prefix", instance: storage }, ";;")
  
  const [query, setQuery] = useState("")
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const activeElementRef = useRef<HTMLElement | null>(null)

  const filteredSnippets = snippets.filter(s => 
    s.shortcut.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5)

  useEffect(() => {
    const handleInput = (e: Event) => {
      const target = e.target as HTMLElement
      if (!target) return

      let textBeforeCursor = ""

      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        if (target instanceof HTMLInputElement && !/^(text|search|url|tel|password)$/i.test(target.type)) return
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

      if (lastWord && lastWord.startsWith(prefix) && lastWord.length > prefix.length) {
        const currentQuery = lastWord.substring(prefix.length)
        setQuery(currentQuery)
        setVisible(true)
        setSelectedIndex(0)
        activeElementRef.current = target

        // Attempt to get coordinates
        let rect: DOMRect | null = null
        if (target.isContentEditable) {
          const selection = window.getSelection()
          if (selection && selection.rangeCount > 0) {
            rect = selection.getRangeAt(0).getBoundingClientRect()
          }
        } else {
          rect = target.getBoundingClientRect()
        }

        if (rect) {
          setPosition({
            top: rect.bottom + window.scrollY + 5,
            left: rect.left + window.scrollX
          })
        }
      } else {
        setVisible(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!visible) return

      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex(prev => (prev + 1) % filteredSnippets.length)
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex(prev => (prev - 1 + filteredSnippets.length) % filteredSnippets.length)
      } else if (e.key === "Enter") {
        e.preventDefault()
        e.stopPropagation()
        insertSnippet(filteredSnippets[selectedIndex])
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
  }, [prefix, visible, filteredSnippets, selectedIndex])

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
