import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Mail, HelpCircle, MessageCircle, ExternalLink } from "lucide-react"

export const metadata: Metadata = {
  title: "Support | Texty",
  description: "Get help with the Texty Chrome Extension — contact us or browse common questions."
}

const SUPPORT_EMAIL = "support@algorhytme.site"

export default async function SupportPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params
  const isId = lang === "id"

  const t = {
    backHome: isId ? "Kembali ke Beranda" : "Back to Home",
    pageTitle: isId ? "Dukungan" : "Support",
    heading: isId ? "Kami Siap Membantu" : "We're Here to Help",
    subtitle: isId
      ? "Punya pertanyaan atau masalah dengan Texty? Tim kami siap membantu Anda."
      : "Have a question or issue with Texty? Our team is ready to help.",
    contactHeading: isId ? "Hubungi Kami" : "Contact Us",
    contactDesc: isId
      ? "Cara tercepat untuk mendapatkan bantuan adalah melalui email. Kami biasanya merespons dalam 1-2 hari kerja."
      : "The fastest way to get help is via email. We typically respond within 1-2 business days.",
    emailLabel: isId ? "Email Support" : "Support Email",
    emailButton: isId ? "Kirim Email" : "Send Email",
    faqHeading: isId ? "Pertanyaan Umum" : "Frequently Asked Questions",
    faqItems: [
      {
        q: isId ? "Bagaimana cara menggunakan Texty?" : "How do I use Texty?",
        a: isId
          ? "Cukup ketik awalan (default: ;;), diikuti shortcut snippet Anda, lalu spasi. Misalnya, ;;sig ␣ akan mengembangkan menjadi teks lengkap Anda. Anda juga bisa mengetik ;; saja untuk melihat daftar semua snippet."
          : "Just type the prefix (default: ;;), followed by your snippet shortcut, then a space. For example, ;;sig ␣ will expand into your full text. You can also just type ;; to browse all your snippets."
      },
      {
        q: isId ? "Apakah data saya aman?" : "Is my data safe?",
        a: isId
          ? "Ya. Snippet Anda disimpan sepenuhnya di perangkat Anda (chrome.storage.local). Texty tidak pernah mengirim konten snippet atau data pengetikan Anda ke server mana pun. Hanya lisensi Pro yang memerlukan komunikasi dengan server kami untuk validasi."
          : "Yes. Your snippets are stored entirely on your device (chrome.storage.local). Texty never sends your snippet content or typing data to any server. Only Pro licenses require communication with our server for validation."
      },
      {
        q: isId ? "Mengapa ekspansi tidak berfungsi di formulir tertentu?" : "Why doesn't expansion work on some forms?",
        a: isId
          ? "Texty sengaja tidak bekerja di field sensitif seperti password, nomor kartu kredit, halaman login, dan form pembayaran. Ini adalah fitur keamanan untuk melindungi data sensitif Anda."
          : "Texty intentionally does not work on sensitive fields like passwords, credit card numbers, login pages, and payment forms. This is a security feature to protect your sensitive data."
      },
      {
        q: isId ? "Bagaimana cara membatalkan ekspansi?" : "How do I undo an expansion?",
        a: isId
          ? "Tekan Ctrl+Z (atau Cmd+Z di Mac) dalam waktu 5 detik setelah ekspansi. Teks akan kembali ke shortcut asli Anda."
          : "Press Ctrl+Z (or Cmd+Z on Mac) within 5 seconds after expansion. The text will revert to your original shortcut."
      },
      {
        q: isId ? "Apa batasan tier gratis?" : "What are the free tier limits?",
        a: isId
          ? "Tier gratis memungkinkan hingga 10 snippet. Untuk snippet tak terbatas, Anda dapat upgrade ke Pro Lifetime."
          : "The free tier allows up to 10 snippets. For unlimited snippets, you can upgrade to Pro Lifetime."
      },
    ],
    docsHeading: isId ? "Dokumentasi" : "Documentation",
    docsDesc: isId
      ? "Lihat dokumentasi lengkap untuk detail fitur, tips, dan troubleshooting."
      : "Browse the full documentation for feature details, tips, and troubleshooting.",
    docsButton: isId ? "Lihat Panduan" : "View Guide",
    docsHref: `/${lang}/guide`,
    licenseHeading: isId ? "Lisensi & Akun" : "License & Account",
    licenseDesc: isId
      ? "Untuk masalah aktivasi lisensi, deaktivasi perangkat, atau pertanyaan seputar upgrade, silakan hubungi kami langsung melalui email."
      : "For license activation issues, device deactivation, or upgrade questions, please contact us directly via email.",
    privacyNote: isId
      ? "Lihat Kebijakan Privasi kami untuk informasi tentang bagaimana kami menangani data Anda."
      : "See our Privacy Policy for information on how we handle your data.",
  }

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
        {/* Sidebar / Header */}
        <header className="md:col-span-4 md:sticky md:top-32 space-y-6">
          <div>
            <p className="text-xs uppercase font-mono tracking-widest text-accent mb-3">
              {t.pageTitle}
            </p>
            <h1 className="text-4xl md:text-5xl font-display font-bold leading-[1.1] tracking-tight">
              {t.heading}
            </h1>
          </div>
          <div className="pt-6 border-t border-sand">
            <p className="text-sm font-medium">Texty Extension</p>
            <p className="text-sm text-muted mt-1">
              v1.0.0
            </p>
          </div>
          <div className="hidden md:block pt-6 border-t border-sand">
            <p className="text-sm text-muted leading-relaxed">
              {t.subtitle}
            </p>
          </div>
        </header>

        {/* Content */}
        <div className="md:col-span-8 space-y-16">
          {/* Contact Section */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                <Mail className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-2xl font-display font-bold">{t.contactHeading}</h2>
            </div>
            <p className="text-muted leading-relaxed mb-6">
              {t.contactDesc}
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-ink text-cream rounded-xl font-medium hover:bg-ink/90 transition-all shadow-sm"
            >
              <Mail className="w-4 h-4" />
              {t.emailButton}
            </a>
            <p className="mt-3 text-sm text-muted font-mono">
              {SUPPORT_EMAIL}
            </p>
          </section>

          {/* License Section */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-2xl font-display font-bold">{t.licenseHeading}</h2>
            </div>
            <p className="text-muted leading-relaxed">
              {t.licenseDesc}
            </p>
          </section>

          {/* FAQ Section */}
          <section>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-2xl font-display font-bold">{t.faqHeading}</h2>
            </div>
            <div className="space-y-6">
              {t.faqItems.map((item, i) => (
                <details key={i} className="group bg-white border border-sand rounded-2xl overflow-hidden shadow-sm transition-all">
                  <summary className="px-6 py-5 cursor-pointer list-none flex items-center justify-between font-medium text-ink group-open:text-accent transition-colors select-none">
                    <span>{item.q}</span>
                    <svg className="w-4 h-4 text-muted group-open:rotate-180 transition-transform shrink-0 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="px-6 pb-5">
                    <p className="text-muted leading-relaxed text-sm">{item.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* Documentation Link */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center">
                <ExternalLink className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-2xl font-display font-bold">{t.docsHeading}</h2>
            </div>
            <p className="text-muted leading-relaxed mb-4">
              {t.docsDesc}
            </p>
            <Link
              href={t.docsHref}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-sand rounded-xl font-medium text-ink hover:bg-sand/30 transition-all shadow-sm"
            >
              <ExternalLink className="w-4 h-4" />
              {t.docsButton}
            </Link>
          </section>

          {/* Privacy Link */}
          <div className="pt-8 border-t border-sand">
            <p className="text-sm text-muted">
              {t.privacyNote}{" "}
              <Link href={`/${lang}/privacy-policy`} className="text-accent hover:underline font-medium">
                {isId ? "Kebijakan Privasi" : "Privacy Policy"} →
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}