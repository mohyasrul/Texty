import { Search, SlidersHorizontal, Zap, Highlighter, Copy, Scissors, Clipboard, PlusCircle, FileText } from 'lucide-react';

export default function Features({ dict }: { dict: any }) {
  return (
    <section id="fitur" className="py-20 lg:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-xl reveal">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/40 border border-sand text-ink/80 font-mono text-xs font-medium tracking-wide mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
            {dict.badge}
          </div>
          <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-ink" dangerouslySetInnerHTML={{ __html: dict.title }}>
          </h2>
        </div>

        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Card 1: Inline Search */}
          <div className="reveal md:col-span-2 lg:col-span-2">
            <div className="bg-white rounded-2xl p-7 sm:p-9 h-full border border-sand shadow-sm">
              <div className="flex items-center gap-2.5 mb-2.5">
                <Search className="w-5 h-5 text-accent" strokeWidth={2} />
                <h3 className="font-display text-xl font-bold tracking-tight text-ink">{dict.card1Title}</h3>
              </div>
              <p className="text-muted leading-relaxed text-[15px] mb-6 max-w-lg">{dict.card1Desc}</p>
              
              <div className="bg-stone-50 rounded-xl p-4 sm:p-5 border border-sand max-w-md">
                <div className="text-xs text-muted font-mono mb-2">{dict.writeMessage || 'Tulis pesan...'}</div>
                <div className="text-sm text-ink/80 mb-1.5">Halo, berikut info yang diminta</div>
                <div className="font-mono text-sm mb-3"><span className="text-accent font-semibold">;;h</span><span className="cursor-blink text-accent font-light">|</span></div>
                
                <div className="bg-white rounded-lg border border-sand shadow-sm overflow-hidden">
                  <div className="px-3 py-1.5 border-b border-sand/70 bg-stone-50/70 flex items-center gap-2">
                    <Search className="w-3 h-3 text-accent" />
                    <span className="text-[11px] text-accent font-mono font-medium">2 {dict.snippetFound || 'pintasan ditemukan'}</span>
                  </div>
                  <div className="px-3 py-2 flex items-center gap-2.5 bg-accent/10 border-b border-sand/40">
                    <FileText className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span className="font-mono text-xs text-accent font-semibold">;;harga</span>
                    <span className="text-[11px] text-muted ml-1 truncate">Daftar Harga Paket</span>
                    <span className="ml-auto text-[10px] text-stone-400 font-mono">↵</span>
                  </div>
                  <div className="px-3 py-2 flex items-center gap-2.5">
                    <FileText className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <span className="font-mono text-xs text-ink/70">;;hubungi</span>
                    <span className="text-[11px] text-muted ml-1 truncate">Template Hubungi CS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Custom Prefix */}
          <div className="reveal" style={{ transitionDelay: '0.1s' }}>
            <div className="bg-white rounded-2xl p-7 sm:p-9 border border-sand shadow-sm h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <SlidersHorizontal className="w-5 h-5 text-accent" strokeWidth={2} />
                  <h3 className="font-display text-xl font-bold tracking-tight text-ink">{dict.card2Title}</h3>
                </div>
                <p className="text-muted leading-relaxed text-[15px] mb-6">{dict.card2Desc}</p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="px-3 py-1.5 bg-ink text-cream rounded-lg font-mono text-xs font-semibold shadow-sm">;;</span>
                <span className="px-3 py-1.5 bg-stone-100 border border-sand rounded-lg font-mono text-xs text-muted font-medium">/</span>
                <span className="px-3 py-1.5 bg-stone-100 border border-sand rounded-lg font-mono text-xs text-muted font-medium">.</span>
                <span className="px-3 py-1.5 bg-stone-100 border border-sand rounded-lg font-mono text-xs text-muted font-medium">::</span>
                <span className="px-3 py-1.5 bg-transparent border border-dashed border-sand-dark rounded-lg font-mono text-xs text-muted/60">custom</span>
              </div>
            </div>
          </div>

          {/* Card 3: Speed Metrics */}
          <div className="reveal" style={{ transitionDelay: '0.15s' }}>
            <div className="bg-white rounded-2xl p-7 sm:p-9 border border-sand shadow-sm h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <Zap className="w-5 h-5 text-accent" strokeWidth={2} />
                  <h3 className="font-display text-xl font-bold tracking-tight text-ink">{dict.card3Title}</h3>
                </div>
                <p className="text-muted leading-relaxed text-[15px] mb-6">{dict.card3Desc}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-stone-50 border border-sand/70">
                <div>
                  <div className="font-display text-2xl font-bold text-accent">&lt;5<span className="text-xs font-normal text-muted">ms</span></div>
                  <div className="text-[11px] text-muted mt-0.5 font-medium">{dict.card3Resp}</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-ink">0<span className="text-xs font-normal text-muted">ms</span></div>
                  <div className="text-[11px] text-muted mt-0.5 font-medium">{dict.card3Lat}</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-emerald-600">100%</div>
                  <div className="text-[11px] text-muted mt-0.5 font-medium">{dict.card3Off}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Right Click Save */}
          <div className="reveal md:col-span-2 lg:col-span-2" style={{ transitionDelay: '0.2s' }}>
            <div className="bg-white rounded-2xl p-7 sm:p-9 border border-sand shadow-sm h-full">
              <div className="flex flex-col lg:flex-row lg:items-center gap-8 justify-between">
                <div className="flex-1 max-w-lg">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <Highlighter className="w-5 h-5 text-accent" strokeWidth={2} />
                    <h3 className="font-display text-xl font-bold tracking-tight text-ink">{dict.card4Title}</h3>
                  </div>
                  <p className="text-muted leading-relaxed text-[15px]">{dict.card4Desc}</p>
                </div>
                
                <div className="bg-stone-50 rounded-xl border border-sand p-1.5 min-w-[210px] shadow-sm">
                  <div className="px-3 py-2 text-xs text-muted flex items-center gap-2">
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </div>
                  <div className="px-3 py-2 text-xs text-muted flex items-center gap-2">
                    <Scissors className="w-3.5 h-3.5" /> Cut
                  </div>
                  <div className="px-3 py-2 text-xs text-muted flex items-center gap-2">
                    <Clipboard className="w-3.5 h-3.5" /> Paste
                  </div>
                  <div className="h-px bg-sand mx-2 my-1"></div>
                  <div className="px-3 py-2 text-xs text-accent font-semibold flex items-center gap-2 bg-accent/10 rounded-lg">
                    <PlusCircle className="w-3.5 h-3.5" /> {dict.saveTo}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}