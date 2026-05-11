import { useState, useRef } from "react"
import { useStorage } from "@plasmohq/storage/hook"
import type { Snippet } from "./services/storage"
import { Storage } from "@plasmohq/storage"
import type { License } from "./services/license"
import { activate, setLicense, getDeviceId } from "./services/license"
import "./style.css"

const storage = new Storage({ area: "local" })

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

  const filteredSnippets = snippets.filter(s => 
    s.shortcut.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.content.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this snippet?")) {
      setSnippets(snippets.filter(s => s.id !== id))
      if (selectedId === id) setSelectedId(null)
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

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string)
        if (Array.isArray(importedData)) {
          const validSnippets = importedData.filter(s => s.shortcut && typeof s.content === "string")
          if (validSnippets.length > 0) {
            const newSnippets = [...snippets]
            let mergedCount = 0
            
            validSnippets.forEach(imp => {
              const existingIdx = newSnippets.findIndex(s => s.shortcut === imp.shortcut)
              const impSnippet = {
                id: imp.id || crypto.randomUUID(),
                shortcut: imp.shortcut,
                content: imp.content,
                createdAt: imp.createdAt || Date.now()
              }
              if (existingIdx !== -1) {
                newSnippets[existingIdx] = impSnippet
              } else {
                newSnippets.push(impSnippet)
              }
              mergedCount++
            })
            
            setSnippets(newSnippets)
            alert(`Successfully imported ${mergedCount} snippets!`)
          } else {
            alert("No valid snippets found in the file.")
          }
        } else {
          alert("Invalid file format. Expected an array of snippets.")
        }
      } catch (err) {
        alert("Error parsing JSON file.")
      }
      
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
      alert("License activated successfully!")
    } catch (err: any) {
      if (err.message === "INVALID_KEY_FORMAT") {
        setLicenseError("Invalid license key format. Expected: TXTY-XXXX-XXXX-XXXX-XXXX")
      } else if (err.message === "DEVICE_LIMIT_REACHED") {
        setLicenseError("Device limit reached. Please deactivate on another device first.")
      } else if (err.message === "LICENSE_NOT_FOUND") {
        setLicenseError("License key not found. Please check your key.")
      } else {
        setLicenseError(err.message || "Activation failed. Please try again.")
      }
    } finally {
      setLicenseLoading(false)
    }
  }

  const handleDeactivateLicense = async () => {
    if (confirm("Are you sure you want to deactivate your license? You'll revert to the Free tier.")) {
      await setLicense({ tier: "free" })
      setLicenseState({ tier: "free" })
    }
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
          <div className="w-8 h-8 bg-ink rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-cream font-display font-bold text-sm">T</span>
          </div>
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
          <div className="p-4 border-b border-sand">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-4 w-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input
                type="text"
                placeholder="Search snippets..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-cream border border-sand rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent/40 focus:border-accent/40 transition-all text-ink"
              />
            </div>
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
          {selectedSnippet ? (
            <div className="max-w-3xl mx-auto w-full p-8 md:p-12">
              <div className="flex items-start justify-between mb-8 pb-6 border-b border-sand/60">
                <div>
                  <p className="text-xs font-medium text-muted uppercase tracking-wider mb-2">Shortcut</p>
                  <div className="inline-flex items-center">
                    <span className="font-mono text-xl md:text-2xl font-bold text-accent bg-accent/5 px-3 py-1.5 rounded-lg border border-accent/10 shadow-sm">
                      {prefix}{selectedSnippet.shortcut}
                    </span>
                  </div>
                </div>
                <button 
                  onClick={() => handleDelete(selectedSnippet.id)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted bg-white border border-sand hover:text-accent hover:border-accent/30 hover:bg-accent/5 rounded-lg transition-all shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  Delete
                </button>
              </div>
              
              <div>
                <p className="text-xs font-medium text-muted uppercase tracking-wider mb-3">Content</p>
                <div className="bg-white border border-sand rounded-2xl p-6 shadow-sm">
                  <p className="text-sm md:text-base leading-relaxed text-ink/90 whitespace-pre-wrap font-mono">
                    {selectedSnippet.content}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-center">
              <div className="max-w-sm">
                <div className="w-16 h-16 bg-sand/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                </div>
                <h3 className="text-lg font-display font-medium text-ink mb-2">No Snippet Selected</h3>
                <p className="text-sm text-muted">Select a snippet from the list on the left to view its details, or use the extension popup to create a new one.</p>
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
                      : license.tier === "lifetime"
                      ? "bg-ink text-cream border border-ink"
                      : "bg-accent text-white border border-accent"
                  }`}>
                    {license.tier.toUpperCase()}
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
                      Don't have a key?{" "}
                      <a
                        href="https://texty.app/#harga"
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
                    <button
                      onClick={handleDeactivateLicense}
                      className="w-full bg-white border border-sand hover:border-accent/30 hover:bg-accent/5 text-ink font-medium py-2.5 rounded-xl transition-all text-sm"
                    >
                      Deactivate License
                    </button>
                  </div>
                )}
              </div>

              {/* Preferences Section */}
              <div className="pt-6 border-t border-sand">
                <h3 className="text-sm font-semibold text-ink mb-3 uppercase tracking-wider">Preferences</h3>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  Expansion Prefix
                </label>
                <input
                  type="text"
                  value={prefix}
                  onChange={e => setPrefix(e.target.value)}
                  className="w-full bg-cream border border-sand rounded-xl px-4 py-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-accent/40 focus:border-accent/40 transition-all text-sm"
                  placeholder=";;"
                />
                <p className="text-[11px] text-muted mt-2 leading-relaxed">
                  The characters you type before your shortcut. Default is <code className="bg-cream border border-sand px-1 py-0.5 rounded text-ink text-[10px]">;;</code>
                </p>
              </div>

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
                      className="w-full flex items-center justify-center gap-2 bg-white border border-sand hover:border-accent/30 hover:bg-accent/5 text-ink font-medium py-2.5 px-4 rounded-xl cursor-pointer transition-all text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                      Import Backup (JSON)
                    </label>
                  </div>
                </div>
              </div>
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
    </div>
  )
}
