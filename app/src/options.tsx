import { useState, useRef, useEffect } from "react"
import { useStorage } from "@plasmohq/storage/hook"
import type { Snippet } from "./services/storage"
import { importSnippets, deleteSnippet, getSnippets, validatePrefix, validateShortcut, saveSnippet, updateSnippet } from "./services/storage"
import { Storage } from "@plasmohq/storage"
import type { License } from "./services/license"
import { activate, getDeviceId, deactivate, FREE_SNIPPET_LIMIT, UPGRADE_URL } from "./services/license"
import iconUrl from "data-base64:../assets/icon48.png"
import "./style.css"

const storage = new Storage({ area: "local" })

/**
 * Reusable confirm dialog that returns a Promise<boolean>.
 */
function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  danger,
  onConfirm,
  onCancel
}: {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open) return null
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-sand w-full max-w-sm overflow-hidden">
        <div className="p-6">
          <h2 id="confirm-title" className="text-lg font-display font-bold text-ink mb-3">{title}</h2>
          <p className="text-sm text-muted leading-relaxed">{message}</p>
        </div>
        <div className="px-6 py-4 border-t border-sand bg-cream/50 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-ink bg-white border border-sand rounded-xl hover:bg-sand/30 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-xl transition-all ${
              danger 
                ? "bg-accent hover:bg-accent-dark" 
                : "bg-ink hover:bg-ink/90"
            }`}
          >
            {confirmLabel || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * Toast/Alert dialog for informational messages.
 */
function AlertDialog({
  open,
  message,
  onClose
}: {
  open: boolean
  message: string
  onClose: () => void
}) {
  if (!open) return null
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-sand w-full max-w-sm overflow-hidden">
        <div className="p-6">
          <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-sm text-ink/80 leading-relaxed text-center">{message}</p>
        </div>
        <div className="px-6 py-4 border-t border-sand bg-cream/50">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-ink text-cream rounded-xl text-sm font-medium hover:bg-ink/90 transition-all"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Options() {
  const [snippets, setSnippets] = useStorage<Snippet[]>({ key: "texty_snippets", instance: storage }, [])
  const [prefix, setPrefix] = useStorage<string>({ key: "texty_prefix", instance: storage }, ";;")
  const [license, setLicenseState] = useStorage<License>({ key: "texty_license", instance: storage }, { tier: "free" })
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [licenseKey, setLicenseKey] = useState("")
  const [licenseError, setLicenseError] = useState("")
  const [licenseLoading, setLicenseLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Modal dialogs state
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const [alertMessage, setAlertMessage] = useState("")
  const [isImporting, setIsImporting] = useState(false)
  const [devices, setDevices] = useState<Array<{ id: number; label: string; fingerprint: string; lastSeen: string; createdAt: string }>>([])
  const [showDevices, setShowDevices] = useState(false)

  // Edit / Create States
  const [isCreating, setIsCreating] = useState(false)
  const [editShortcut, setEditShortcut] = useState("")
  const [editContent, setEditContent] = useState("")
  const [formError, setFormError] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (selectedId) {
      const snippet = snippets.find(s => s.id === selectedId)
      if (snippet) {
        setEditShortcut(snippet.shortcut)
        setEditContent(snippet.content)
        setIsCreating(false)
        setFormError("")
      }
    }
  }, [selectedId, snippets])

  const insertTextAtCursor = (before: string, after: string = "") => {
    const el = textareaRef.current
    if (!el) return
    el.focus()
    const start = el.selectionStart
    const end = el.selectionEnd
    const text = el.value
    const selected = text.substring(start, end)
    const replacement = before + selected + after
    const newContent = text.substring(0, start) + replacement + text.substring(end)
    
    setEditContent(newContent)
    
    setTimeout(() => {
      el.focus()
      const newCursorPos = start + before.length + selected.length + after.length
      el.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }

  const handleSaveSnippet = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editShortcut || !editContent) return
    setFormError("")

    const validation = validateShortcut(editShortcut)
    if (!validation.valid) {
      setFormError(validation.error || "Invalid shortcut.")
      return
    }

    try {
      if (isCreating) {
        const newSnip = await saveSnippet(editShortcut, editContent)
        const fresh = await getSnippets()
        setSnippets(fresh)
        setSelectedId(newSnip.id)
        setIsCreating(false)
        setAlertMessage("Snippet created successfully!")
      } else if (selectedId) {
        await updateSnippet(selectedId, editShortcut, editContent)
        const fresh = await getSnippets()
        setSnippets(fresh)
        setAlertMessage("Snippet updated successfully!")
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      if (message === "FREE_LIMIT_REACHED") {
        setFormError("You have reached the free tier limit (10 snippets). Upgrade to Pro for unlimited snippets.")
      } else {
        setFormError(message || "Failed to save snippet.")
      }
    }
  }

  const renderToolbar = () => (
    <div className="flex flex-wrap items-center gap-1 bg-cream/70 border border-b-0 border-sand rounded-t-xl px-3 py-1.5 shrink-0 select-none">
      <button
        type="button"
        onClick={() => insertTextAtCursor("**", "**")}
        className="px-2 py-1 text-xs font-bold text-ink/70 hover:text-accent hover:bg-sand/40 rounded transition-all"
        title="Bold (**text**)"
      >
        B
      </button>
      <button
        type="button"
        onClick={() => insertTextAtCursor("*", "*")}
        className="px-2 py-1 text-xs italic text-ink/70 hover:text-accent hover:bg-sand/40 rounded transition-all"
        title="Italic (*text*)"
      >
        I
      </button>
      <div className="w-px h-4 bg-sand mx-1"></div>
      <button
        type="button"
        onClick={() => insertTextAtCursor("\n- ", "")}
        className="px-2 py-1 text-xs font-mono text-ink/70 hover:text-accent hover:bg-sand/40 rounded transition-all flex items-center justify-center"
        title="Bullet List (- item)"
      >
        • List
      </button>
      <button
        type="button"
        onClick={() => insertTextAtCursor("\n1. ", "")}
        className="px-2 py-1 text-xs font-mono text-ink/70 hover:text-accent hover:bg-sand/40 rounded transition-all flex items-center justify-center"
        title="Numbered List (1. item)"
      >
        1. List
      </button>
      <div className="w-px h-4 bg-sand mx-1"></div>
      <button
        type="button"
        onClick={() => insertTextAtCursor("{{date}}", "")}
        className="px-2.5 py-1 text-[11px] font-mono text-accent bg-accent/5 border border-accent/10 hover:bg-accent hover:text-white rounded-lg transition-all"
        title="Insert dynamic current date"
      >
        Date
      </button>
      <button
        type="button"
        onClick={() => insertTextAtCursor("{{clipboard}}", "")}
        className="px-2.5 py-1 text-[11px] font-mono text-accent bg-accent/5 border border-accent/10 hover:bg-accent hover:text-white rounded-lg transition-all"
        title="Insert current clipboard content"
      >
        Clipboard
      </button>
    </div>
  )

  const filteredSnippets = snippets.filter(s => 
    s.shortcut.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.content.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = (id: string) => {
    setConfirmDelete(id)
  }

  const executeDelete = async () => {
    if (confirmDelete) {
      try {
        await deleteSnippet(confirmDelete)
        // Refresh snippets from storage to ensure integrity
        const fresh = await getSnippets()
        setSnippets(fresh)
        if (selectedId === confirmDelete) setSelectedId(null)
      } catch (err) {
        setAlertMessage("Failed to delete snippet. Please try again.")
      }
      setConfirmDelete(null)
    }
  }

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(snippets, null, 2))
    const downloadAnchorNode = document.createElement("a")
    downloadAnchorNode.setAttribute("href", dataStr)
    downloadAnchorNode.setAttribute("download", "texty-backup.json")
    document.body.appendChild(downloadAnchorNode)
    downloadAnchorNode.click()
    downloadAnchorNode.remove()
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate MIME type and extension
    const validTypes = ['application/json', 'text/json']
    const validExt = file.name.toLowerCase().endsWith('.json')
    if (!validTypes.includes(file.type) && !validExt) {
      setAlertMessage("Invalid file type. Please select a .json file.")
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }

    setIsImporting(true)
    const reader = new FileReader()
    
    reader.onerror = () => {
      setAlertMessage("Failed to read file. Please try again.")
      setIsImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
    
    reader.onload = async (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string)
        if (Array.isArray(importedData)) {
          // Validate shortcuts before importing
          const validSnippets = importedData.filter(s => {
            const isValidShortcut = validateShortcut(s.shortcut || "")
            return isValidShortcut.valid && typeof s.content === "string"
          })
          const invalidCount = importedData.length - validSnippets.length
          if (validSnippets.length > 0) {
            const result = await importSnippets(
              validSnippets.map(s => ({ shortcut: s.shortcut, content: s.content }))
            )
            
            // Build detailed skipped info
            let msg = `Imported ${result.imported} snippets.`
            if (invalidCount > 0) msg = `${invalidCount} rows rejected (invalid shortcut). ` + msg
            if (result.skipped > 0) {
              const skippedShortcuts = validSnippets.slice(-result.skipped).map(s => s.shortcut).join(', ')
              msg += ` ${result.skipped} skipped (already exist: ${skippedShortcuts}).`
            }
            if (result.limitReached) msg += ` Import stopped at Free tier limit (${FREE_SNIPPET_LIMIT}). Upgrade to Pro for unlimited snippets.`
            setAlertMessage(msg)
          } else {
            setAlertMessage("No valid snippets found in the file.")
          }
        } else {
          setAlertMessage("Invalid file format. Expected an array of snippets.")
        }
      } catch (err) {
        setAlertMessage("Error parsing JSON file.")
      }
      setIsImporting(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
    reader.readAsText(file)
  }

  const handleActivateLicense = async () => {
    if (!licenseKey.trim()) {
      setLicenseError("Please enter a license key")
      return
    }
    
    setLicenseError("")
    setLicenseLoading(true)
    
    try {
      const deviceId = await getDeviceId()
      const activatedLicense = await activate(licenseKey.trim(), deviceId)
      setLicenseState(activatedLicense)
      setLicenseKey("")
      setAlertMessage("License activated successfully!")
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      if (message === "INVALID_KEY_FORMAT") {
        setLicenseError("Invalid license key format. Expected: TXTY-XXXX-XXXX-XXXX-XXXX")
      } else if (message === "DEVICE_LIMIT_REACHED") {
        setLicenseError("Device limit reached. Please deactivate on another device first.")
      } else if (message === "LICENSE_NOT_FOUND") {
        setLicenseError("License key not found. Please check your key.")
      } else if (message === "REQUEST_TIMEOUT") {
        setLicenseError("Connection timed out. Please check your internet and try again.")
      } else {
        setLicenseError(message || "Activation failed. Please try again.")
      }
    } finally {
      setLicenseLoading(false)
    }
  }

  const handleDeactivateLicense = () => {
    setConfirmDeactivate(true)
  }

  const executeDeactivate = async () => {
    setConfirmDeactivate(false)
    setLicenseLoading(true)
    try {
      await deactivate()
      setLicenseState({ tier: "free" })
    } catch (err) {
      console.error("Deactivation error:", err)
    } finally {
      setLicenseLoading(false)
    }
  }

  const handleForceRevalidate = () => {
    chrome.runtime.sendMessage({ action: "FORCE_REVALIDATE" }, (response) => {
      if (response?.success) {
        setAlertMessage(`License validated: ${tierLabel[response.tier] || response.tier}`)
      } else {
        setAlertMessage(`Validation failed: ${response?.error || "Unknown error"}`)
      }
    })

    // Also fetch device list via direct validate call
    const fetchDevices = async () => {
      const { validate, getLicense } = await import("./services/license")
      const license = await getLicense()
      if (license.tier !== "free" && license.licenseKey) {
        try {
          const deviceId = await getDeviceId()
          const { API_BASE } = await import("./services/license")
          const { signedHeaders } = await import("./services/license")
          // We import these dynamically to avoid circular dependency issues
          const body = JSON.stringify({ key: license.licenseKey, deviceId })
          const headers: Record<string, string> = { "Content-Type": "application/json" }
          // Use the API secret directly
          const API_SECRET = (await import("./services/api-secret")).API_SECRET
          if (API_SECRET) {
            const encoder = new TextEncoder()
            const cryptoKey = await crypto.subtle.importKey("raw", encoder.encode(API_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
            const sig = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(body))
            const hashArray = Array.from(new Uint8Array(sig))
            headers["X-Signature"] = hashArray.map(b => b.toString(16).padStart(2, "0")).join("")
          }
          const res = await fetch(`${API_BASE}/api/license/validate`, { method: "POST", headers, body })
          if (res.ok) {
            const data = await res.json()
            if (data.devices) setDevices(data.devices)
          }
        } catch { /* non-critical */ }
      }
    }
    fetchDevices()
  }

  const handleRemoveDevice = async (fingerprint: string) => {
    const license_ = license
    if (!license_?.licenseKey) return
    try {
      await deactivate(fingerprint)
      setDevices(prev => prev.filter(d => d.fingerprint !== fingerprint))
      setAlertMessage("Device removed successfully.")
    } catch (err) {
      setAlertMessage("Failed to remove device.")
    }
  }

  const tierLabel: Record<string, string> = {
  free: "FREE",
  pro: "PRO",
  lifetime: "LIFETIME"
}

const maskLicenseKey = (key: string) => {
  if (key.length <= 8) return key
  return key.substring(0, 4) + "..." + key.substring(key.length - 4)
}

  const selectedSnippet = snippets.find(s => s.id === selectedId)

  return (
    <div className="h-screen bg-cream text-ink font-body antialiased flex flex-col overflow-hidden">
      {/* Header Bar */}
      <header className="h-16 bg-white border-b border-sand px-6 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-3">
          <img src={iconUrl} alt="Texty" className="w-8 h-8 rounded-lg shadow-sm" />
          <h1 className="text-xl font-display font-bold text-ink">Texty Dashboard</h1>
        </div>
        <button 
          onClick={() => setShowSettings(true)}
          className="p-2 text-muted hover:text-ink hover:bg-sand/30 rounded-lg transition-all"
          title="Settings & Data"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </button>
      </header>

      {/* Main Content: Split Pane */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Pane (Master List) */}
        <div className="w-1/3 max-w-sm bg-white border-r border-sand flex flex-col z-0">
          <div className="p-4 border-b border-sand flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-cream border border-sand rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent/40 focus:border-accent/40 transition-all text-ink"
              />
            </div>
            <button
              onClick={() => {
                setSelectedId(null)
                setIsCreating(true)
                setEditShortcut("")
                setEditContent("")
                setFormError("")
              }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-accent border border-transparent rounded-xl hover:bg-accent-dark transition-all shadow-sm flex items-center gap-1 shrink-0"
              title="Create new snippet"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              New
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-1" style={{ scrollbarWidth: 'thin' }}>
            {filteredSnippets.length === 0 ? (
              <div className="text-center py-10 px-4 text-muted">
                <p className="text-sm">No snippets found</p>
              </div>
            ) : (
              filteredSnippets.map(snippet => {
                const isSelected = selectedId === snippet.id;
                return (
                  <div 
                    key={snippet.id} 
                    onClick={() => setSelectedId(snippet.id)}
                    className={`cursor-pointer rounded-xl p-3 transition-all ${isSelected ? 'bg-accent/10 border-accent/20' : 'hover:bg-sand/30 border-transparent'} border`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-mono text-xs font-semibold ${isSelected ? 'text-accent' : 'text-ink'}`}>
                        {prefix}{snippet.shortcut}
                      </span>
                    </div>
                    <p className={`text-xs truncate ${isSelected ? 'text-ink/80' : 'text-muted'}`}>
                      {snippet.content}
                    </p>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Right Pane (Detail View) */}
        <div className="flex-1 bg-cream flex flex-col overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
          {selectedSnippet || isCreating ? (
            <div className="max-w-3xl mx-auto w-full p-8 md:p-12">
              <form onSubmit={handleSaveSnippet}>
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-sand/60">
                  <div>
                    <h2 className="text-xl font-display font-bold text-ink">
                      {isCreating ? "Create New Snippet" : "Edit Snippet"}
                    </h2>
                    <p className="text-xs text-muted mt-1">
                      {isCreating ? "Create a template that will automatically expand on any website." : "Modify your shortcut or snippet template content."}
                    </p>
                  </div>
                  {!isCreating && selectedSnippet && (
                    <button 
                      type="button"
                      onClick={() => handleDelete(selectedSnippet.id)}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted bg-white border border-sand hover:text-accent hover:border-accent/30 hover:bg-accent/5 rounded-lg transition-all shadow-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      Delete
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Shortcut Field */}
                  <div>
                    <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                      Shortcut
                    </label>
                    <div className="flex items-center shadow-sm rounded-xl overflow-hidden border border-sand focus-within:border-accent/40 focus-within:ring-1 focus-within:ring-accent/40 transition-all max-w-sm bg-white">
                      <span className="bg-cream px-3 py-2.5 text-muted font-mono text-sm border-r border-sand select-none">
                        {prefix}
                      </span>
                      <input
                        type="text"
                        value={editShortcut}
                        onChange={e => {
                          const val = e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '')
                          setEditShortcut(val)
                        }}
                        className="flex-1 bg-white px-3 py-2.5 text-sm focus:outline-none font-mono text-ink"
                        placeholder="shortcut"
                        required
                      />
                    </div>
                    <p className="text-[10px] text-muted mt-1.5 leading-relaxed">
                      Only lowercase letters, numbers, hyphens, and underscores are allowed.
                    </p>
                  </div>

                  {/* Content Field */}
                  <div>
                    <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                      Snippet Template
                    </label>
                    {renderToolbar()}
                    <div className="shadow-sm rounded-b-xl overflow-hidden border border-sand bg-white focus-within:border-accent/40 focus-within:ring-1 focus-within:ring-accent/40 transition-all">
                      <textarea
                        ref={textareaRef}
                        value={editContent}
                        onChange={e => setEditContent(e.target.value)}
                        className="w-full h-80 px-4 py-3.5 text-sm focus:outline-none font-mono text-ink/90 leading-relaxed resize-y min-h-[200px]"
                        placeholder="Type your long snippet template content here... You can use the formatting toolbar to insert template blocks."
                        required
                        maxLength={10000}
                        style={{ scrollbarWidth: 'thin' }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-muted">
                        Use <code className="bg-sand/40 border border-sand px-1 rounded">{`{{date}}`}</code> for current date or <code className="bg-sand/40 border border-sand px-1 rounded">{`{{clipboard}}`}</code> for clipboard.
                      </span>
                      <span className="text-[10px] font-mono text-muted select-none">
                        {editContent.length}/10,000 characters · {editContent.trim().split(/\s+/).filter(Boolean).length} words
                      </span>
                    </div>
                  </div>

                  {/* Error Notification */}
                  {formError && (
                    <div className="text-xs text-accent bg-accent/5 border border-accent/20 rounded-xl p-3.5 font-medium leading-relaxed">
                      {formError}
                    </div>
                  )}

                  {/* Form Actions */}
                  <div className="flex items-center gap-3 pt-4 border-t border-sand/40">
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-sm font-semibold text-white bg-accent border border-transparent rounded-xl hover:bg-accent-dark transition-all shadow-md relative overflow-hidden group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="relative z-10">{isCreating ? "Create Snippet" : "Save Changes"}</span>
                    </button>
                    {isCreating && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreating(false)
                          setFormError("")
                        }}
                        className="px-5 py-2.5 text-sm font-medium text-ink bg-white border border-sand hover:bg-sand/30 rounded-xl transition-all shadow-sm"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-center select-none">
              <div className="max-w-sm">
                <div className="w-16 h-16 bg-sand/30 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-sand">
                  <svg className="w-8 h-8 text-accent/80 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                </div>
                <h3 className="text-lg font-display font-medium text-ink mb-2">No Snippet Selected</h3>
                <p className="text-sm text-muted mb-6">Select a snippet from the list on the left to edit it, or create a brand new template using the rich editor.</p>
                <button
                  onClick={() => {
                    setSelectedId(null)
                    setIsCreating(true)
                    setEditShortcut("")
                    setEditContent("")
                    setFormError("")
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-accent border border-transparent rounded-xl hover:bg-accent-dark transition-all shadow-md flex items-center gap-1.5 mx-auto"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                  Create Your First Snippet
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-sand w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-sand flex items-center justify-between bg-cream/50">
              <h2 className="text-lg font-display font-bold text-ink">Settings & Data</h2>
              <button onClick={() => setShowSettings(false)} className="text-muted hover:text-ink p-1 rounded-md hover:bg-sand/50 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="p-6 space-y-6 overflow-y-auto">
              {/* License Section */}
              <div>
                <h3 className="text-sm font-semibold text-ink mb-3 uppercase tracking-wider">License</h3>
                <div className="mb-3">
                  <span className="text-xs text-muted">Current tier: </span>
                  <span className={`inline-block px-2 py-1 rounded-md text-xs font-mono font-semibold ${
                    license.tier === "free" 
                      ? "bg-sand border border-sand text-muted" 
                      : "bg-ink text-cream border border-ink"
                  }`}>
                    {tierLabel[license.tier] || license.tier.toUpperCase()}
                  </span>
                </div>

                {license.tier === "free" ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={licenseKey}
                      onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                      placeholder="TXTY-XXXX-XXXX-XXXX-XXXX"
                      className="w-full bg-cream border border-sand rounded-xl px-4 py-2.5 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-accent/40 focus:border-accent/40 transition-all"
                    />
                    <button
                      onClick={handleActivateLicense}
                      disabled={licenseLoading}
                      className="w-full bg-accent hover:bg-accent-dark text-white font-medium py-2.5 rounded-xl transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {licenseLoading ? "Activating..." : "Activate License"}
                    </button>
                    {licenseError && (
                      <p className="text-xs text-accent bg-accent/5 border border-accent/20 rounded-lg p-2">
                        {licenseError}
                      </p>
                    )}
                    <p className="text-xs text-muted">
                      Don&apos;t have a key?{" "}
                      <a
                        href={UPGRADE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:underline font-medium"
                      >
                        Upgrade →
                      </a>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="bg-cream border border-sand rounded-xl p-3">
                      {license.email && (
                        <p className="text-xs text-muted mb-1">
                          <span className="font-medium">Email:</span> {license.email}
                        </p>
                      )}
                      {license.licenseKey && (
                        <p className="text-xs text-muted">
                          <span className="font-medium">Key:</span> {maskLicenseKey(license.licenseKey)}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleForceRevalidate}
                        className="flex-1 bg-white border border-sand hover:border-accent/30 hover:bg-accent/5 text-ink font-medium py-2.5 rounded-xl transition-all text-sm"
                      >
                        Validate
                      </button>
                      <button
                        onClick={handleDeactivateLicense}
                        className="flex-1 bg-white border border-sand hover:border-accent/30 hover:bg-accent/5 text-ink font-medium py-2.5 rounded-xl transition-all text-sm"
                      >
                        Deactivate
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Devices Section */}
              {license.tier !== "free" && (
                <div className="pt-6 border-t border-sand">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-ink uppercase tracking-wider">
                      Devices {devices.length > 0 && `(${devices.length})`}
                    </h3>
                    <button
                      onClick={() => {
                        setShowDevices(!showDevices)
                        if (!showDevices) {
                          // Trigger revalidate to refresh device list
                          handleForceRevalidate()
                        }
                      }}
                      className="text-xs text-accent hover:underline font-medium"
                    >
                      {showDevices ? "Hide" : "View"}
                    </button>
                  </div>
                  
                  {showDevices && devices.length > 0 && (
                    <div className="space-y-2">
                      {devices.map((device) => (
                        <div key={device.fingerprint} className="flex items-center justify-between bg-cream border border-sand rounded-lg px-3 py-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-ink truncate">{device.label}</p>
                            <p className="text-[10px] text-muted">
                              Added: {new Date(device.createdAt).toLocaleDateString()}
                              {device.lastSeen && ` · Last seen: ${new Date(device.lastSeen).toLocaleDateString()}`}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              if (confirm(`Remove ${device.label}? This device will no longer be able to use this license.`)) {
                                handleRemoveDevice(device.fingerprint)
                              }
                            }}
                            className="ml-3 text-[10px] text-accent hover:underline font-medium shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {showDevices && devices.length === 0 && (
                    <p className="text-xs text-muted">Loading devices...</p>
                  )}
                </div>
              )}

              {/* Preferences Section */}
              <div className="pt-6 border-t border-sand">
                <h3 className="text-sm font-semibold text-ink mb-3 uppercase tracking-wider">Preferences</h3>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  Expansion Prefix
                </label>
                <input
                  type="text"
                  value={prefix}
                  onChange={e => {
                    const val = e.target.value
                    const result = validatePrefix(val)
                    if (result.valid) {
                      setPrefix(val)
                    } else if (val === "") {
                      // Allow user to clear field, but don't save invalid
                      setPrefix(val)
                    }
                    // Invalid non-empty values: silently ignore save
                    // User sees validation message via placeholder/default
                  }}
                  className="w-full bg-cream border border-sand rounded-xl px-4 py-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-accent/40 focus:border-accent/40 transition-all text-sm"
                  placeholder=";;"
                />
                <p className="text-[11px] text-muted mt-2 leading-relaxed">
                  The characters you type before your shortcut. Default is <code className="bg-cream border border-sand px-1 py-0.5 rounded text-ink text-[10px]">;;</code>
                </p>
              </div>

              {license.tier !== "free" && (
              <div className="pt-6 border-t border-sand">
                <h3 className="text-sm font-semibold text-ink mb-3 uppercase tracking-wider">Data Management</h3>
                <div className="space-y-3">
                  <button 
                    onClick={handleExport}
                    className="w-full flex items-center justify-center gap-2 bg-ink hover:bg-ink/90 text-cream font-medium py-2.5 px-4 rounded-xl transition-all text-sm shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    Export Backup (JSON)
                  </button>
                  
                  <div>
                    <input 
                      type="file" 
                      accept=".json" 
                      ref={fileInputRef} 
                      onChange={handleImport} 
                      className="hidden" 
                      id="import-file" 
                    />
                    <label 
                      htmlFor="import-file"
                      className={`w-full flex items-center justify-center gap-2 bg-white border border-sand hover:border-accent/30 hover:bg-accent/5 text-ink font-medium py-2.5 px-4 rounded-xl transition-all text-sm ${isImporting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                      Import Backup (JSON)
                    </label>
                  </div>
                </div>
              </div>
            )}
            </div>
            <div className="px-6 py-4 border-t border-sand bg-cream/50">
              <button 
                onClick={() => setShowSettings(false)}
                className="w-full py-2.5 bg-white border border-sand rounded-xl text-ink font-medium hover:bg-sand/30 transition-colors text-sm shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete Snippet"
        message="Are you sure you want to delete this snippet? This action cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={executeDelete}
        onCancel={() => setConfirmDelete(null)}
      />

      {/* Confirm Deactivate Dialog */}
      <ConfirmDialog
        open={confirmDeactivate}
        title="Deactivate License"
        message="Are you sure you want to deactivate your license? You will revert to the Free tier."
        confirmLabel="Deactivate"
        danger
        onConfirm={executeDeactivate}
        onCancel={() => setConfirmDeactivate(false)}
      />

      {/* Alert Dialog */}
      <AlertDialog
        open={alertMessage !== ""}
        message={alertMessage}
        onClose={() => setAlertMessage("")}
      />
    </div>
  )
}