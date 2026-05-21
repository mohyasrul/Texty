"use client"
import { useState } from 'react';
import { Plus, Clock, Shield } from 'lucide-react';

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
    const cwsUrl = process.env.NEXT_PUBLIC_CWS_URL
    if (cwsUrl) {
      window.open(cwsUrl, '_blank')
    } else {
      alert(dict.installReviewMsg)
    }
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
            <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight">{dict.title}</h2>
          </div>
          <div className="mt-12 space-y-0 divide-y divide-sand">
            {faqItems.map((item, i) => (
              <div key={i} className="reveal faq-item" style={i > 0 ? { transitionDelay: `${i * 0.08}s` } : undefined}>
                <button
                  aria-expanded={openFaq === i}
                  aria-label={`Toggle FAQ ${i + 1}`}
                  className="faq-toggle w-full py-6 flex items-start justify-between text-left group"
                  onClick={() => toggleFaq(i)}
                >
                  <span className="font-display font-semibold text-ink pr-6 leading-snug" dangerouslySetInnerHTML={{ __html: item.q }}></span>
                  <Plus className={`w-5 h-5 text-muted shrink-0 mt-0.5 faq-icon transition-transform duration-200 group-hover:text-accent ${openFaq === i ? 'rotate-45' : ''}`} />
                </button>
                <div className={`faq-content pb-6 ${openFaq === i ? 'block' : 'hidden'}`}>
                  <p className="text-muted leading-relaxed text-[15px]" dangerouslySetInnerHTML={{ __html: item.a }}></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 lg:py-32">
        <div className="max-w-3xl mx-auto px-6 text-center reveal">
          <div className="bg-ink rounded-3xl p-12 lg:p-16 text-cream relative overflow-hidden">
            <div className="absolute top-0 left-0 w-64 h-64 bg-accent/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-accent/5 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl"></div>
            <div className="relative">
              <h2 className="font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05]" dangerouslySetInnerHTML={{ __html: `${dict.ctaTitle1}<br/>${dict.ctaTitle2}` }}></h2>
              <p className="mt-4 text-stone-400 text-lg max-w-md mx-auto">{dict.ctaDesc}</p>
              <div className="mt-8">
                <button onClick={handleFreeCTA} title={dict.installReviewMsg} className="btn-primary px-8 py-4 bg-accent/80 text-white font-display font-medium rounded-md hover:bg-accent transition-colors duration-300 inline-flex items-center gap-2 text-lg cursor-pointer">
                  <Clock className="w-5 h-5" />
                  {dict.ctaBtn}
                </button>
              </div>
              <p className="mt-4 text-xs text-stone-500 flex items-center justify-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                {dict.ctaSecure}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}