import type { PlasmoCSConfig } from "plasmo"
import { useEffect, useState, useRef } from "react"
import { saveSnippet, sanitizeSnippetContent, validateShortcut } from "../services/storage"
import cssText from "data-text:~style.css"
import { useStorage } from "@plasmohq/storage/hook"
import { Storage } from "@plasmohq/storage"
import iconUrl from "data-base64:~assets/icon32.png"

export const config: any = {
  matches: ["<all_urls>"],
  all_frames: false,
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
  style.textContent = cssText
  return style
}

const storage = new Storage({ area: "local" })

export default function SaveModal() {

  const [prefix] = useStorage<string>({ key: "texty_prefix", instance: storage }, ";;")
  const [visible, setVisible] = useState(false)
  const [content, setContent] = useState("")
  const [shortcut, setShortcut] = useState("")
  const [showToast, setShowToast] = useState(false)
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleMessage = (message: { action: string; selectionText?: string }, sender: chrome.runtime.MessageSender, _sendResponse: (response?: unknown) => void) => {
      // Security: validate sender is our own extension
      if (sender.id !== chrome.runtime.id) return
      
      if (message.action === "SHOW_SAVE_MODAL") {
        // Security: validate selectionText length
        const rawText = message.selectionText || ""
        if (rawText.length > 10_000) {
          // Show error but still open modal with truncated text
          setError("Selection too large (max 10,000 characters). Text has been truncated.")
          setContent(rawText.substring(0, 10_000))
        } else {
          // Sanitize content before display
          setContent(sanitizeSnippetContent(rawText))
        }
        setShortcut(Math.random().toString(36).substring(2, 6))
        setVisible(true)
        setTimeout(() => {
          if (inputRef.current) {
            inputRef.current.focus()
            inputRef.current.select()
          }
        }, 100)
      }
    }

    chrome.runtime.onMessage.addListener(handleMessage)
    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage)
    }
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shortcut || !content) return
    setError("")

    // Validate shortcut before saving
    const shortcutResult = validateShortcut(shortcut)
    if (!shortcutResult.valid) {
      setError(shortcutResult.error || "Invalid shortcut.")
      return
    }
    
    try {
      await saveSnippet(shortcut, content)
      setVisible(false)
      setShowToast(true)
      
      setTimeout(() => {
        setShowToast(false)
      }, 3000)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      if (message === "FREE_LIMIT_REACHED") {
        setError("You have reached the free tier limit (10 snippets). Upgrade to Pro for unlimited snippets.")
      } else if (message.includes("Shortcut already exists")) {
        setError("A snippet with this shortcut already exists. Please choose a different shortcut.")
      } else {
        setError("Failed to save snippet. Please try again.")
      }
    }
  }

  return (
    <>
      {visible && (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/40 backdrop-blur-sm font-body">
          <div className="bg-white rounded-2xl shadow-2xl border border-sand p-6 w-[400px] max-w-full m-4 transform transition-all">
            <h2 className="text-xl font-display font-bold text-ink mb-3 flex items-center gap-2">
              <img src={iconUrl} alt="Texty" className="w-6 h-6 rounded-md" />
              Save to Texty
            </h2>
            <div className="bg-cream border border-sand rounded-xl p-4 mb-5 max-h-32 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              <p className="text-sm text-ink/80 whitespace-pre-wrap leading-relaxed font-body">
                {content}
              </p>
            </div>
            
            <form onSubmit={handleSave}>
              <div className="mb-5">
                <label className="block text-xs font-medium text-muted mb-1.5">
                  Shortcut
                </label>
                <div className="flex items-center shadow-sm rounded-xl overflow-hidden border border-sand focus-within:border-accent/40 focus-within:ring-1 focus-within:ring-accent/40 transition-all">
                  <span className="bg-white px-3 py-2.5 text-muted font-mono text-sm border-r border-sand">
                    {prefix}
                  </span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={shortcut}
                    onChange={e => {
                    const val = e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '')
                    const result = validateShortcut(val)
                    if (result.valid || val === "") setShortcut(val)
                  }}
                    className="flex-1 bg-white px-3 py-2.5 text-sm focus:outline-none font-mono text-ink"
                    placeholder="shortcut"
                    required
                  />
                </div>
              </div>
              
              {error && (
                <div className="text-xs text-accent bg-accent/5 border border-accent/20 rounded-lg p-2.5 mb-5 font-medium">
                  {error}
                </div>
              )}
              
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setVisible(false)}
                  className="px-4 py-2.5 text-sm font-medium text-ink bg-white border border-sand rounded-xl hover:border-accent/30 hover:bg-accent/5 transition-all shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-white bg-accent border border-transparent rounded-xl hover:bg-accent-dark transition-all shadow-sm relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <span className="relative z-10">Save Snippet</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {showToast && (
        <div className="fixed bottom-6 right-6 z-[999999] bg-ink text-cream px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 font-body border border-stone-800 toast-enter">
          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          <div>
            <p className="text-sm font-medium text-white">Snippet saved!</p>
            <p className="text-xs text-stone-400 mt-0.5">Type <span className="font-mono bg-stone-800 text-accent px-1.5 py-0.5 rounded border border-stone-700">{prefix}{shortcut}</span> to use it</p>
          </div>
        </div>
      )}
    </>
  )
}