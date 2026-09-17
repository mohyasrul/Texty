import Link from 'next/link';
import { Check, X, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ScrollReveal from '@/components/ScrollReveal';
import ScrollProgress from '@/components/ScrollProgress';
import BackToTop from '@/components/BackToTop';
import CompareCTARow from '@/components/CompareCTARow';
import { CHROME_STORE_URL } from '@/lib/urls';
import { getDictionary } from '@/dictionaries/getDictionary';
import { Locale } from '@/i18n-config';

export default async function ComparePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);

  const rows = [
    {
      label: dict.compare.snippets,
      free: dict.compare.snippetsFree,
      monthly: dict.compare.snippetsUnlimited,
      lifetime: dict.compare.snippetsUnlimited,
      sync: dict.compare.snippetsUnlimited,
    },
    {
      label: dict.compare.storage,
      free: dict.compare.storageBrowser,
      monthly: dict.compare.storageBrowser,
      lifetime: dict.compare.storageBrowser,
      sync: dict.compare.storageCloud,
    },
    {
      label: dict.compare.export,
      free: false,
      monthly: true,
      lifetime: true,
      sync: true,
    },
    {
      label: dict.compare.highlight,
      free: true,
      monthly: true,
      lifetime: true,
      sync: true,
    },
    {
      label: dict.compare.inline,
      free: true,
      monthly: true,
      lifetime: true,
      sync: true,
    },
    {
      label: dict.compare.customPrefix,
      free: true,
      monthly: true,
      lifetime: true,
      sync: true,
    },
    {
      label: dict.compare.support,
      free: dict.compare.supportCommunity,
      monthly: dict.compare.supportEmail,
      lifetime: dict.compare.supportEmail,
      sync: dict.compare.supportPriority,
    },
    {
      label: dict.compare.update,
      free: true,
      monthly: true,
      lifetime: true,
      sync: true,
    },
  ];

  const columns = [
    { key: 'free', title: dict.compare.free, price: dict.pricing.freePrice, period: dict.pricing.freePeriod, cta: dict.compare.ctaFree, ctaLink: process.env.NEXT_PUBLIC_CWS_URL || CHROME_STORE_URL, highlight: false },
    { key: 'monthly', title: dict.compare.monthly, price: dict.pricing.monthlyPrice, period: dict.pricing.monthlyPeriod, cta: dict.compare.ctaMonthly, ctaLink: process.env.NEXT_PUBLIC_LS_MONTHLY_URL || '#', highlight: false },
    { key: 'lifetime', title: dict.compare.lifetime, price: dict.pricing.proLifetimePrice, period: dict.pricing.proLifetimePeriod, cta: dict.compare.ctaLifetime, ctaLink: process.env.NEXT_PUBLIC_LS_LIFETIME_URL || '#', highlight: true },
    { key: 'sync', title: dict.compare.sync, price: dict.pricing.proSyncPrice, period: dict.pricing.proSyncPeriod, cta: dict.compare.ctaSync, ctaLink: '#', highlight: false, disabled: true },
  ];

  const renderCell = (value: boolean | string) => {
    if (value === true) return <Check className="w-5 h-5 text-green-500 mx-auto" />;
    if (value === false) return <X className="w-4 h-4 text-stone-300 mx-auto" />;
    return <span className="text-sm text-muted">{value}</span>;
  };

  return (
    <>
      <ScrollProgress />
      <ScrollReveal />
      <Navbar dict={dict.navbar} lang={lang} />

      <main className="pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="max-w-6xl mx-auto px-6">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto reveal mb-16">
            <Link href={`/${lang}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/30 border border-sand mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
              <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">{dict.compare.badge}</span>
            </div>
            <h1 className="font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05] text-ink">
              {dict.compare.title}
            </h1>
            <p className="mt-4 text-lg text-muted">{dict.compare.desc}</p>
          </div>

          {/* Comparison Table */}
          <div className="reveal overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse">
              <thead>
                <tr className="border-b border-sand">
                  <th className="text-left py-4 px-4 font-display text-sm font-semibold text-ink">{dict.compare.feature}</th>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={`text-center py-4 px-4 ${col.highlight ? 'bg-accent/5' : ''}`}
                    >
                      <div className={`font-display text-sm font-bold ${col.highlight ? 'text-accent' : 'text-ink'}`}>
                        {col.title}
                      </div>
                      <div className="mt-1 font-display text-lg font-bold text-ink">{col.price}</div>
                      <div className="text-[11px] text-muted">{col.period}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className={`border-b border-sand ${i % 2 === 0 ? 'bg-white' : 'bg-cream/50'}`}>
                    <td className="py-4 px-4 text-sm font-medium text-ink">{row.label}</td>
                    {columns.map((col) => (
                      <td key={col.key} className={`text-center py-4 px-4 ${col.highlight ? 'bg-accent/5' : ''}`}>
                        {renderCell((row as any)[col.key])}
                      </td>
                    ))}
                  </tr>
                ))}
                {/* CTA Row */}
                <CompareCTARow
                  columns={columns}
                  installReviewMsg={dict.compare.installReviewMsg}
                  purchaseReviewMsg={dict.compare.purchaseReviewMsg}
                />
              </tbody>
            </table>
          </div>

          {/* Note */}
          <div className="mt-12 text-center max-w-xl mx-auto reveal">
            <p className="text-xs text-muted leading-relaxed">{dict.compare.noteText}</p>
            <Link href={`/${lang}`} className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent font-medium hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
          </div>
        </div>
      </main>

      <Footer dict={dict.footer} lang={lang} />
      <BackToTop />
    </>
  );
}