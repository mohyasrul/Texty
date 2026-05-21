"use client"

import { useState, useCallback } from "react"
import { Clock } from "lucide-react"

type SuccessContent = {
  title: string
  subtitle: string
  keyLabel: string
  copyBtn: string
  copied: string
  installExt: string
  howToActivate: string
  steps: string[]
  upsell: string
  upsellBtn: string
}

export default function SuccessClient({
  licenseKey,
  t,
  lang
}: {
  licenseKey: string
  t: SuccessContent
  lang: string
}) {
  const [copied, setCopied] = useState(false)
  const [polling, setPolling] = useState(false)

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(licenseKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [licenseKey])

  const handleRefresh = useCallback(() => {
    setPolling(true)
    window.location.reload()
  }, [])

  const handleInstall = useCallback(() => {
    const cwsUrl = process.env.NEXT_PUBLIC_CWS_URL
    if (cwsUrl) {
      window.open(cwsUrl, '_blank')
    } else {
      const msg = lang === 'id'
        ? 'Texty sedang dalam proses review oleh Google Chrome Web Store. Kami perkirakan akan tersedia dalam 1–2 minggu. Terima kasih atas kesabaran Anda!'
        : 'Texty is currently under review by Google Chrome Web Store. We expect to be available within 1–2 weeks. Thank you for your patience!'
      alert(msg)
    }
  }, [lang])

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white border border-[#E8DFD0] rounded-2xl p-10 text-center">
        {/* Success icon */}
        <div className="w-14 h-14 rounded-full bg-[#C04A3A] text-white flex items-center justify-center text-3xl mx-auto mb-4">
          ✓
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-[#1C1C1C] mb-2">{t.title}</h1>
        <p className="text-[#7A7268] text-sm mb-6">{t.subtitle}</p>

        {/* License key */}
        <div className="mb-2">
          <p className="text-xs text-[#7A7268] uppercase tracking-wider mb-2">{t.keyLabel}</p>
          <div
            className="bg-[#FAF7F2] border-2 border-dashed border-[#C04A3A] rounded-xl p-4 font-mono text-lg font-bold text-[#1C1C1C] select-all"
          >
            {licenseKey}
          </div>
        </div>

        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="text-xs text-[#7A7268] hover:text-[#1C1C1C] cursor-pointer mb-6 transition-colors"
        >
          {copied ? t.copied : t.copyBtn}
        </button>

        {/* How to activate */}
        <div className="text-left mb-6 bg-[#FAF7F2] rounded-xl p-4">
          <h2 className="text-sm font-semibold text-[#1C1C1C] mb-2">{t.howToActivate}</h2>
          <ol className="text-xs text-[#7A7268] space-y-1 list-decimal list-inside">
            {t.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        {/* Action buttons */}
        <button
          onClick={handleInstall}
          className="block w-full py-3 bg-[#1C1C1C]/80 text-white rounded-xl font-medium hover:bg-[#1C1C1C] transition-colors mb-2 cursor-pointer inline-flex items-center justify-center gap-2"
        >
          <Clock className="w-4 h-4" />
          {t.installExt}
        </button>

        {/* Upsell */}
        <div className="mt-6 p-4 bg-[#FAF7F2] rounded-xl text-xs text-[#7A7268]">
          {t.upsell} ·{" "}
          <a href="#" className="text-[#C04A3A] hover:underline font-medium">
            {t.upsellBtn}
          </a>
        </div>
      </div>
    </div>
  )
}