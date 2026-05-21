import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Privacy Policy | Texty",
  description: "Privacy Policy for Texty Chrome Extension"
}

const lastUpdated = "2026-05-13"

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params
  const isId = lang === "id"

  return (
    <div className="min-h-screen bg-cream text-ink selection:bg-accent selection:text-cream">
      {/* Navigation Bar */}
      <nav className="border-b border-sand bg-cream/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href={`/${lang}`} className="flex items-center gap-2 text-sm font-medium text-muted hover:text-ink transition-colors duration-200">
            <ArrowLeft className="w-4 h-4" />
            {isId ? "Kembali ke Beranda" : "Back to Home"}
          </Link>
          <span className="font-display font-semibold tracking-tight">Texty</span>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
        {/* Sidebar / Header */}
        <header className="md:col-span-4 md:sticky md:top-32 space-y-6">
          <div>
            <p className="text-xs uppercase font-mono tracking-widest text-accent mb-3">
              {isId ? "Kebijakan Privasi" : "Privacy Policy"}
            </p>
            <h1 className="text-4xl md:text-5xl font-display font-bold leading-[1.1] tracking-tight">
              {isId ? "Privasi Anda adalah Prioritas" : "Your Privacy is Our Priority"}
            </h1>
          </div>
          <div className="pt-6 border-t border-sand">
            <p className="text-sm font-medium">Texty Extension</p>
            <p className="text-sm text-muted mt-1">
              {isId ? `Diperbarui: ${lastUpdated}` : `Updated: ${lastUpdated}`}
            </p>
          </div>
          <div className="hidden md:block pt-6 border-t border-sand">
            <p className="text-sm text-muted leading-relaxed">
              {isId 
                ? "Prinsip utama kami sederhana: data snippet Anda tetap berada di perangkat Anda. Kami membuat Texty sebagai alat local-first."
                : "Our core principle is simple: your snippet data stays on your device. We built Texty as a local-first tool."}
            </p>
          </div>
        </header>

        {/* Content */}
        <div className="md:col-span-8">
          {isId ? (
            <div className="space-y-12">
              <section>
                <p className="text-lg leading-relaxed text-muted mb-8">
                  Kebijakan Privasi ini menjelaskan bagaimana Texty (“Texty”, “kami”) mengumpulkan, menggunakan,
                  menyimpan, dan melindungi informasi saat Anda menggunakan ekstensi Chrome Texty dan situs web
                  kami (texty.algorhytme.site). Texty dirancang sebagai text expander local‑first untuk pekerja solo,
                  freelancer, customer support, dan virtual assistant.
                </p>

                <div className="bg-sand/30 p-6 rounded-xl border border-sand">
                  <h2 className="text-xl font-display font-bold mb-4">Ringkasan Singkat</h2>
                  <ul className="list-disc pl-5 space-y-2 text-sm text-muted">
                    <li>Kami <strong className="text-ink font-semibold">tidak membaca atau mengirim</strong> konten snippet/teks yang Anda ketik. Texty memproses teks yang diketik secara lokal hanya untuk mendeteksi pemicu yang dikonfigurasi.</li>
                    <li>Data yang kami terima terbatas pada email dan status lisensi untuk aktivasi Pro.</li>
                    <li>Pembayaran diproses oleh pihak ketiga (LemonSqueezy) dan kami menerima detail transaksi yang relevan.</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Izin Ekstensi Chrome (Permissions)</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Untuk berfungsi dengan baik, Texty memerlukan beberapa izin (permissions) pada browser Anda. 
                  Berikut adalah daftar izin yang kami minta dan alasannya sesuai dengan kebijakan Chrome Web Store:
                </p>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li><strong className="text-ink font-semibold">Storage (Penyimpanan):</strong> Digunakan murni secara lokal untuk menyimpan konfigurasi dan konten snippet di perangkat Anda. Kami tidak mensinkronkan ini ke server kami secara default.</li>
                  <li><strong className="text-ink font-semibold">ContextMenus (Menu Konteks):</strong> Memungkinkan Texty menambahkan pintasan klik kanan sehingga Anda dapat dengan mudah memperluas teks atau mengelola snippet langsung dari form input.</li>
                  <li><strong className="text-ink font-semibold">Alarms (Alarm):</strong> Digunakan untuk menjalankan proses di latar belakang secara efisien, seperti memvalidasi status lisensi tanpa membuat ekstensi selalu aktif (menghemat memori dan baterai).</li>
                  <li><strong className="text-ink font-semibold">Host Permissions (texty.algorhytme.site):</strong> Izin jaringan spesifik ini diperlukan agar ekstensi dapat berkomunikasi dengan server kami semata-mata untuk tujuan validasi lisensi Pro (aktivasi dan pengecekan).</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Informasi yang Kami Kumpulkan</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>
                    <strong className="text-ink font-semibold">Data akun & lisensi:</strong> alamat email, kunci lisensi, status aktivasi, tier lisensi,
                    dan metadata perangkat (hash device ID) untuk membatasi jumlah perangkat sesuai paket.
                  </li>
                  <li>
                    <strong className="text-ink font-semibold">Data transaksi:</strong> informasi pembayaran yang dikirim oleh LemonSqueezy (mis. ID pesanan,
                    jumlah, mata uang, status pembayaran). Kami tidak menyimpan detail kartu pembayaran.
                  </li>
                  <li>
                    <strong className="text-ink font-semibold">Analitik situs web:</strong> metrik agregat dari Vercel Analytics (mis. halaman yang dikunjungi,
                    jenis perangkat, dan lokasi umum berdasarkan IP). Data ini digunakan untuk meningkatkan kualitas
                    situs dan tidak ditujukan untuk pelacakan iklan.
                  </li>
                  <li>
                    <strong className="text-ink font-semibold">Data operasional terbatas:</strong> log teknis minimal untuk keamanan dan troubleshooting.
                  </li>
                  <li>
                    <strong className="text-ink font-semibold">Komunikasi dukungan:</strong> isi pesan yang Anda kirimkan ke email support untuk membantu
                    penyelesaian masalah.
                  </li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Informasi yang Tidak Kami Kumpulkan</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>Konten snippet, pesan, email, atau teks apa pun yang Anda ketik.</li>
                  <li>Riwayat browsing, halaman yang Anda kunjungi, atau isi halaman web.</li>
                  <li>Data sensitif seperti kata sandi, isi form, atau informasi kartu kredit penuh Anda.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Cara Kami Menggunakan Informasi</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>Memproses pembelian dan mengirim kunci lisensi melalui email.</li>
                  <li>Memvalidasi lisensi (verifikasi batas perangkat dan masa aktif langganan).</li>
                  <li>Mencegah penyalahgunaan, pembajakan lisensi, dan menjaga keamanan layanan.</li>
                  <li>Memberikan dukungan teknis dan layanan pelanggan.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Dasar Pemrosesan Data & Retensi</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Kami memproses data untuk memenuhi kontrak layanan (aktivasi lisensi), kepatuhan hukum,
                  dan kepentingan sah untuk keamanan. Snippet Anda disimpan <strong className="text-ink font-semibold">lokal</strong> di browser Anda (Chrome storage). 
                  Data lisensi dan transaksi disimpan selama akun aktif dan sepanjang diperlukan untuk kepatuhan legal 
                  atau penyelesaian sengketa. Anda dapat meminta penghapusan data lisensi kapan saja.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Berbagi Data & Transfer Internasional</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Kami hanya membagikan data dengan penyedia layanan tepercaya untuk menjalankan layanan:
                </p>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li><strong className="text-ink font-semibold">LemonSqueezy</strong> (Pemroses Pembayaran)</li>
                  <li><strong className="text-ink font-semibold">Supabase</strong> (Penyimpanan Data Lisensi & Backend)</li>
                  <li><strong className="text-ink font-semibold">Resend</strong> (Pengiriman Email)</li>
                  <li><strong className="text-ink font-semibold">Vercel</strong> (Hosting Situs & Analitik)</li>
                </ul>
                <p className="text-sm text-muted leading-relaxed mt-4">
                  Penyedia layanan kami beroperasi secara global. Data Anda dapat diproses di negara
                  tempat infrastruktur mereka berada. <strong className="text-ink font-semibold">Kami sama sekali tidak pernah menjual data pribadi Anda.</strong>
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Hak dan Keamanan Anda</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Kami menerapkan praktik keamanan standar industri termasuk enkripsi, kontrol akses, dan 
                  validasi webhook pembayaran yang ketat. Anda memiliki hak untuk mengakses, memperbaiki, 
                  atau menghapus data lisensi Anda dengan menghubungi dukungan kami. Anda juga dapat menolak 
                  analitik web dengan menggunakan pengaturan browser (seperti Do Not Track) atau pemblokir iklan.
                </p>
                <p className="text-sm text-muted leading-relaxed">
                  <em className="text-ink">Catatan Privasi Anak:</em> Texty tidak ditujukan untuk pengguna di bawah 13 tahun, 
                  dan kami tidak secara sadar mengumpulkan data dari anak-anak.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Kontak Kami</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Kami dapat memperbarui kebijakan ini dari waktu ke waktu. Pertanyaan privasi, permintaan data, 
                  atau kekhawatiran terkait dapat dikirimkan langsung kepada kami di:
                </p>
                <p className="mt-4">
                  <a href="mailto:support@algorhytme.site" className="font-mono text-sm bg-sand/30 hover:bg-sand/50 transition-colors inline-block px-4 py-2 rounded-md border border-sand text-accent font-medium">support@algorhytme.site</a>
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-12">
              <section>
                <p className="text-lg leading-relaxed text-muted mb-8">
                  This Privacy Policy explains how Texty (“Texty”, “we”) collects, uses, stores, and protects
                  information when you use the Texty Chrome extension and our website (texty.algorhytme.site). Texty is a
                  local‑first text expander built for solo workers, freelancers, customer support teams, and
                  virtual assistants.
                </p>

                <div className="bg-sand/30 p-6 rounded-xl border border-sand">
                  <h2 className="text-xl font-display font-bold mb-4">Quick Summary</h2>
                  <ul className="list-disc pl-5 space-y-2 text-sm text-muted">
                    <li>We <strong className="text-ink font-semibold">do not read or transmit</strong> your snippet content or any typed text. Texty processes typed text locally only to detect configured triggers.</li>
                    <li>We only receive your email and license status for Pro activation.</li>
                    <li>Payments are processed by a third‑party (LemonSqueezy), and we receive relevant transaction data.</li>
                  </ul>
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Chrome Extension Permissions</h2>
                <p className="text-sm text-muted leading-relaxed">
                  To function properly, Texty requires certain permissions in your browser. Below is a detailed 
                  list of the permissions we request and why, in accordance with Chrome Web Store policies:
                </p>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li><strong className="text-ink font-semibold">Storage:</strong> Used strictly locally to save your configuration and snippet content on your device. We do not sync this to our servers by default.</li>
                  <li><strong className="text-ink font-semibold">ContextMenus:</strong> Allows Texty to add a right-click shortcut so you can easily expand text or manage snippets directly from input fields.</li>
                  <li><strong className="text-ink font-semibold">Alarms:</strong> Used to run background processes efficiently, such as validating license status periodically without keeping the extension constantly active (saving memory and battery).</li>
                  <li><strong className="text-ink font-semibold">Host Permissions (texty.algorhytme.site):</strong> This specific network permission is required for the extension to communicate with our servers solely for Pro license validation (activation and checks).</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Information We Collect</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>
                    <strong className="text-ink font-semibold">Account & license data:</strong> email address, license key, activation status, tier, and
                    device metadata (hashed device ID) to enforce device limits per plan.
                  </li>
                  <li>
                    <strong className="text-ink font-semibold">Transaction data:</strong> payment details sent by LemonSqueezy (e.g., order ID, amount,
                    currency, payment status). We do not store raw card information.
                  </li>
                  <li>
                    <strong className="text-ink font-semibold">Website analytics:</strong> aggregated metrics from Vercel Analytics (e.g., visited pages,
                    device type, and approximate location based on IP). This is used to improve the site and is
                    not used for ad targeting.
                  </li>
                  <li>
                    <strong className="text-ink font-semibold">Limited operational data:</strong> minimal technical logs for security and troubleshooting.
                  </li>
                  <li>
                    <strong className="text-ink font-semibold">Support communications:</strong> the content you send to support so we can resolve issues.
                  </li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Information We Do Not Collect</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>Your snippet content, messages, emails, or any text you type.</li>
                  <li>Your browsing history, visited pages, or web page content.</li>
                  <li>Sensitive data such as passwords, form contents, or full payment details.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">How We Use Information</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>Process purchases and deliver license keys via email.</li>
                  <li>Validate licenses, including device limits.</li>
                  <li>Prevent abuse, license piracy, and maintain service security.</li>
                  <li>Provide technical customer support.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Data Processing Basis & Retention</h2>
                <p className="text-sm text-muted leading-relaxed">
                  We process data to perform the service contract (license activation), comply with legal
                  obligations, and for legitimate interests in security. Snippets are stored <strong className="text-ink font-semibold">locally</strong> in your browser (Chrome storage). License and transaction data
                  are retained while the account remains active and as needed for legal compliance or dispute
                  resolution. You may request deletion of license data at any time.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Data Sharing & International Transfers</h2>
                <p className="text-sm text-muted leading-relaxed">We only share data with trusted providers necessary to operate the service:</p>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li><strong className="text-ink font-semibold">LemonSqueezy</strong> (Payment Processor)</li>
                  <li><strong className="text-ink font-semibold">Supabase</strong> (License Storage & Backend)</li>
                  <li><strong className="text-ink font-semibold">Resend</strong> (Email Delivery)</li>
                  <li><strong className="text-ink font-semibold">Vercel</strong> (Website Hosting & Analytics)</li>
                </ul>
                <p className="text-sm text-muted leading-relaxed mt-4">
                  Our providers operate globally. Your data may be processed in countries where
                  their infrastructure is located. <strong className="text-ink font-semibold">We never sell your personal data.</strong>
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Your Rights and Security</h2>
                <p className="text-sm text-muted leading-relaxed">
                  We use standard security practices including encryption, access controls, and strict webhook
                  validation. You can request access, correction, or deletion of your license data by contacting us.
                  You can opt out of website analytics by using browser settings or ad blockers. Core
                  Texty functionality does not depend on analytics.
                </p>
                <p className="text-sm text-muted leading-relaxed">
                  <em className="text-ink">Children's Privacy:</em> Texty is not intended for children under 13, and we do not knowingly collect data from
                  children.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Contact Us</h2>
                <p className="text-sm text-muted leading-relaxed">
                  We may update this policy from time to time. Privacy inquiries, data requests, or concerns 
                  can be sent directly to us at:
                </p>
                <p className="mt-4">
                  <a href="mailto:support@algorhytme.site" className="font-mono text-sm bg-sand/30 hover:bg-sand/50 transition-colors inline-block px-4 py-2 rounded-md border border-sand text-accent font-medium">support@algorhytme.site</a>
                </p>
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-sand py-8 text-center text-sm text-muted">
        <p>&copy; {new Date().getFullYear()} Texty. {isId ? "Seluruh hak cipta dilindungi." : "All rights reserved."}</p>
      </footer>
    </div>
  )
}

