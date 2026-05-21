import { Search, SlidersHorizontal, Zap, Highlighter, Copy, Scissors, Clipboard, PlusCircle } from 'lucide-react';

export default function Features({ dict }: { dict: any }) {
  return (
    <section id="fitur" className="py-24 lg:py-32">
        <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-xl reveal">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/30 border border-sand mb-6">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
                    <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">{dict.badge}</span>
                </div>
                <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight leading-[1.05]" dangerouslySetInnerHTML={{ __html: dict.title }}>
                </h2>
            </div>
            <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="reveal md:col-span-2 lg:col-span-2">
                    <div className="bg-ink text-cream rounded-2xl p-8 lg:p-10 h-full border border-stone-800">
                        <div className="flex items-center gap-3 mb-2">
                            <Search className="w-5 h-5 text-accent" />
                            <h3 className="font-display text-xl font-semibold tracking-tight">{dict.card1Title}</h3>
                        </div>
                        <p className="text-stone-400 leading-relaxed text-[15px] mb-6 max-w-lg">{dict.card1Desc}</p>
                        <div className="bg-stone-900 rounded-xl p-5 border border-stone-800 max-w-md">
                            <div className="text-sm text-stone-500 mb-3">{dict.writeMessage || 'Tulis pesan...'}</div>
                            <div className="text-sm text-stone-300 mb-1">Halo, berikut info yang diminta</div>
                            <div className="font-mono text-sm"><span className="text-accent">;;h</span><span className="cursor-blink text-accent">|</span></div>
                            <div className="mt-3 bg-stone-800 rounded-lg border border-stone-700 overflow-hidden">
                                <div className="px-3 py-2 border-b border-stone-700 flex items-center gap-2">
                                    <Search className="w-3 h-3 text-accent/60" />
                                    <span className="text-[11px] text-accent font-mono">2 {dict.snippetFound || 'snippet ditemukan'}</span>
                                </div>
                                <div className="px-3 py-2.5 flex items-center gap-3 bg-accent/10">
                                    <i data-lucide="file-text" className="w-3.5 h-3.5 text-accent"></i>
                                    <span className="font-mono text-xs text-accent">;;harga</span>
                                    <span className="text-[11px] text-stone-500 ml-1">Daftar Harga Paket</span>
                                    <span className="ml-auto text-[10px] text-stone-600 font-mono">↵</span>
                                </div>
                                <div className="px-3 py-2.5 flex items-center gap-3">
                                    <i data-lucide="file-text" className="w-3.5 h-3.5 text-stone-500"></i>
                                    <span className="font-mono text-xs text-stone-300">;;hubungi</span>
                                    <span className="text-[11px] text-stone-500 ml-1">Template Hubungi CS</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="reveal" style={{ transitionDelay: '0.1s' }}>
                    <div className="bg-white rounded-2xl p-8 border border-sand h-full hover:border-accent/20 transition-all duration-500">
                        <div className="flex items-center gap-3 mb-2">
                            <SlidersHorizontal className="w-5 h-5 text-accent" />
                            <h3 className="font-display text-xl font-semibold tracking-tight">{dict.card2Title}</h3>
                        </div>
                        <p className="text-muted leading-relaxed text-[15px] mb-6">{dict.card2Desc}</p>
                        <div className="flex flex-wrap gap-2">
                            <span className="snippet-tag px-3 py-1.5 bg-ink text-cream rounded-md font-mono text-sm font-medium">;;</span>
                            <span className="snippet-tag px-3 py-1.5 bg-cream border border-sand rounded-md font-mono text-sm text-muted">/</span>
                            <span className="snippet-tag px-3 py-1.5 bg-cream border border-sand rounded-md font-mono text-sm text-muted">.</span>
                            <span className="snippet-tag px-3 py-1.5 bg-cream border border-sand rounded-md font-mono text-sm text-muted">::</span>
                            <span className="snippet-tag px-3 py-1.5 bg-cream border border-dashed border-sand-dark rounded-md font-mono text-sm text-muted/50">custom</span>
                        </div>
                    </div>
                </div>
                <div className="reveal" style={{ transitionDelay: '0.15s' }}>
                    <div className="bg-accent text-white rounded-2xl p-8 h-full">
                        <div className="flex items-center gap-3 mb-2">
                            <Zap className="w-5 h-5" />
                            <h3 className="font-display text-xl font-semibold tracking-tight">{dict.card3Title}</h3>
                        </div>
                        <p className="text-white/70 leading-relaxed text-[15px] mb-6">{dict.card3Desc}</p>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <div className="font-display text-2xl font-bold">&lt;5<span className="text-sm font-normal opacity-60">ms</span></div>
                                <div className="text-[11px] text-white/50 mt-0.5">{dict.card3Resp}</div>
                            </div>
                            <div>
                                <div className="font-display text-2xl font-bold">0<span className="text-sm font-normal opacity-60">ms</span></div>
                                <div className="text-[11px] text-white/50 mt-0.5">{dict.card3Lat}</div>
                            </div>
                            <div>
                                <div className="font-display text-2xl font-bold">100%</div>
                                <div className="text-[11px] text-white/50 mt-0.5">{dict.card3Off}</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="reveal md:col-span-2 lg:col-span-2" style={{ transitionDelay: '0.2s' }}>
                    <div className="bg-white rounded-2xl p-8 lg:p-10 border border-sand h-full hover:border-accent/20 transition-all duration-500">
                        <div className="flex flex-col lg:flex-row lg:items-start gap-8">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <Highlighter className="w-5 h-5 text-accent" />
                                    <h3 className="font-display text-xl font-semibold tracking-tight">{dict.card4Title}</h3>
                                </div>
                                <p className="text-muted leading-relaxed text-[15px]">{dict.card4Desc}</p>
                            </div>
                            <div className="bg-stone-50 rounded-xl border border-sand-dark p-1 min-w-[200px]">
                                <div className="px-3 py-2 text-sm text-muted flex items-center gap-2">
                                    <Copy className="w-3.5 h-3.5" /> Copy
                                </div>
                                <div className="px-3 py-2 text-sm text-muted flex items-center gap-2">
                                    <Scissors className="w-3.5 h-3.5" /> Cut
                                </div>
                                <div className="px-3 py-2 text-sm text-muted flex items-center gap-2">
                                    <Clipboard className="w-3.5 h-3.5" /> Paste
                                </div>
                                <div className="h-px bg-sand-dark mx-2 my-1"></div>
                                <div className="px-3 py-2 text-sm text-accent font-medium flex items-center gap-2 bg-accent/5 rounded">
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