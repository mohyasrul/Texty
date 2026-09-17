"use client"
import { useState } from 'react';
import { Plus, Shield } from 'lucide-react';
import { CHROME_STORE_URL } from '@/lib/urls';

export default function Faq({ dict }: { dict: any }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqItems = [
    { q: dict.q1, a: dict.a1 },
    { q: dict.q2, a: dict.a2 },
    { q: dict.q3, a: dict.a3 },
    { q: dict.q4, a: dict.a4 },
    { q: dict.q5, a: dict.a5 },
    { q: dict.q6, a: dict.a6 },
    { q: dict.q7, a: dict.a7 },
  ];

  const handleFreeCTA = () => {
    const cwsUrl = process.env.NEXT_PUBLIC_CWS_URL || CHROME_STORE_URL;
    window.open(cwsUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {/* FAQ */}
      <section id="faq" className="py-24 lg:py-32 bg-white border-y border-sand">
        <div className="max-w-2xl mx-auto px-6">
          <div className="reveal">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/30 border border-sand mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
              <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">{dict.badge}</span>
            </div>
            <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight text-ink">{dict.title}</h2>
          </div>
          <div className="mt-12 space-y-0 divide-y divide-sand">
            {faqItems.map((item, i) => (
              <div key={i} className="reveal faq-item" style={i > 0 ? { transitionDelay: `${i * 0.08}s` } : undefined}>
                <button
                  aria-expanded={openFaq === i}
                  aria-label={`Toggle FAQ ${i + 1}`}
                  className="faq-toggle w-full py-6 flex items-start justify-between text-left group cursor-pointer"
                  onClick={() => toggleFaq(i)}
                >
                  <span className="font-display font-semibold text-ink pr-6 leading-snug group-hover:text-accent transition-colors" dangerouslySetInnerHTML={{ __html: item.q }}></span>
                  <Plus className={`w-5 h-5 text-muted shrink-0 mt-0.5 faq-icon transition-transform duration-300 group-hover:text-accent ${openFaq === i ? 'rotate-45 text-accent' : ''}`} />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                    openFaq === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-muted leading-relaxed text-[15px] pb-6" dangerouslySetInnerHTML={{ __html: item.a }}></p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-24 lg:py-32">
        <div className="max-w-4xl mx-auto px-6 text-center reveal">
          <div className="bg-white border border-sand rounded-3xl p-10 sm:p-14 lg:p-16 text-ink relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full translate-x-1/3 -translate-y-1/3 blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-sand/30 rounded-full -translate-x-1/3 translate-y-1/3 blur-3xl pointer-events-none"></div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/30 border border-sand mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
                <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">Chrome Extension</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] text-ink max-w-2xl mx-auto">
                {dict.ctaTitle1} <span className="text-accent">{dict.ctaTitle2}</span>
              </h2>
              <p className="mt-4 text-muted text-base sm:text-lg max-w-lg mx-auto leading-relaxed">{dict.ctaDesc}</p>
              
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={handleFreeCTA}
                  className="w-full sm:w-auto px-8 py-4 bg-accent text-white font-display font-medium rounded-xl hover:bg-accent/90 transition-all duration-200 inline-flex items-center justify-center gap-2.5 text-base shadow-sm hover:shadow-md cursor-pointer group"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 0C8.21 0 4.831 1.757 2.632 4.501l3.953 6.848A5.454 5.454 0 0 1 12 6.545h10.691A12 12 0 0 0 12 0zM1.931 5.47A11.943 11.943 0 0 0 0 12c0 6.012 4.42 10.991 10.189 11.864l3.953-6.847a5.45 5.45 0 0 1-6.842-2.439L1.93 5.47zm12.928 2.016a5.456 5.456 0 0 1 2.596 6.304l-5.344 9.255c-.037.001-.073.001-.111.001 6.627 0 12-5.373 12-12 0-1.258-.194-2.47-.552-3.608l-9.135.048zM12 8.727a3.273 3.273 0 1 0 0 6.546 3.273 3.273 0 0 0 0-6.546z"/>
                  </svg>
                  <span>{dict.ctaBtn}</span>
                </button>
              </div>

              <p className="mt-4 text-xs text-muted flex items-center justify-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-accent" />
                {dict.ctaSecure}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}