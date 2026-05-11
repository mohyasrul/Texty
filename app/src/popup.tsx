import { useState, useEffect } from "react"
import { saveSnippet } from "./services/storage"
import { useStorage } from "@plasmohq/storage/hook"
import { Storage } from "@plasmohq/storage"
import "./style.css"

const storage = new Storage({ area: "local" })

export default function Popup() {
  const [prefix] = useStorage<string>({ key: "texty_prefix", instance: storage }, ";;")
  const [shortcut, setShortcut] = useState("")
  const [content, setContent] = useState("")
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shortcut || !content) return
    setError("")
    
    try {
      await saveSnippet(shortcut, content)
      setSuccess(true)
      setShortcut("")
      setContent("")
      
      setTimeout(() => {
        setSuccess(false)
      }, 3000)
    } catch (err: any) {
      setError(err.message)
    }
  }

  const openOptions = () => {
    chrome.runtime.openOptionsPage()
  }

  return (
    <div className="w-[320px] p-5 bg-cream h-full">
      <div className="flex items-center justify-between mb-5 border-b border-sand pb-4">
        <h1 className="text-xl font-display font-bold text-ink flex items-center gap-2">
          <div className="w-6 h-6 bg-ink rounded-md flex items-center justify-center">
            <span className="text-cream font-display font-bold text-xs">T</span>
          </div>
          Texty
        </h1>
        <button 
          onClick={openOptions}
          className="text-muted hover:text-ink transition-colors"
          title="Open Dashboard"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">Shortcut</label>
          <div className="flex items-center shadow-sm rounded-xl overflow-hidden border border-sand focus-within:border-accent/40 focus-within:ring-1 focus-within:ring-accent/40 transition-all">
            <span className="bg-white px-3 py-2 text-muted font-mono text-sm border-r border-sand">
              {prefix}
            </span>
            <input
              type="text"
              value={shortcut}
              onChange={e => setShortcut(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
              className="flex-1 bg-white px-3 py-2 text-sm focus:outline-none font-mono text-ink"
              placeholder="harga"
              required
              autoFocus
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">Content</label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            className="w-full bg-white border border-sand rounded-xl px-3 py-2 text-sm text-ink placeholder-muted/50 focus:outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/40 h-24 resize-none transition-all shadow-sm"
            placeholder="Type the full text here..."
            required
          />
        </div>

        {error && (
          <div className="text-xs text-accent bg-accent/5 border border-accent/20 rounded-lg p-2.5 font-medium">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-accent hover:bg-accent-dark text-white font-medium py-2.5 rounded-xl text-sm transition-all flex justify-center items-center shadow-sm relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          {success ? (
             <span className="flex items-center gap-1.5 relative z-10">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
               Saved!
             </span>
          ) : (
            <span className="relative z-10">Add Snippet</span>
          )}
        </button>
      </form>
      
      <div className="mt-5 text-center">
        <p className="text-[10px] text-muted/80">
          Highlight text on any page & right click to save quickly.
        </p>
      </div>
    </div>
  )
}
