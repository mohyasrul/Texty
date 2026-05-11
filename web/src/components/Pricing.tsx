"use client"
import { useState } from 'react';
import { Check, Plus, Download, Shield } from 'lucide-react';

export default function Pricing({ dict, faqDict }: { dict: any, faqDict: any }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    if (openFaq === index) {
      setOpenFaq(null);
    } else {
      setOpenFaq(index);
    }
  }

  const handleFreeCTA = () => {
    const cwsUrl = process.env.NEXT_PUBLIC_CWS_URL || '#'
    window.location.href = cwsUrl
  }

  const handleLifetimeCTA = () => {
    const lsUrl = process.env.NEXT_PUBLIC_LS_LIFETIME_URL || '#'
    window.location.href = lsUrl
  }

  const handleSyncCTA = () => {
    // Pro Sync coming in Phase 5
    alert('☁️ Pro Sync will be available soon.')
  }

  return (
    <>
      {/* Pricing */}
      <section id="harga" className="py-24 lg:py-32">
          <div className="max-w-6xl mx-auto px-6">
              <div className="text-center max-w-xl mx-auto reveal">
                  <span className="font-mono text-xs text-accent tracking-wider">{dict.badge}</span>
                  <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05]">
                      {dict.title}
                  </h2>
              </div>
              <div className="mt-16 grid md:grid-cols-3 gap-5 max-w-4xl mx-auto">
                  <div className="reveal">
                      <div className="rounded-2xl p-7 border border-sand bg-white h-full flex flex-col hover:border-sand-dark transition-colors duration-300">
                          <div>
                              <span className="text-xs font-mono text-muted tracking-wider">{dict.freeTitle}</span>
                              <div className="mt-3 flex items-baseline gap-1">
                                  <span className="font-display text-4xl font-bold">{dict.freePrice}</span>
                                  <span className="text-sm text-muted">{dict.freePeriod}</span>
                              </div>
                          </div>
                          <div className="h-px bg-sand my-6"></div>
                          <ul className="space-y-3 flex-1 mb-8">
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" />10 {dict.featuresSnippet}</li>
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresLocal}</li>
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresHighlight}</li>
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresInline}</li>
                          </ul>
                          <p className="text-xs text-muted/60 mb-4">{dict.freeDesc}</p>
                          <button onClick={handleFreeCTA} className="w-full py-3 rounded-lg border border-sand text-ink font-medium hover:bg-cream transition-colors duration-200 text-sm">{dict.freeBtn}</button>
                      </div>
                  </div>
                  <div className="reveal" style={{ transitionDelay: '0.1s' }}>
                      <div className="rounded-2xl p-7 border-2 border-ink bg-ink text-cream h-full flex flex-col relative overflow-hidden">
                          <div className="absolute top-0 right-0 bg-accent text-white text-[10px] font-mono font-medium px-3 py-1 tracking-wider">{dict.popular}</div>
                          <div>
                              <span className="text-xs font-mono text-accent tracking-wider">{dict.proLifetimeTitle}</span>
                              <div className="mt-3 flex items-baseline gap-1">
                                  <span className="font-display text-4xl font-bold">{dict.proLifetimePrice}</span>
                                  <span className="text-sm text-stone-400">{dict.proLifetimePeriod}</span>
                              </div>
                          </div>
                          <div className="h-px bg-stone-700 my-6"></div>
                          <ul className="space-y-3 flex-1 mb-8">
                              <li className="flex items-center gap-2.5 text-sm text-stone-300"><Check className="w-4 h-4 text-accent shrink-0" /><strong className="text-cream">{dict.featuresUnlimited}</strong> {dict.featuresSnippet}</li>
                              <li className="flex items-center gap-2.5 text-sm text-stone-300"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresLocal}</li>
                              <li className="flex items-center gap-2.5 text-sm text-stone-300"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresExport}</li>
                              <li className="flex items-center gap-2.5 text-sm text-stone-300"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresHighlight}</li>
                              <li className="flex items-center gap-2.5 text-sm text-stone-300"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresInline}</li>
                          </ul>
                          <p className="text-xs text-stone-500 mb-4">{dict.proLifetimeDesc}</p>
                          <button onClick={handleLifetimeCTA} className="btn-primary w-full py-3 rounded-lg bg-accent text-white font-medium hover:bg-accent-dark transition-colors duration-200 text-sm">{dict.proLifetimeBtn}</button>
                      </div>
                  </div>
                  <div className="reveal" style={{ transitionDelay: '0.2s' }}>
                      <div className="rounded-2xl p-7 border border-sand bg-white h-full flex flex-col hover:border-sand-dark transition-colors duration-300">
                          <div>
                              <span className="text-xs font-mono text-muted tracking-wider">{dict.proSyncTitle}</span>
                              <div className="mt-3 flex items-baseline gap-1">
                                  <span className="font-display text-4xl font-bold">{dict.proSyncPrice}</span>
                                  <span className="text-sm text-muted">{dict.proSyncPeriod}</span>
                              </div>
                          </div>
                          <div className="h-px bg-sand my-6"></div>
                          <ul className="space-y-3 flex-1 mb-8">
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" /><strong className="text-ink">{dict.featuresUnlimited}</strong> {dict.featuresSnippet}</li>
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" /><strong className="text-ink">{dict.featuresSync}</strong></li>
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresExport}</li>
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresHighlight}</li>
                              <li className="flex items-center gap-2.5 text-sm text-muted"><Check className="w-4 h-4 text-accent shrink-0" />{dict.featuresInline}</li>
                          </ul>
                          <p className="text-xs text-muted/60 mb-4">{dict.proSyncDesc}</p>
                          <button onClick={handleSyncCTA} className="w-full py-3 rounded-lg border border-sand text-ink font-medium hover:bg-cream transition-colors duration-200 text-sm opacity-50 cursor-not-allowed" disabled>{dict.proSyncBtn}</button>
                      </div>
                  </div>
              </div>
              <div className="mt-10 text-center max-w-xl mx-auto reveal">
                  <p className="text-xs text-muted leading-relaxed">
                      <strong className="text-ink">{dict.noteTitle}</strong> {dict.noteDesc}
                  </p>
              </div>
          </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 lg:py-32 bg-white border-y border-sand">
          <div className="max-w-2xl mx-auto px-6">
              <div className="reveal">
                  <span className="font-mono text-xs text-accent tracking-wider">{faqDict.badge}</span>
                  <h2 className="mt-4 font-display text-3xl lg:text-4xl font-bold tracking-tight">{faqDict.title}</h2>
              </div>
              <div className="mt-12 space-y-0 divide-y divide-sand">
                  <div className="reveal faq-item">
                      <button aria-expanded={openFaq === 0} aria-label="Toggle FAQ" className="faq-toggle w-full py-6 flex items-start justify-between text-left group" onClick={() => toggleFaq(0)}>
                          <span className="font-display font-semibold text-ink pr-6 leading-snug" dangerouslySetInnerHTML={{ __html: faqDict.q1 }}></span>
                          <Plus className={`w-5 h-5 text-muted shrink-0 mt-0.5 faq-icon transition-transform duration-200 group-hover:text-accent ${openFaq === 0 ? 'rotate-45' : ''}`} />
                      </button>
                      <div className={`faq-content pb-6 ${openFaq === 0 ? 'block' : 'hidden'}`}>
                          <p className="text-muted leading-relaxed text-[15px]" dangerouslySetInnerHTML={{ __html: faqDict.a1 }}></p>
                      </div>
                  </div>
                  <div className="reveal faq-item" style={{ transitionDelay: '0.08s' }}>
                      <button aria-expanded={openFaq === 1} aria-label="Toggle FAQ" className="faq-toggle w-full py-6 flex items-start justify-between text-left group" onClick={() => toggleFaq(1)}>
                          <span className="font-display font-semibold text-ink pr-6 leading-snug">{faqDict.q2}</span>
                          <Plus className={`w-5 h-5 text-muted shrink-0 mt-0.5 faq-icon transition-transform duration-200 group-hover:text-accent ${openFaq === 1 ? 'rotate-45' : ''}`} />
                      </button>
                      <div className={`faq-content pb-6 ${openFaq === 1 ? 'block' : 'hidden'}`}>
                          <p className="text-muted leading-relaxed text-[15px]" dangerouslySetInnerHTML={{ __html: faqDict.a2 }}></p>
                      </div>
                  </div>
                  <div className="reveal faq-item" style={{ transitionDelay: '0.16s' }}>
                      <button aria-expanded={openFaq === 2} aria-label="Toggle FAQ" className="faq-toggle w-full py-6 flex items-start justify-between text-left group" onClick={() => toggleFaq(2)}>
                          <span className="font-display font-semibold text-ink pr-6 leading-snug">{faqDict.q3}</span>
                          <Plus className={`w-5 h-5 text-muted shrink-0 mt-0.5 faq-icon transition-transform duration-200 group-hover:text-accent ${openFaq === 2 ? 'rotate-45' : ''}`} />
                      </button>
                      <div className={`faq-content pb-6 ${openFaq === 2 ? 'block' : 'hidden'}`}>
                          <p className="text-muted leading-relaxed text-[15px]">{faqDict.a3}</p>
                      </div>
                  </div>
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
                      <h2 className="font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05]" dangerouslySetInnerHTML={{ __html: `${faqDict.ctaTitle1}<br/>${faqDict.ctaTitle2}` }}></h2>
                      <p className="mt-4 text-stone-400 text-lg max-w-md mx-auto">{faqDict.ctaDesc}</p>
                      <div className="mt-8">
                          <button onClick={handleFreeCTA} className="btn-primary px-8 py-4 bg-accent text-white font-display font-medium rounded-md hover:bg-accent-dark transition-colors duration-300 inline-flex items-center gap-2 text-lg">
                              <Download className="w-5 h-5" />
                              {faqDict.ctaBtn}
                          </button>
                      </div>
                      <p className="mt-4 text-xs text-stone-500 flex items-center justify-center gap-1.5">
                          <Shield className="w-3.5 h-3.5" />
                          {faqDict.ctaSecure}
                      </p>
                  </div>
              </div>
          </div>
      </section>
    </>
  );
}
