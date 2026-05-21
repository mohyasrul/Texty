import { Banknote, Blocks, LaptopMinimal } from "lucide-react";

export default function PainPoints({ dict }: { dict: any }) {
  return (
    <section className="py-24 lg:py-32 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="max-w-6xl mx-auto px-6 relative z-10">
            <div className="max-w-xl reveal">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/30 border border-sand mb-6">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
                    <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">{dict.badge}</span>
                </div>
                <h2 className="font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05] text-ink">
                    {dict.title}
                </h2>
            </div>
            
            <div className="mt-16 grid md:grid-cols-3 gap-6 lg:gap-8">
                {/* Card 1 */}
                <div className="reveal group">
                    <div className="relative bg-white rounded-2xl p-8 border border-sand hover:border-accent/40 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-500 h-full overflow-hidden flex flex-col">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent/0 via-accent/0 to-accent/0 group-hover:from-accent/20 group-hover:via-accent/40 group-hover:to-accent/20 transition-all duration-500"></div>
                        
                        <div className="w-12 h-12 rounded-xl bg-sand/40 flex items-center justify-center mb-6 group-hover:bg-accent/10 group-hover:scale-110 transition-all duration-500">
                            <Banknote className="w-6 h-6 text-muted group-hover:text-accent transition-colors duration-500" strokeWidth={1.5} />
                        </div>
                        
                        <h3 className="font-display text-xl font-bold tracking-tight text-ink mb-3">{dict.card1Title}</h3>
                        <p className="text-muted leading-relaxed text-[15px] flex-grow">{dict.card1Desc}</p>
                    </div>
                </div>
                
                {/* Card 2 */}
                <div className="reveal group" style={{ transitionDelay: '0.1s' }}>
                    <div className="relative bg-white rounded-2xl p-8 border border-sand hover:border-accent/40 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-500 h-full overflow-hidden flex flex-col">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent/0 via-accent/0 to-accent/0 group-hover:from-accent/20 group-hover:via-accent/40 group-hover:to-accent/20 transition-all duration-500"></div>
                        
                        <div className="w-12 h-12 rounded-xl bg-sand/40 flex items-center justify-center mb-6 group-hover:bg-accent/10 group-hover:scale-110 transition-all duration-500">
                            <Blocks className="w-6 h-6 text-muted group-hover:text-accent transition-colors duration-500" strokeWidth={1.5} />
                        </div>
                        
                        <h3 className="font-display text-xl font-bold tracking-tight text-ink mb-3">{dict.card2Title}</h3>
                        <p className="text-muted leading-relaxed text-[15px] flex-grow">{dict.card2Desc}</p>
                    </div>
                </div>
                
                {/* Card 3 */}
                <div className="reveal group" style={{ transitionDelay: '0.2s' }}>
                    <div className="relative bg-white rounded-2xl p-8 border border-sand hover:border-accent/40 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-500 h-full overflow-hidden flex flex-col">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent/0 via-accent/0 to-accent/0 group-hover:from-accent/20 group-hover:via-accent/40 group-hover:to-accent/20 transition-all duration-500"></div>
                        
                        <div className="w-12 h-12 rounded-xl bg-sand/40 flex items-center justify-center mb-6 group-hover:bg-accent/10 group-hover:scale-110 transition-all duration-500">
                            <LaptopMinimal className="w-6 h-6 text-muted group-hover:text-accent transition-colors duration-500" strokeWidth={1.5} />
                        </div>
                        
                        <h3 className="font-display text-xl font-bold tracking-tight text-ink mb-3">{dict.card3Title}</h3>
                        <p className="text-muted leading-relaxed text-[15px] flex-grow">{dict.card3Desc}</p>
                    </div>
                </div>
            </div>
            
            <div className="mt-16 reveal relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 md:w-8 h-[1px] bg-sand"></div>
                <p className="pl-8 md:pl-14 font-display text-xl lg:text-2xl font-medium tracking-tight text-ink max-w-3xl leading-relaxed">
                    {dict.summaryPrefix} <span className="text-accent font-semibold relative inline-block">
                        {dict.summaryHighlight}
                        <span className="absolute bottom-0 left-0 w-full h-1 bg-accent/20 -z-10 transform -rotate-1"></span>
                    </span> {dict.summarySuffix}
                </p>
            </div>
        </div>
    </section>
  );
}
