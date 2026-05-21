import { getServiceRoleClient } from '@/lib/supabase/server'

type Props = {
  params: Promise<{ lang: string }>
  searchParams: Promise<{ order_id?: string }>
}

export default async function SuccessPage({ params, searchParams }: Props) {
  const { lang } = await params
  const { order_id } = await searchParams

  const content = {
    en: {
      title: 'Payment successful',
      subtitle: "Your license key has been sent to your email. Check your inbox!",
      noKeyTitle: 'Payment received',
      noKeySubtitle: 'Your license key is on the way to your email. It may take 1-2 minutes.',
      processingTitle: 'Processing your payment...',
      processingSubtitle: "We're processing your payment. Your license key will arrive via email shortly.",
      checkSpam: 'Not in inbox? Check your spam/junk folder.',
      installExt: 'Install Texty Extension',
      howToActivate: 'How to activate your license:',
      steps: [
        'Open the Texty extension',
        'Click the Settings icon',
        'Paste your license key in the License section',
        'Click "Activate License"'
      ],
      refreshBtn: 'Refresh page',
      copyText: '📋 Copy key',
      copiedText: '✓ Copied!',
      keyLabel: 'Your License Key'
    },
    id: {
      title: 'Pembayaran berhasil',
      subtitle: 'Kunci lisensi Anda telah dikirim ke email. Cek inbox Anda!',
      noKeyTitle: 'Pembayaran diterima',
      noKeySubtitle: 'Kunci lisensi sedang dikirim ke email Anda. Tunggu 1-2 menit.',
      processingTitle: 'Memproses pembayaran...',
      processingSubtitle: 'Kami sedang memproses pembayaran Anda. Kunci lisensi akan tiba via email sebentar lagi.',
      checkSpam: 'Tidak ada di inbox? Cek folder spam/junk.',
      installExt: 'Pasang Ekstensi Texty',
      howToActivate: 'Cara aktivasi lisensi:',
      steps: [
        'Buka extension Texty',
        'Klik ikon Settings',
        'Tempel kunci lisensi Anda di bagian License',
        'Klik "Activate License"'
      ],
      refreshBtn: 'Refresh halaman',
      copyText: '📋 Salin kunci',
      copiedText: '✓ Tersalin!',
      keyLabel: 'Kunci Lisensi Anda'
    }
  }

  const t = content[lang as keyof typeof content] || content.en

  // If order_id is missing, LS checkout redirect didn't pass it — show "check email"
  if (!order_id) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E8DFD0] rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#22c55e] text-white flex items-center justify-center text-2xl mx-auto mb-4">✓</div>
          <h1 className="text-2xl font-bold text-[#1C1C1C] mb-2">{t.noKeyTitle}</h1>
          <p className="text-[#7A7268] text-sm mb-4">{t.noKeySubtitle}</p>
          <p className="text-[#7A7268] text-xs">{t.checkSpam}</p>
        </div>
      </div>
    )
  }

  const supabase = getServiceRoleClient()

  const { data: payment } = await supabase
    .from('payments')
    .select('*, licenses(*)')
    .eq('gateway_payment_id', order_id)
    .single()

  // Payment not found yet (webhook may still be processing)
  if (!payment || !payment.licenses) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E8DFD0] rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#FAF7F2] text-[#7A7268] flex items-center justify-center text-2xl mx-auto mb-4 animate-pulse">⏳</div>
          <h1 className="text-2xl font-bold text-[#1C1C1C] mb-2">{t.processingTitle}</h1>
          <p className="text-[#7A7268] text-sm mb-6">{t.processingSubtitle}</p>
          <button
            onClick={() => {}}
            className="px-6 py-2.5 bg-[#1C1C1C] text-white rounded-lg text-sm font-medium hover:bg-[#333] transition-colors"
          >
            <a href={`/${lang}/success?order_id=${order_id}`}>{t.refreshBtn}</a>
          </button>
        </div>
      </div>
    )
  }

  // License found — but key is NOT stored in DB (only key_hash).
  // Show success message directing user to email.
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white border border-[#E8DFD0] rounded-2xl p-10 text-center">
        <div className="w-14 h-14 rounded-full bg-[#22c55e] text-white flex items-center justify-center text-3xl mx-auto mb-4">✓</div>
        <h1 className="text-2xl font-bold text-[#1C1C1C] mb-2">{t.title}</h1>
        <p className="text-[#7A7268] text-sm mb-2">{t.subtitle}</p>
        <p className="text-[#7A7268] text-xs mb-6">{t.checkSpam}</p>

        <div className="text-left mb-8 bg-[#FAF7F2] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-[#1C1C1C] mb-3">{t.howToActivate}</h2>
          <ol className="text-xs text-[#7A7268] space-y-2 list-decimal list-inside">
            {t.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}