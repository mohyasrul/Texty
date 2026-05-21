"use client"
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Testimonials({ dict }: { dict: any }) {
  const testimonials = [
    { t: dict.t1, n: dict.n1, r: dict.r1 },
    { t: dict.t2, n: dict.n2, r: dict.r2 },
    { t: dict.t3, n: dict.n3, r: dict.r3 },
    { t: dict.t4, n: dict.n4, r: dict.r4 },
    { t: dict.t5, n: dict.n5, r: dict.r5 },
    { t: dict.t6, n: dict.n6, r: dict.r6 },
  ].filter(item => item.t && item.n && item.r);

  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 3;
  const totalPages = Math.ceil(testimonials.length / itemsPerPage);

  const visibleTestimonials = testimonials.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages - 1));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 0));

  return (
    <section className="py-24 lg:py-32 bg-ink/[0.02]">
        <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center reveal">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/30 border border-sand mb-6">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
                    <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">{dict.badge}</span>
                </div>
                <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight text-ink">{dict.title}</h2>
                <p className="mt-4 text-stone-500 text-lg">{dict.desc}</p>
            </div>
            
            <div className="mt-16 grid md:grid-cols-3 gap-6 relative">
                {visibleTestimonials.map((item, i) => (
                  <div key={i} className="reveal" style={{ transitionDelay: `${i * 0.1}s` }}>
                      <div className="bg-white rounded-2xl p-8 border border-sand h-full flex flex-col hover:border-accent/20 hover:shadow-sm transition-all duration-300">
                          <div className="flex gap-1 mb-6 text-accent">
                              {[...Array(5)].map((_, j) => (
                                  <svg key={j} className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                              ))}
                          </div>
                          <p className="text-muted leading-relaxed text-[15px] flex-1">&ldquo;{item.t}&rdquo;</p>
                          <div className="mt-8 pt-6 border-t border-sand flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center font-display font-bold text-stone-500 text-sm">
                                  {item.n.charAt(0)}
                              </div>
                              <div>
                                  <div className="font-display font-semibold text-sm text-ink">{item.n}</div>
                                  <div className="text-xs text-stone-500">{item.r}</div>
                              </div>
                          </div>
                      </div>
                  </div>
                ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-4 reveal">
                <button
                  onClick={prevPage}
                  disabled={currentPage === 0}
                  className="w-9 h-9 rounded-full border border-sand flex items-center justify-center text-muted hover:text-accent hover:border-accent/30 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Previous testimonials"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex gap-2">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i)}
                      className={`w-2 h-2 rounded-full transition-colors duration-300 ${i === currentPage ? 'bg-accent' : 'bg-sand-dark hover:bg-muted'}`}
                      aria-label={`Page ${i + 1} of testimonials`}
                    />
                  ))}
                </div>
                <button
                  onClick={nextPage}
                  disabled={currentPage === totalPages - 1}
                  className="w-9 h-9 rounded-full border border-sand flex items-center justify-center text-muted hover:text-accent hover:border-accent/30 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Next testimonials"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
        </div>
    </section>
  );
}