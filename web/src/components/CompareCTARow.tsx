"use client"
import { CHROME_STORE_URL } from '@/lib/urls'

type Column = {
  key: string
  title: string
  price: string
  period: string
  cta: string
  ctaLink: string
  highlight: boolean
  disabled?: boolean
}

export default function CompareCTARow({
  columns,
  installReviewMsg,
  purchaseReviewMsg,
}: {
  columns: Column[]
  installReviewMsg: string
  purchaseReviewMsg: string
}) {
  const handleCTA = (col: Column) => {
    if (col.disabled) return
    // Free plan links to CWS; paid plans → LemonSqueezy checkout
    if (col.key === 'free') {
      const url = (col.ctaLink && col.ctaLink !== '#') ? col.ctaLink : CHROME_STORE_URL
      window.open(url, '_blank', 'noopener,noreferrer')
      return
    }
    // Monthly & Lifetime → direct to LemonSqueezy
    if (col.ctaLink && col.ctaLink !== '#') {
      window.open(col.ctaLink, '_blank', 'noopener,noreferrer')
      return
    }
    if (col.key !== 'sync') {
      alert(purchaseReviewMsg)
    }
  }

  return (
    <tr>
      <td className="py-6 px-4"></td>
      {columns.map((col) => (
        <td
          key={col.key}
          className={`text-center py-6 px-4 ${col.highlight ? 'bg-accent/5' : ''}`}
        >
          <button
            onClick={() => handleCTA(col)}
            disabled={col.disabled}
            title={col.disabled ? '' : col.key === 'free' ? installReviewMsg : purchaseReviewMsg}
            className={`inline-flex items-center justify-center gap-1.5 w-full max-w-[160px] py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
              col.disabled
                ? 'border border-sand text-muted/50 cursor-not-allowed opacity-50'
                : col.highlight
                  ? 'bg-accent/80 text-white hover:bg-accent cursor-pointer'
                  : 'border border-sand text-ink/80 hover:bg-cream cursor-pointer'
            }`}
          >
            {col.cta}
          </button>
        </td>
      ))}
    </tr>
  )
}