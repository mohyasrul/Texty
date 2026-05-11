export default function PainPoints({ dict }: { dict: any }) {
  return (
    <section className="py-24 lg:py-32">
        <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-xl reveal">
                <span className="font-mono text-xs text-accent tracking-wider">{dict.badge}</span>
                <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05]">
                    {dict.title}
                </h2>
            </div>
            <div className="mt-16 grid md:grid-cols-3 gap-6">
                <div className="reveal group">
                    <div className="bg-white rounded-2xl p-8 border border-sand hover:border-accent/30 transition-all duration-500 h-full">
                        <div className="text-3xl mb-5">💸</div>
                        <h3 className="font-display text-xl font-semibold tracking-tight">{dict.card1Title}</h3>
                        <p className="mt-3 text-muted leading-relaxed text-[15px]">{dict.card1Desc}</p>
                    </div>
                </div>
                <div className="reveal group" style={{ transitionDelay: '0.1s' }}>
                    <div className="bg-white rounded-2xl p-8 border border-sand hover:border-accent/30 transition-all duration-500 h-full">
                        <div className="text-3xl mb-5">🤯</div>
                        <h3 className="font-display text-xl font-semibold tracking-tight">{dict.card2Title}</h3>
                        <p className="mt-3 text-muted leading-relaxed text-[15px]">{dict.card2Desc}</p>
                    </div>
                </div>
                <div className="reveal group" style={{ transitionDelay: '0.2s' }}>
                    <div className="bg-white rounded-2xl p-8 border border-sand hover:border-accent/30 transition-all duration-500 h-full">
                        <div className="text-3xl mb-5">📱</div>
                        <h3 className="font-display text-xl font-semibold tracking-tight">{dict.card3Title}</h3>
                        <p className="mt-3 text-muted leading-relaxed text-[15px]">{dict.card3Desc}</p>
                    </div>
                </div>
            </div>
            <div className="mt-12 reveal">
                <p className="font-display text-xl lg:text-2xl font-semibold tracking-tight text-ink">
                    {dict.summaryPrefix} <span className="text-accent">{dict.summaryHighlight}</span> {dict.summarySuffix}
                </p>
            </div>
        </div>
    </section>
  );
}
