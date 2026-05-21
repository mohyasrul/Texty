import { useState } from "react"
import { useStorage } from "@plasmohq/storage/hook"
import { Storage } from "@plasmohq/storage"
import { saveSnippet, getSnippets } from "../services/storage"
import "../style.css"

const storage = new Storage({ area: "local" })

type Step = 1 | 2 | 3

export default function Onboarding() {
  const [step, setStep] = useState<Step>(1)
  const [prefix, setPrefix] = useStorage<string>({ key: "texty_prefix", instance: storage }, ";;")
  const [shortcut, setShortcut] = useState("harga")
  const [content, setContent] = useState("Berikut daftar harga paket kami...")
  const [demoText, setDemoText] = useState("")
  const [error, setError] = useState("")

  const handleNext = async () => {
    setError("")
    
    if (step === 1) {
      const trimmed = (prefix || '').trim()
      if (!trimmed) {
        setError("Please enter a valid prefix")
        return
      }
      // Validate: 1-5 chars, at least one non-alphanumeric, no whitespace
      if (trimmed.length > 5) {
        setError("Prefix must be 1-5 characters")
        return
      }
      if (/[^a-zA-Z0-9]/.test(trimmed) === false) {
        setError("Prefix must include at least one symbol (e.g. ;;, .., //)")
        return
      }
      setPrefix(trimmed)
      setStep(2)
    } else if (step === 2) {
      if (!shortcut || !content) {
        setError("Please fill in both shortcut and content")
        return
      }
      try {
        // Check if shortcut already exists before saving
        const existing = await getSnippets()
        const exists = existing.some(s => s.shortcut === shortcut)
        
        if (exists) {
          // Already exists, skip directly to step 3
          setStep(3)
          return
        }
        
        await saveSnippet(shortcut, content)
        setStep(3)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : String(err))
      }
    }
  }

  const handleBack = () => {
    setError("")
    if (step > 1) setStep((step - 1) as Step)
  }

  const handleDemoInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setDemoText(value)

    // Simple expansion demo logic
    if (value.endsWith(' ')) {
      const words = value.trimEnd().split(/\s+/)
      const lastWord = words[words.length - 1]
      
      if (lastWord === `${prefix}${shortcut}`) {
        const beforeTrigger = value.substring(0, value.lastIndexOf(lastWord))
        setDemoText(beforeTrigger + content + ' ')
      }
    }
  }

  const handleFinish = () => {
    chrome.runtime.openOptionsPage()
  }

  const handleSkip = () => {
    chrome.runtime.openOptionsPage()
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-8">
      <div className="w-full max-w-xl bg-white border border-sand rounded-2xl p-8 shadow-lg">
        {/* Progress dots */}
        <div className="flex gap-2 mb-6">
          <div className={`flex-1 h-1 rounded-full transition-colors ${step >= 1 ? 'bg-accent' : 'bg-sand'}`} />
          <div className={`flex-1 h-1 rounded-full transition-colors ${step >= 2 ? 'bg-accent' : 'bg-sand'}`} />
          <div className={`flex-1 h-1 rounded-full transition-colors ${step >= 3 ? 'bg-accent' : 'bg-sand'}`} />
        </div>

        {/* Step 1: Set Prefix */}
        {step === 1 && (
          <div>
            <h1 className="text-2xl font-display font-bold text-ink mb-2">Welcome to Texty 🚀</h1>
            <p className="text-sm text-muted mb-6">Step 1 of 3 — Set your expansion prefix</p>
            
            <label className="block text-xs font-medium text-muted mb-2">
              Expansion Prefix
            </label>
            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              className="w-full bg-cream border border-sand rounded-xl px-4 py-3 font-mono text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 transition-all"
              placeholder=";;"
              autoFocus
            />
            <p className="text-xs text-muted mt-2">
              This is what you&apos;ll type before your shortcuts (e.g., <code className="bg-sand px-1 py-0.5 rounded font-mono">{prefix}harga</code>)
            </p>
          </div>
        )}

        {/* Step 2: Create First Snippet */}
        {step === 2 && (
          <div>
            <h1 className="text-2xl font-display font-bold text-ink mb-2">Welcome to Texty 🚀</h1>
            <p className="text-sm text-muted mb-6">Step 2 of 3 — Create your first snippet</p>
            
            <label className="block text-xs font-medium text-muted mb-2">
              Shortcut
            </label>
            <input
              type="text"
              value={shortcut}
              onChange={(e) => setShortcut(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
              className="w-full bg-cream border border-sand rounded-xl px-4 py-3 font-mono text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 transition-all mb-4"
              placeholder="harga"
              autoFocus
            />
            
            <label className="block text-xs font-medium text-muted mb-2">
              Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-cream border border-sand rounded-xl px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 transition-all resize-none"
              rows={4}
              placeholder="Type the full text here..."
            />
          </div>
        )}

        {/* Step 3: Demo Expansion */}
        {step === 3 && (
          <div>
            <h1 className="text-2xl font-display font-bold text-ink mb-2">Welcome to Texty 🚀</h1>
            <p className="text-sm text-muted mb-6">Step 3 of 3 — Try it out!</p>
            
            <label className="block text-xs font-medium text-muted mb-2">
              Demo Area
            </label>
            <textarea
              value={demoText}
              onChange={handleDemoInput}
              className="w-full bg-cream border border-sand rounded-xl px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 transition-all resize-none font-mono text-sm"
              rows={6}
              placeholder={`Type "${prefix}${shortcut} " (with a space at the end) to see the magic...`}
              autoFocus
            />
            <p className="text-xs text-muted mt-2">
              ✨ Type <code className="bg-sand px-1 py-0.5 rounded font-mono">{prefix}{shortcut}</code> followed by a space to expand your snippet!
            </p>
            
            {/* Sample snippet banner */}
            <div className="mt-4 bg-accent/5 border border-accent/10 rounded-xl p-3 text-xs text-muted">
              Sample snippet <code className="bg-sand px-1 py-0.5 rounded font-mono text-ink">{prefix}harga</code> has been created — you can edit or delete it in the Dashboard anytime.
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mt-4 text-xs text-accent bg-accent/5 border border-accent/20 rounded-lg p-3">
            {error}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6 gap-3">
          {step > 1 && step < 3 ? (
            <button
              onClick={handleBack}
              className="px-6 py-2.5 bg-white border border-sand rounded-xl text-ink font-medium hover:bg-sand/30 transition-all"
            >
              Back
            </button>
          ) : step === 1 ? (
            <button
              onClick={handleSkip}
              className="px-6 py-2.5 text-muted hover:text-ink transition-colors text-sm"
            >
              Skip tutorial
            </button>
          ) : (
            <div />
          )}
          
          {step < 3 ? (
            <div className="flex gap-2">
              {step === 2 && (
                <button
                  onClick={() => setStep(3)}
                  className="px-4 py-2.5 bg-white border border-sand rounded-xl text-ink font-medium hover:bg-sand/30 transition-all text-sm"
                >
                  Skip
                </button>
              )}
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-ink text-cream rounded-xl font-medium hover:bg-ink/90 transition-all"
              >
                {step === 2 ? 'Save & Continue →' : 'Continue →'}
              </button>
            </div>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 bg-accent text-white rounded-xl font-medium hover:bg-accent-dark transition-all"
            >
              Open Dashboard →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}