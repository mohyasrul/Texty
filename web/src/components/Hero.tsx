"use client"
import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';

export default function Hero({ dict }: { dict: any }) {
  const [typedText, setTypedText] = useState("");
  const [showResult, setShowResult] = useState(false);
  
  useEffect(() => {
    const heroShortcut = ';;harga';
    
    let isMounted = true;
    
    const runAnimation = async () => {
      while(isMounted) {
        // Typing phase
        setShowResult(false);
        setTypedText("");
        await new Promise(r => setTimeout(r, 1500));
        
        for (let i = 1; i <= heroShortcut.length; i++) {
          if (!isMounted) return;
          setTypedText(heroShortcut.substring(0, i));
          await new Promise(r => setTimeout(r, 120 + Math.random() * 80));
        }
        
        // Pause
        await new Promise(r => setTimeout(r, 600));
        
        // Expand
        if (!isMounted) return;
        setShowResult(true);
        
        // Wait before resetting
        await new Promise(r => setTimeout(r, 2500));
      }
    };
    
    runAnimation();
    
    return () => { isMounted = false; };
  }, []);

  const handleInstall = () => {
    const cwsUrl = process.env.NEXT_PUBLIC_CWS_URL || '#'
    window.location.href = cwsUrl
  }

  return (
    <section className="pt-32 pb-16 lg:pt-40 lg:pb-24 overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none mix-blend-overlay"></div>
        
        <div className="max-w-6xl mx-auto px-6 relative z-10">
            <div className="flex flex-col lg:flex-row gap-16 lg:gap-20 items-center">
                
                <div className="flex-1 text-center lg:text-left max-w-2xl mx-auto lg:mx-0 reveal">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent font-mono text-xs font-semibold tracking-wider mb-6">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-slow"></span>
                        {dict.badge}
                    </div>
                    <h1 className="font-display text-5xl sm:text-6xl lg:text-[76px] font-bold tracking-tight leading-[1.05] text-ink mb-6">
                        {dict.title1} <br/>
                        <span className="text-stone-400">{dict.title2}</span> <br/>
                        <span className="text-accent relative inline-block">
                            {dict.title3}
                            <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M2 9.5C80 -1.5 220 -1.5 298 9.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="stroke-accent opacity-30"/>
                            </svg>
                        </span>
                    </h1>
                    <p className="text-lg lg:text-xl text-muted leading-relaxed mb-10 max-w-xl mx-auto lg:mx-0">
                        {dict.desc}
                    </p>
                    <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                        <button onClick={handleInstall} className="btn-primary flex items-center justify-center gap-2 px-8 py-4 bg-ink text-cream text-base font-semibold rounded-lg hover:bg-accent hover:-translate-y-1 hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 w-full sm:w-auto">
                            <Download className="w-5 h-5" />
                            {dict.installBtn}
                        </button>
                    </div>
                    <p className="mt-4 text-sm text-stone-500 font-medium">
                        {dict.installSub}
                    </p>
                </div>

                <div className="flex-1 w-full max-w-lg reveal" style={{ transitionDelay: '0.15s' }}>
                    <div className="demo-window rounded-xl overflow-hidden bg-white float">
                        <div className="bg-ink px-4 py-2.5 flex items-center gap-3">
                            <div className="flex gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80"></span>
                                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/80"></span>
                                <span className="w-2.5 h-2.5 rounded-full bg-green-400/80"></span>
                            </div>
                            <span className="text-[10px] text-stone-500 font-mono">gmail.com</span>
                        </div>
                        <div className="px-4 py-2.5 border-b border-sand text-xs space-y-1.5">
                            <div className="flex gap-2">
                                <div className="text-stone-400 w-16">{dict.demoTo}:</div>
                                <div className="bg-stone-100 rounded px-2 w-full h-5"></div>
                            </div>
                            <div className="flex gap-2">
                                <div className="text-stone-400 w-16">{dict.demoSub}:</div>
                                <div className="font-medium text-ink w-full">{dict.demoSubText}</div>
                            </div>
                        </div>
                        <div className="px-4 py-3 min-h-[170px] text-sm text-ink/80 leading-relaxed">
                            <p>Halo, terima kasih sudah menghubungi kami.</p>
                            <p className="mt-2">Berikut informasi yang Anda minta:</p>
                            
                            {!showResult ? (
                              <div className="mt-1">
                                  <span className="font-mono text-accent font-medium text-sm">{typedText}</span>
                                  <span className="cursor-blink text-accent font-light">|</span>
                              </div>
                            ) : (
                              <p className="mt-1 text-ink/70 leading-relaxed text-[13px] expand-flash whitespace-pre-wrap">
                                Berikut daftar harga paket kami:<br/>• Basic — Rp 99.000/bln<br/>• Pro — Rp 249.000/bln<br/>• Enterprise — Hubungi kami
                              </p>
                            )}
                        </div>
                        <div className="px-4 py-2 bg-stone-50 border-t border-sand flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                            <span className="text-[10px] font-mono text-muted">texty active</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
  );
}
