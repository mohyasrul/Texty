"use client"
import { useState, useEffect } from 'react';
import { CHROME_STORE_URL } from '@/lib/urls';

export default function Hero({ dict }: { dict: any }) {
  const [typedText, setTypedText] = useState("");
  const [showResult, setShowResult] = useState(false);
  
  useEffect(() => {
    const heroShortcut = dict.demoShortcut || ';;harga';
    let isMounted = true;
    
    const runAnimation = async () => {
      while(isMounted) {
        setShowResult(false);
        setTypedText("");
        await new Promise(r => setTimeout(r, 1500));
        
        for (let i = 1; i <= heroShortcut.length; i++) {
          if (!isMounted) return;
          setTypedText(heroShortcut.substring(0, i));
          await new Promise(r => setTimeout(r, 120 + Math.random() * 80));
        }
        
        await new Promise(r => setTimeout(r, 600));
        if (!isMounted) return;
        setShowResult(true);
        
        await new Promise(r => setTimeout(r, 2800));
      }
    };
    
    runAnimation();
    return () => { isMounted = false; };
  }, [dict.demoShortcut]);

  const handleInstall = () => {
    window.open(CHROME_STORE_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden relative">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center">
          
          <div className="flex-1 text-center lg:text-left max-w-2xl mx-auto lg:mx-0 reveal">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sand/40 border border-sand text-ink/80 font-mono text-xs font-medium tracking-wide mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse-slow"></span>
              {dict.badge}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-tight leading-[1.1] text-ink mb-6">
              {dict.title1}{' '}
              <span className="text-accent relative inline-block">
                {dict.title2}
                <svg className="absolute -bottom-1.5 left-0 w-full" viewBox="0 0 300 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2 9.5C80 -1.5 220 -1.5 298 9.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="stroke-accent/30"/>
                </svg>
              </span>
            </h1>

            <p className="text-base sm:text-lg text-muted leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0">
              {dict.desc}
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <button
                onClick={handleInstall}
                className="flex items-center justify-center gap-2.5 px-7 py-3.5 bg-ink text-cream text-sm sm:text-base font-semibold rounded-xl hover:bg-ink/90 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/10 transition-all duration-200 w-full sm:w-auto cursor-pointer"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C8.21 0 4.831 1.757 2.632 4.501l3.953 6.848A5.454 5.454 0 0 1 12 6.545h10.691A12 12 0 0 0 12 0zM1.931 5.47A11.943 11.943 0 0 0 0 12c0 6.012 4.42 10.991 10.189 11.864l3.953-6.847a5.45 5.45 0 0 1-6.842-2.439L1.93 5.47zm12.928 2.016a5.456 5.456 0 0 1 2.596 6.304l-5.344 9.255c-.037.001-.073.001-.111.001 6.627 0 12-5.373 12-12 0-1.258-.194-2.47-.552-3.608l-9.135.048zM12 8.727a3.273 3.273 0 1 0 0 6.546 3.273 3.273 0 0 0 0-6.546z"/>
                </svg>
                <span>{dict.installBtn}</span>
              </button>
            </div>

            <p className="mt-3.5 text-xs text-muted font-medium">
              {dict.installSub}
            </p>

            <div className="mt-6 flex items-center justify-center lg:justify-start gap-4">
              <a
                href="https://www.producthunt.com/products/texty-type-less-expand-instantly?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-texty-type-less-expand-instantly"
                target="_blank"
                rel="noopener noreferrer"
                className="opacity-90 hover:opacity-100 transition-opacity"
              >
                <img
                  alt="Texty Product Hunt"
                  width="210"
                  height="46"
                  src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1156965&theme=light&t=1779870161506"
                  className="h-[46px] w-auto"
                />
              </a>
            </div>
          </div>

          <div className="flex-1 w-full max-w-lg reveal" style={{ transitionDelay: '0.15s' }}>
            <div className="rounded-2xl overflow-hidden bg-white border border-sand shadow-[0_16px_40px_rgba(28,25,23,0.06)] float">
              <div className="bg-stone-50 px-4 py-3 border-b border-sand flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-300"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-300"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-300"></span>
                </div>
                <span className="text-[11px] text-muted font-mono">mail.google.com</span>
              </div>
              
              <div className="px-5 py-3 border-b border-sand/60 text-xs space-y-2">
                <div className="flex gap-2">
                  <div className="text-muted w-16 font-medium">{dict.demoTo}:</div>
                  <div className="bg-sand/30 rounded px-2 w-full h-5"></div>
                </div>
                <div className="flex gap-2">
                  <div className="text-muted w-16 font-medium">{dict.demoSub}:</div>
                  <div className="font-medium text-ink w-full">{dict.demoSubText}</div>
                </div>
              </div>

              <div className="px-5 py-4 min-h-[180px] text-sm text-ink/85 leading-relaxed">
                <p>{dict.demoP1}</p>
                <p className="mt-2">{dict.demoP2}</p>
                
                {!showResult ? (
                  <div className="mt-2">
                    <span className="font-mono text-accent font-semibold text-sm">{typedText}</span>
                    <span className="cursor-blink text-accent font-light">|</span>
                  </div>
                ) : (
                  <p className="mt-2 text-ink/80 leading-relaxed text-[13px] expand-flash whitespace-pre-wrap font-body">
                    {dict.demoResult}
                  </p>
                )}
              </div>

              <div className="px-5 py-2.5 bg-stone-50/70 border-t border-sand/60 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                <span className="text-[11px] font-mono text-muted">texty: active (0ms delay)</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}