export default function Testimonials({ dict }: { dict: any }) {
  return (
    <section className="py-24 lg:py-32 bg-ink/[0.02]">
        <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center reveal">
                <span className="font-mono text-xs text-accent tracking-wider">{dict.badge}</span>
                <h2 className="mt-4 font-display text-3xl lg:text-4xl font-bold tracking-tight text-ink">{dict.title}</h2>
                <p className="mt-4 text-stone-500 text-lg">{dict.desc}</p>
            </div>
            
            <div className="mt-16 grid md:grid-cols-3 gap-6">
                {[
                  { t: dict.t1, n: dict.n1, r: dict.r1, delay: '0s' },
                  { t: dict.t2, n: dict.n2, r: dict.r2, delay: '0.1s' },
                  { t: dict.t3, n: dict.n3, r: dict.r3, delay: '0.2s' },
                ].map((item, i) => (
                  <div key={i} className="reveal" style={{ transitionDelay: item.delay }}>
                      <div className="bg-white rounded-2xl p-8 border border-sand h-full flex flex-col hover:border-accent/20 hover:shadow-sm transition-all duration-300">
                          <div className="flex gap-1 mb-6 text-accent">
                              {[...Array(5)].map((_, j) => (
                                  <svg key={j} className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                              ))}
                          </div>
                          <p className="text-muted leading-relaxed text-[15px] flex-1">"{item.t}"</p>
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
        </div>
    </section>
  );
}
