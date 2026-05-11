import type { PlasmoCSConfig } from "plasmo"
import { Storage } from "@plasmohq/storage"
import type { Snippet } from "../services/storage"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: true
}

const storage = new Storage({ area: "local" })

let snippets: Snippet[] = []
let prefix = ";;"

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

const handleInput = (e: Event) => {
  const target = e.target as HTMLElement
  if (!target) return

  try {
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      // Check if the input type supports selection (e.g. text, search, url, tel, password)
      if (target instanceof HTMLInputElement && !/^(text|search|url|tel|password)$/i.test(target.type)) {
        return
      }

      const value = target.value
      const selectionStart = target.selectionStart
      
      if (selectionStart === null) return
      
      const textBeforeCursor = value.substring(0, selectionStart)
      
      if (textBeforeCursor.endsWith(' ')) {
        const words = textBeforeCursor.trimEnd().split(/\s+/)
        const lastWord = words[words.length - 1]
        
        if (lastWord && lastWord.startsWith(prefix)) {
          const shortcut = lastWord.substring(prefix.length)
          const snippet = snippets.find(s => s.shortcut === shortcut)
          
          if (snippet) {
            const startIndex = selectionStart - lastWord.length - 1
            const newTextBeforeCursor = value.substring(0, startIndex) + snippet.content + ' '
            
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
        if (textBeforeCursor.endsWith(' ')) {
          const words = textBeforeCursor.trimEnd().split(/\s+/)
          const lastWord = words[words.length - 1]
          
          if (lastWord && lastWord.startsWith(prefix)) {
            const shortcut = lastWord.substring(prefix.length)
            const snippet = snippets.find(s => s.shortcut === shortcut)
            
            if (snippet) {
              const startIndex = offset - lastWord.length - 1
              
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
        }
      }
    }
  } catch (err) {
    // Ignore DOM/selection errors
    console.debug("Texty: Ignored input parsing error", err)
  }
}

document.addEventListener('input', handleInput, true)
