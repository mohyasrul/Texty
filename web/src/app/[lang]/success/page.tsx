import { getServiceRoleClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ lang: string }>
  searchParams: Promise<{ order_id?: string }>
}

export default async function SuccessPage({ params, searchParams }: Props) {
  const { lang } = await params
  const { order_id } = await searchParams

  if (!order_id) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E8DFD0] rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#E8DFD0] text-[#7A7268] flex items-center justify-center text-2xl mx-auto mb-4">
            ?
          </div>
          <h1 className="text-2xl font-bold text-[#1C1C1C] mb-2">
            {lang === 'id' ? 'Order ID tidak ditemukan' : 'Order ID not found'}
          </h1>
          <p className="text-[#7A7268] text-sm">
            {lang === 'id'
              ? 'Silakan periksa email Anda untuk kunci lisensi.'
              : 'Please check your email for your license key.'}
          </p>
        </div>
      </div>
    )
  }

  const supabase = getServiceRoleClient()

  // Query payment and license
  const { data: payment, error } = await supabase
    .from('payments')
    .select('*, licenses(*)')
    .eq('gateway_payment_id', order_id)
    .single()

  if (error || !payment || !payment.licenses) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E8DFD0] rounded-2xl p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#FAF7F2] text-[#7A7268] flex items-center justify-center text-2xl mx-auto mb-4 animate-pulse">
            ⏳
          </div>
          <h1 className="text-2xl font-bold text-[#1C1C1C] mb-2">
            {lang === 'id' ? 'Memproses pembayaran...' : 'Processing your payment...'}
          </h1>
          <p className="text-[#7A7268] text-sm mb-4">
            {lang === 'id'
              ? 'Kami sedang memproses pembayaran Anda. Refresh halaman ini dalam beberapa detik.'
              : "We're processing your payment. Refresh this page in a few seconds."}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-[#1C1C1C] text-white rounded-xl hover:bg-[#1C1C1C]/90 transition-colors"
          >
            {lang === 'id' ? 'Refresh' : 'Refresh'}
          </button>
        </div>
      </div>
    )
  }

  const license = payment.licenses as any
  const licenseKey = license.key

  const content = {
    en: {
      title: 'Payment successful',
      subtitle: "Your Pro Lifetime license is ready. We've also emailed it to you.",
      keyLabel: 'Your License Key',
      copyBtn: '📋 Copy key',
      copied: '✓ Copied!',
      openExt: 'Open Texty Extension',
      installExt: 'Install from Chrome Web Store',
      howToActivate: 'How to activate:',
      steps: [
        'Open the Texty extension',
        'Click the Settings icon',
        'Paste your license key in the License section',
        'Click "Activate License"'
      ],
      upsell: '💡 Add 1 year of Pro Sync for just $10 more',
      upsellBtn: 'Add now'
    },
    id: {
      title: 'Pembayaran berhasil',
      subtitle: 'Lisensi Pro Lifetime Anda siap. Kami juga telah mengirimkannya ke email Anda.',
      keyLabel: 'Kunci Lisensi Anda',
      copyBtn: '📋 Salin kunci',
      copied: '✓ Tersalin!',
      openExt: 'Buka Extension Texty',
      installExt: 'Install dari Chrome Web Store',
      howToActivate: 'Cara aktivasi:',
      steps: [
        'Buka extension Texty',
        'Klik ikon Settings',
        'Tempel kunci lisensi Anda di bagian License',
        'Klik "Activate License"'
      ],
      upsell: '💡 Tambahkan 1 tahun Pro Sync hanya $10 lagi',
      upsellBtn: 'Tambah sekarang'
    }
  }

  const t = content[lang as keyof typeof content] || content.en
  const cwsUrl = process.env.NEXT_PUBLIC_CWS_URL || '#'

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
            id="license-key"
          >
            {licenseKey}
          </div>
        </div>

        {/* Copy button */}
        <button
          onClick={() => {
            navigator.clipboard.writeText(licenseKey)
            const btn = document.getElementById('copy-btn')
            if (btn) {
              btn.textContent = t.copied
              setTimeout(() => {
                btn.textContent = t.copyBtn
              }, 2000)
            }
          }}
          id="copy-btn"
          className="text-xs text-[#7A7268] hover:text-[#1C1C1C] cursor-pointer mb-6 transition-colors"
        >
          {t.copyBtn}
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
        <a
          href={cwsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-3 bg-[#1C1C1C] text-white rounded-xl font-medium hover:bg-[#1C1C1C]/90 transition-colors mb-2"
        >
          {t.installExt}
        </a>

        {/* Upsell */}
        <div className="mt-6 p-4 bg-[#FAF7F2] rounded-xl text-xs text-[#7A7268]">
          {t.upsell} ·{' '}
          <a href="#" className="text-[#C04A3A] hover:underline font-medium">
            {t.upsellBtn}
          </a>
        </div>
      </div>
    </div>
  )
}
