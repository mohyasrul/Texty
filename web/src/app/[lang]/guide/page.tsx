"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Zap, Keyboard, Search, Undo2, MousePointer2, Settings, Download, Upload, Shield, Sparkles } from "lucide-react"

export default function GuidePage() {
  const [activeStep, setActiveStep] = useState(0)

  // Detect language from URL segment, default to "en"
  const pathname = typeof window !== "undefined" ? window.location.pathname : ""
  const lang = pathname.startsWith("/id") ? "id" : "en"
  const isId = lang === "id"

  const t = {
    backHome: isId ? "Kembali ke Beranda" : "Back to Home",
    pageTitle: isId ? "Panduan" : "Guide",
    heading: isId ? "Mulai dengan Texty" : "Get Started with Texty",
    subtitle: isId
      ? "Panduan langkah demi langkah untuk menguasai Texty dalam 5 menit."
      : "Step-by-step guide to master Texty in 5 minutes.",
    stepsLabel: isId ? "Langkah" : "Step",
    of: isId ? "dari" : "of",
    steps: [
      {
        icon: Download,
        color: "bg-emerald-500",
        title: isId ? "Install Ekstensi" : "Install Extension",
        desc: isId
          ? "Tambahkan Texty ke Chrome dari Chrome Web Store. Klik 'Add to Chrome' dan ikuti petunjuk instalasi."
          : "Add Texty to Chrome from the Chrome Web Store. Click 'Add to Chrome' and follow the installation prompts.",
        details: isId ? [
          "Buka Chrome Web Store dan cari 'Texty'",
          "Klik tombol 'Add to Chrome'",
          "Konfirmasi dengan 'Add Extension'",
          "Texty akan muncul di toolbar Chrome Anda",
        ] : [
          "Open Chrome Web Store and search for 'Texty'",
          "Click 'Add to Chrome'",
          "Confirm with 'Add Extension'",
          "Texty will appear in your Chrome toolbar",
        ],
      },
      {
        icon: Zap,
        color: "bg-amber-500",
        title: isId ? "Buat Snippet Pertama" : "Create Your First Snippet",
        desc: isId
          ? "Klik ikon Texty di toolbar untuk membuka popup. Isi shortcut dan konten, lalu klik 'Add Snippet'."
          : "Click the Texty icon in your toolbar to open the popup. Fill in a shortcut and content, then click 'Add Snippet'.",
        details: isId ? [
          "Klik ikon Texty di toolbar Chrome",
          "Masukkan shortcut (contoh: 'salam') di kolom Shortcut",
          "Tulis teks lengkap di kolom Content",
          "Klik 'Add Snippet' untuk menyimpan",
          <span key="tip">💡 <strong>Tip:</strong> Shortcut hanya boleh huruf kecil, angka, strip, dan underscore</span>,
        ] : [
          "Click the Texty icon in Chrome toolbar",
          "Enter a shortcut (e.g., 'hello') in the Shortcut field",
          "Write the full text in the Content field",
          "Click 'Add Snippet' to save",
          <span key="tip">💡 <strong>Tip:</strong> Shortcuts can only contain lowercase letters, numbers, hyphens, and underscores</span>,
        ],
      },
      {
        icon: Keyboard,
        color: "bg-blue-500",
        title: isId ? "Ekspansi Teks" : "Expand Text",
        desc: isId
          ? "Ketik prefix (default: ;;) + shortcut + spasi di kolom teks mana pun. Teks akan otomatis mengembang."
          : "Type the prefix (default: ;;) + shortcut + space in any text field. Your text will automatically expand.",
        details: isId ? [
          "Buka kolom teks di situs mana pun (Gmail, WhatsApp Web, dsb.)",
          <span key="code">Ketik <code className="bg-sand px-1.5 py-0.5 rounded font-mono text-xs">{';;salam'}</code> lalu spasi</span>,
          "Teks akan otomatis berubah menjadi konten snippet Anda",
          <span key="warn">⚠️ <strong>Catatan:</strong> Ekspansi tidak berfungsi di field password atau form login</span>,
        ] : [
          "Open a text field on any website (Gmail, WhatsApp Web, etc.)",
          <span key="code">Type <code className="bg-sand px-1.5 py-0.5 rounded font-mono text-xs">{';;hello'}</code> then space</span>,
          "Your text will automatically expand into the snippet content",
          <span key="warn">⚠️ <strong>Note:</strong> Expansion does not work on password fields or login forms</span>,
        ],
      },
      {
        icon: Search,
        color: "bg-purple-500",
        title: isId ? "Pencarian Inline" : "Inline Search",
        desc: isId
          ? "Ketik ;; saja (tanpa shortcut) untuk melihat daftar semua snippet. Gunakan tombol panah untuk navigasi, Enter untuk memilih."
          : "Just type ;; (without a shortcut) to see a dropdown of all your snippets. Use arrow keys to navigate, Enter to select.",
        details: isId ? [
          <span key="code">Ketik <code className="bg-sand px-1.5 py-0.5 rounded font-mono text-xs">{';;'}</code> di kolom teks mana pun</span>,
          "Dropdown muncul dengan daftar snippet",
          <span key="nav">Gunakan <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">↑</kbd> <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">↓</kbd> untuk navigasi</span>,
          <span key="action">Tekan <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">Enter</kbd> untuk memilih, <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">Esc</kbd> untuk menutup</span>,
        ] : [
          <span key="code">Type <code className="bg-sand px-1.5 py-0.5 rounded font-mono text-xs">{';;'}</code> in any text field</span>,
          "A dropdown appears with your snippet list",
          <span key="nav">Use <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">↑</kbd> <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">↓</kbd> to navigate</span>,
          <span key="action">Press <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">Enter</kbd> to select, <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">Esc</kbd> to dismiss</span>,
        ],
      },
      {
        icon: Undo2,
        color: "bg-rose-500",
        title: isId ? "Membatalkan Ekspansi" : "Undo Expansion",
        desc: isId
          ? "Tekan Ctrl+Z (Cmd+Z di Mac) dalam 5 detik setelah ekspansi untuk mengembalikan teks ke shortcut asli."
          : "Press Ctrl+Z (Cmd+Z on Mac) within 5 seconds after expansion to revert to your original shortcut.",
        details: isId ? [
          <span key="undo">Setelah ekspansi, tekan <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">Ctrl+Z</kbd> (Windows) atau <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">Cmd+Z</kbd> (Mac)</span>,
          "Teks kembali ke shortcut asli",
          <span key="time">⏱️ Hanya tersedia dalam 5 detik setelah ekspansi</span>,
        ] : [
          <span key="undo">After expansion, press <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">Ctrl+Z</kbd> (Windows) or <kbd className="bg-white border border-sand px-1 py-0.5 rounded text-xs">Cmd+Z</kbd> (Mac)</span>,
          "Text reverts to the original shortcut",
          <span key="time">⏱️ Only available within 5 seconds after expansion</span>,
        ],
      },
      {
        icon: MousePointer2,
        color: "bg-cyan-500",
        title: isId ? "Simpan via Klik Kanan" : "Save via Right Click",
        desc: isId
          ? "Sorot teks di halaman mana pun, klik kanan, pilih 'Save to Texty'. Jendela simpan cepat akan muncul."
          : "Highlight text on any page, right-click, select 'Save to Texty'. A quick-save window will appear.",
        details: isId ? [
          "Sorot teks yang ingin disimpan di halaman web mana pun",
          "Klik kanan → pilih 'Save to Texty'",
          "Beri nama shortcut, lalu klik 'Save Snippet'",
          <span key="pro">✨ Anda bahkan tidak perlu membuka popup extension!</span>,
        ] : [
          "Highlight text you want to save on any webpage",
          "Right-click → select 'Save to Texty'",
          "Give it a shortcut name, then click 'Save Snippet'",
          <span key="pro">✨ You don't even need to open the extension popup!</span>,
        ],
      },
      {
        icon: Settings,
        color: "bg-stone-500",
        title: isId ? "Dashboard & Pengaturan" : "Dashboard & Settings",
        desc: isId
          ? "Buka Dashboard Texty untuk mengelola snippet, ubah prefix, export/import data, dan aktivasi lisensi Pro."
          : "Open the Texty Dashboard to manage snippets, change the prefix, export/import data, and activate a Pro license.",
        details: isId ? [
          "Klik kanan ikon Texty → pilih 'Options'",
          "Kelola semua snippet: lihat, cari, hapus",
          "Export/Import data via JSON untuk backup",
          "Ubah prefix ekspansi di Settings → Preferences",
          "Aktivasi lisensi Pro di Settings → License",
        ] : [
          "Right-click the Texty icon → select 'Options'",
          "Manage all snippets: view, search, delete",
          "Export/Import data via JSON for backup",
          "Change the expansion prefix in Settings → Preferences",
          "Activate Pro license in Settings → License",
        ],
      },
    ],
    proTipHeading: isId ? "💡 Tips Pro" : "💡 Pro Tips",
    proTips: isId ? [
      "Gunakan shortcut yang intuitif seperti 'salam', 'harga', 'alamat', 'ttd'",
      "Prefix bisa diubah! Buka Dashboard → Settings → Preferences",
      "Buat snippet untuk template email yang sering digunakan",
      "Gunakan inline search (;;) jika Anda lupa nama shortcut",
      "Backup snippet Anda secara berkala via Export JSON",
    ] : [
      "Use intuitive shortcuts like 'greeting', 'price', 'address', 'sig'",
      "Prefix is customizable! Go to Dashboard → Settings → Preferences",
      "Create snippets for frequently used email templates",
      "Use inline search (;;) if you forget a shortcut name",
      "Back up your snippets regularly via Export JSON",
    ],
    nextBtn: isId ? "Lanjut →" : "Next →",
    prevBtn: isId ? "← Kembali" : "← Prev",
  }

  const step = t.steps[activeStep]
  const StepIcon = step.icon

  return (
    <div className="min-h-screen bg-cream text-ink selection:bg-accent selection:text-cream">
      {/* Navigation Bar */}
      <nav className="border-b border-sand bg-cream/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href={`/${lang}`} className="flex items-center gap-2 text-sm font-medium text-muted hover:text-ink transition-colors duration-200">
            <ArrowLeft className="w-4 h-4" />
            {t.backHome}
          </Link>
          <span className="font-display font-semibold tracking-tight">Texty</span>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
        {/* Sidebar */}
        <header className="md:col-span-4 md:sticky md:top-32 space-y-6">
          <div>
            <p className="text-xs uppercase font-mono tracking-widest text-accent mb-3">
              {t.pageTitle}
            </p>
            <h1 className="text-4xl md:text-5xl font-display font-bold leading-[1.1] tracking-tight">
              {t.heading}
            </h1>
          </div>
          <p className="text-sm text-muted leading-relaxed">
            {t.subtitle}
          </p>

          {/* Step indicators */}
          <div className="pt-6 border-t border-sand space-y-1">
            {t.steps.map((s, i) => {
              const Icon = s.icon
              const isActive = i === activeStep
              const isDone = i < activeStep
              return (
                <button
                  key={i}
                  onClick={() => setActiveStep(i)}
                  className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm ${
                    isActive
                      ? "bg-accent/10 border border-accent/20 font-medium text-ink"
                      : isDone
                      ? "text-muted/60"
                      : "text-muted hover:bg-sand/30"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                    isActive ? "bg-accent text-white" : isDone ? "bg-sand" : "bg-white border border-sand"
                  }`}>
                    {isDone ? (
                      <svg className="w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-muted"}`} />
                    )}
                  </div>
                  <span className="truncate">{s.title}</span>
                </button>
              )
            })}
          </div>
        </header>

        {/* Main Content */}
        <div className="md:col-span-8">
          {/* Step header */}
          <div className="flex items-center gap-4 mb-8">
            <div className={`w-14 h-14 ${step.color} rounded-2xl flex items-center justify-center shadow-lg`}>
              <StepIcon className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted font-mono uppercase tracking-wider">
                {t.stepsLabel} {activeStep + 1} {t.of} {t.steps.length}
              </p>
              <h2 className="text-2xl font-display font-bold">{step.title}</h2>
            </div>
          </div>

          {/* Description */}
          <p className="text-muted leading-relaxed text-lg mb-8">
            {step.desc}
          </p>

          {/* Detail list */}
          <div className="bg-white border border-sand rounded-2xl p-6 md:p-8 shadow-sm space-y-4 mb-8">
            {step.details.map((detail, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="mt-0.5 w-6 h-6 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                  <span className="text-xs font-mono font-semibold text-accent">{i + 1}</span>
                </div>
                <p className="text-sm text-ink/80 leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>

          {/* Pro Tips */}
          <div className="bg-accent/5 border border-accent/10 rounded-2xl p-6 mb-8">
            <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              {t.proTipHeading}
            </h3>
            <ul className="space-y-2">
              {t.proTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted">
                  <span className="text-accent mt-0.5 shrink-0">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-sand">
            <button
              onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
              disabled={activeStep === 0}
              className="px-5 py-2.5 text-sm font-medium bg-white border border-sand rounded-xl hover:bg-sand/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {t.prevBtn}
            </button>

            <div className="flex items-center gap-1.5">
              {t.steps.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === activeStep ? "bg-accent w-6" : i < activeStep ? "bg-sand" : "bg-sand/50"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => setActiveStep(Math.min(t.steps.length - 1, activeStep + 1))}
              disabled={activeStep === t.steps.length - 1}
              className="px-5 py-2.5 text-sm font-medium bg-accent text-white rounded-xl hover:bg-accent-dark transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {t.nextBtn}
            </button>
          </div>

          {/* Completion CTA */}
          {activeStep === t.steps.length - 1 && (
            <div className="mt-8 bg-ink rounded-2xl p-8 text-cream text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <div className="relative">
                <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-display font-bold text-xl mb-2">
                  {isId ? "Anda Siap Menggunakan Texty!" : "You're Ready to Use Texty!"}
                </h3>
                <p className="text-stone-400 text-sm mb-6 max-w-md mx-auto">
                  {isId
                    ? "Sekarang Anda sudah menguasai semua fitur Texty. Mulai hemat ribuan keystrokes setiap hari."
                    : "You've now mastered all Texty features. Start saving thousands of keystrokes every day."}
                </p>
                <Link
                  href={`/${lang}/support`}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-dark transition-all text-sm"
                >
                  {isId ? "Butuh Bantuan? Hubungi Support →" : "Need Help? Contact Support →"}
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}