"use client"
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, Clock } from 'lucide-react';
import { CHROME_STORE_URL } from '@/lib/urls';

export default function Pricing({ dict }: { dict: any }) {
  const pathname = usePathname();
  const lang = pathname?.split('/')[1] || 'id';

  const handleFreeCTA = () => {
    const cwsUrl = process.env.NEXT_PUBLIC_CWS_URL || CHROME_STORE_URL;
    window.open(cwsUrl, '_blank', 'noopener,noreferrer');
  };

  const handleLifetimeCTA = () => {
    const url = process.env.NEXT_PUBLIC_LS_LIFETIME_URL;
    if (url) window.open(url, '_blank');
  };

  const handleMonthlyCTA = () => {
    const url = process.env.NEXT_PUBLIC_LS_MONTHLY_URL;
    if (url) window.open(url, '_blank');
  };

  const handleSyncCTA = () => {
    // Pro Sync is planned for upcoming release
  };

  type FeatureItem = {
    label: string
    prefix?: string
    emphasized?: boolean
  }

  const cards = [
    {
      title: dict.freeTitle,
      price: dict.freePrice,
      period: dict.freePeriod,
      desc: dict.freeDesc,
      btn: dict.freeBtn,
      onClick: handleFreeCTA,
      features: [
        { label: dict.featuresSnippet, prefix: '10 ' },
        { label: dict.featuresLocal },
        { label: dict.featuresHighlight },
        { label: dict.featuresInline },
      ] as FeatureItem[],
      highlight: false,
      popular: false,
      delay: '0s',
    },
    {
      title: dict.monthlyTitle,
      price: dict.monthlyPrice,
      period: dict.monthlyPeriod,
      desc: dict.monthlyDesc,
      btn: dict.monthlyBtn,
      onClick: handleMonthlyCTA,
      features: [
        { label: dict.featuresSnippet, prefix: dict.featuresUnlimited, emphasized: true },
        { label: dict.featuresLocal },
        { label: dict.featuresExport },
        { label: dict.featuresHighlight },
        { label: dict.featuresInline },
      ] as FeatureItem[],
      highlight: false,
      popular: false,
      delay: '0.08s',
    },
    {
      title: dict.proLifetimeTitle,
      price: dict.proLifetimePrice,
      period: dict.proLifetimePeriod,
      desc: dict.proLifetimeDesc,
      btn: dict.proLifetimeBtn,
      onClick: handleLifetimeCTA,
      features: [
        { label: dict.featuresSnippet, prefix: dict.featuresUnlimited, emphasized: true },
        { label: dict.featuresLocal },
        { label: dict.featuresExport },
        { label: dict.featuresHighlight },
        { label: dict.featuresInline },
      ] as FeatureItem[],
      highlight: true,
      popular: true,
      delay: '0.16s',
    },
    {
      title: dict.proSyncTitle,
      price: dict.proSyncPrice,
      period: dict.proSyncPeriod,
      desc: dict.proSyncDesc,
      btn: dict.proSyncBtn,
      onClick: handleSyncCTA,
      features: [
        { label: dict.featuresSnippet, prefix: dict.featuresUnlimited, emphasized: true },
        { label: dict.featuresSync, prefix: '', emphasized: true },
        { label: dict.featuresExport },
        { label: dict.featuresHighlight },
        { label: dict.featuresInline },
      ] as FeatureItem[],
      highlight: false,
      popular: false,
      disabled: true,
      delay: '0.24s',
    },
  ];

  return (
    <>
      {/* Pricing */}
      <section id="harga" className="py-24 lg:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto reveal">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/30 border border-sand mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
              <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">{dict.badge}</span>
            </div>
            <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05]">
              {dict.title}
            </h2>
          </div>

          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {cards.map((card, i) => (
              <div key={i} className="reveal" style={{ transitionDelay: card.delay }}>
                <div
                  className={`rounded-2xl p-7 h-full flex flex-col transition-all duration-300 ${
                    card.highlight
                      ? 'border-2 border-accent bg-white text-ink relative overflow-hidden shadow-lg shadow-accent/5 lg:-translate-y-1'
                      : 'border border-sand bg-white text-ink hover:border-sand-dark hover:shadow-sm'
                  } ${card.disabled ? 'opacity-60' : ''}`}
                >
                  {card.popular && (
                    <div className="absolute top-0 right-0 bg-accent text-white text-[10px] font-mono font-semibold px-3 py-1 tracking-wider uppercase rounded-bl-lg">
                      {dict.popular}
                    </div>
                  )}
                  <div>
                    <span className={`text-xs font-mono tracking-wider ${card.highlight ? 'text-accent font-semibold' : 'text-muted'}`}>
                      {card.title}
                    </span>
                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="font-display text-4xl font-bold text-ink">{card.price}</span>
                      <span className="text-sm text-muted">
                        {card.period}
                      </span>
                    </div>
                  </div>
                  <div className={`h-px my-6 ${card.highlight ? 'bg-accent/20' : 'bg-sand'}`}></div>
                  <ul className="space-y-3 flex-1 mb-8">
                    {card.features.map((f, j) => (
                      <li
                        key={j}
                        className={`flex items-center gap-2.5 text-sm ${card.highlight ? 'text-ink/90' : 'text-muted'}`}
                      >
                        <Check className={`w-4 h-4 shrink-0 ${card.highlight ? 'text-accent' : 'text-muted'}`} />
                        <span>
                          {f.emphasized && f.prefix !== undefined ? (
                            <strong className="text-ink font-semibold">{f.prefix} </strong>
                          ) : f.prefix ? (
                            <>{f.prefix} </>
                          ) : null}
                          {f.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs mb-4 text-muted/70">
                    {card.desc}
                  </p>
                  <button
                    onClick={card.onClick}
                    disabled={card.disabled}
                    className={`w-full py-3 rounded-lg font-medium transition-all duration-200 text-sm inline-flex items-center justify-center gap-1.5 ${
                      card.highlight
                        ? 'bg-accent text-white hover:bg-accent/90 shadow-sm cursor-pointer'
                        : card.disabled
                          ? 'border border-sand text-ink opacity-50 cursor-not-allowed'
                          : 'border border-sand text-ink/80 hover:bg-cream hover:text-ink cursor-pointer'
                    }`}
                  >
                    {card.disabled && <Clock className="w-3.5 h-3.5" />}
                    {card.btn}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center max-w-2xl mx-auto space-y-5 reveal">
            <p className="text-xs text-muted leading-relaxed">
              <strong className="text-ink">{dict.noteTitle}</strong> {dict.noteDesc}
            </p>
            <Link
              href={`/${lang}/compare`}
              className="inline-flex items-center gap-1.5 text-sm text-accent font-medium hover:underline"
            >
              {dict.compareLink}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}