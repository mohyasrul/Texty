import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Terms of Service | Texty",
  description: "Terms of Service for Texty Chrome Extension"
}

const lastUpdated = "2026-05-13"

export default async function TermsPage({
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
              {isId ? "Ketentuan Layanan" : "Terms of Service"}
            </p>
            <h1 className="text-4xl md:text-5xl font-display font-bold leading-[1.1] tracking-tight">
              {isId ? "Ketentuan Penggunaan Texty" : "Texty Terms of Use"}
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
                ? "Dengan mengakses atau menggunakan Texty, Anda menyetujui seluruh ketentuan layanan ini. Harap baca dengan saksama."
                : "By accessing or using Texty, you agree to all these terms of service. Please read them carefully."}
            </p>
          </div>
        </header>

        {/* Content */}
        <div className="md:col-span-8">
          {isId ? (
            <div className="space-y-12">
              <section>
                <p className="text-lg leading-relaxed text-muted mb-8">
                  Ketentuan Layanan ini mengatur penggunaan Anda atas ekstensi Chrome Texty dan situs web kami
                  (textysnippets.vercel.app). Dengan mengakses atau menggunakan Texty, Anda menyetujui ketentuan ini.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Definisi</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li><strong className="text-ink font-semibold">Texty</strong>: ekstensi Chrome dan layanan terkait yang kami sediakan.</li>
                  <li><strong className="text-ink font-semibold">Pengguna</strong>: individu yang memasang atau menggunakan Texty.</li>
                  <li><strong className="text-ink font-semibold">Lisensi</strong>: hak penggunaan fitur Pro sesuai paket yang dibeli.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Akun & Lisensi</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>Lisensi bersifat per pengguna dan tidak dapat dipindahtangankan tanpa persetujuan tertulis dari kami.</li>
                  <li>Anda bertanggung jawab penuh untuk menjaga kerahasiaan kunci lisensi (license key) Anda.</li>
                  <li>Satu lisensi dapat digunakan pada jumlah perangkat tertentu sesuai dengan tier yang Anda beli.</li>
                  <li>Kami berhak menonaktifkan lisensi jika terdeteksi penyalahgunaan, pembagian kunci lisensi secara publik, atau pelanggaran ketentuan.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Penggunaan yang Dilarang</h2>
                <p className="text-sm text-muted leading-relaxed">Anda setuju untuk tidak:</p>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>Menggunakan Texty untuk aktivitas ilegal, penipuan, atau melanggar hukum yang berlaku.</li>
                  <li>Mencoba membalikkan (reverse engineering), membongkar, memodifikasi, atau mengekstrak kode sumber Texty.</li>
                  <li>Membagikan kunci lisensi Anda kepada orang lain atau mengakali batas maksimal perangkat yang diizinkan.</li>
                  <li>Melakukan tindakan yang dapat merusak, membebani, atau mengganggu server dan jaringan Texty.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Pembayaran & Refund</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Semua transaksi pembayaran diproses dengan aman oleh pihak ketiga penyedia pembayaran kami (LemonSqueezy). 
                  Kebijakan pengembalian dana (refund) mengikuti ketentuan spesifik yang ditampilkan pada saat pembelian, 
                  serta kebijakan platform LemonSqueezy. Untuk pertanyaan atau masalah terkait pembayaran, Anda dapat menghubungi 
                  kami melalui email dukungan.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Layanan & Ketersediaan</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Kami berupaya maksimal untuk menjaga layanan Texty tetap tersedia dan berjalan lancar. Namun, 
                  kami tidak memberikan jaminan bahwa layanan akan selalu bebas dari gangguan atau error 100% setiap saat. 
                  Pemeliharaan rutin, pembaruan, atau masalah teknis dari penyedia infrastruktur dapat menyebabkan downtime sementara.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Kepemilikan & Hak Kekayaan Intelektual</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Texty, termasuk namun tidak terbatas pada kode sumber, desain, teks, grafis, logo, dan antarmuka, 
                  dilindungi oleh hak cipta dan hak kekayaan intelektual lainnya. Anda diberikan lisensi terbatas 
                  untuk menggunakan aplikasi, namun Anda tidak memperoleh hak kepemilikan apa pun atas perangkat lunak Texty.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Batasan Tanggung Jawab</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Texty disediakan secara "sebagaimana adanya" (as is) dan "sebagaimana tersedia" (as available) tanpa jaminan apa pun, 
                  baik tersurat maupun tersirat. Kami tidak bertanggung jawab atas kerugian tidak langsung, kehilangan keuntungan, 
                  kehilangan data (termasuk hilangnya snippet Anda jika terhapus secara lokal), atau kerusakan lain yang 
                  timbul dari penggunaan atau ketidakmampuan menggunakan layanan kami.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Perubahan Ketentuan</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Kami berhak untuk memperbarui atau mengubah ketentuan ini sewaktu‑waktu. Perubahan material akan diumumkan melalui
                  situs web kami atau melalui email kepada pengguna berlisensi. Penggunaan Texty yang berkelanjutan setelah 
                  perubahan tersebut berlaku merupakan tanda persetujuan Anda terhadap ketentuan yang baru.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Hukum yang Berlaku</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Ketentuan ini diatur oleh dan ditafsirkan sesuai dengan hukum yang berlaku di yurisdiksi operasional Texty, 
                  tanpa memperhatikan konflik aturan hukum.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Kontak Kami</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Jika Anda memiliki pertanyaan terkait ketentuan layanan ini, silakan hubungi kami di:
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
                  These Terms of Service govern your use of the Texty Chrome extension and our website
                  (textysnippets.vercel.app). By accessing or using Texty, you agree to these terms.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Definitions</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li><strong className="text-ink font-semibold">Texty</strong>: the Chrome extension and related services we provide.</li>
                  <li><strong className="text-ink font-semibold">User</strong>: an individual who installs or uses Texty.</li>
                  <li><strong className="text-ink font-semibold">License</strong>: the right to use Pro features under a purchased plan.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Account & License</h2>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>Licenses are per user and non‑transferable without written consent.</li>
                  <li>You are fully responsible for keeping your license key confidential.</li>
                  <li>One license may be used on a specific number of devices according to your purchased tier.</li>
                  <li>We reserve the right to suspend or revoke a license in cases of abuse, public sharing of the key, or violation of these terms.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Prohibited Use</h2>
                <p className="text-sm text-muted leading-relaxed">You agree not to:</p>
                <ul className="list-disc pl-5 space-y-3 text-sm text-muted">
                  <li>Use Texty for any illegal, fraudulent, or unauthorized purpose.</li>
                  <li>Attempt to reverse engineer, disassemble, modify, or extract Texty’s source code.</li>
                  <li>Share your license keys publicly or attempt to bypass the device limits.</li>
                  <li>Engage in any action that may damage, overburden, or impair Texty's servers and networks.</li>
                </ul>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Payments & Refunds</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Payments are securely processed by our third‑party provider (LemonSqueezy). Refund policies follow the
                  specific terms shown on the checkout page and the processor's policies. For payment inquiries, 
                  please contact us via our support email.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Service Availability</h2>
                <p className="text-sm text-muted leading-relaxed">
                  We strive to keep the service highly available and running smoothly. However, we do not guarantee 
                  uninterrupted, 100% error-free access at all times. Maintenance, updates, or infrastructure provider 
                  issues may result in temporary downtime.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Ownership & Intellectual Property</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Texty, including but not limited to its source code, design, text, graphics, and interfaces, 
                  is protected by copyright and other intellectual property laws. You are granted a limited license 
                  to use the application, but you do not acquire any ownership rights to the Texty software.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Limitation of Liability</h2>
                <p className="text-sm text-muted leading-relaxed">
                  Texty is provided on an “as is” and "as available" basis without warranties of any kind. 
                  We are not liable for any indirect damages, lost profits, data loss (including the loss of your locally stored snippets), 
                  or harm resulting from your use of or inability to use the service.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Changes to Terms</h2>
                <p className="text-sm text-muted leading-relaxed">
                  We may update or modify these terms from time to time. Material changes will be announced on the site
                  or via email to licensed users. Your continued use of Texty after the changes take effect constitutes 
                  your acceptance of the new terms.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Governing Law</h2>
                <p className="text-sm text-muted leading-relaxed">
                  These terms are governed by and construed in accordance with the laws applicable to Texty’s operating jurisdiction, 
                  without regard to conflict of law provisions.
                </p>
              </section>

              <section className="space-y-4">
                <h2 className="text-2xl font-display font-bold">Contact Us</h2>
                <p className="text-sm text-muted leading-relaxed">
                  If you have any questions regarding these terms of service, please contact us at:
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

