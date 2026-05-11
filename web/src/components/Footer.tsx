import { Mail } from 'lucide-react';

export default function Footer({ dict }: { dict: any }) {
  return (
    <footer className="py-12 border-t border-sand bg-cream">
        <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 bg-ink rounded-md flex items-center justify-center">
                        <span className="text-cream font-display font-bold text-xs">T</span>
                    </div>
                    <span className="font-display font-semibold tracking-tight text-ink">Texty</span>
                    <span className="text-sm text-muted ml-1">— {dict.slogan}</span>
                </div>
                <div className="flex items-center gap-6">
                    <a href="#" className="text-muted hover:text-accent transition-colors duration-200">
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
                    </a>
                    <a href="#" className="text-muted hover:text-accent transition-colors duration-200"><Mail className="w-4 h-4" /></a>
                    <a href="#" className="text-xs text-muted hover:text-accent transition-colors duration-200">{dict.privacy}</a>
                </div>
            </div>
            <div className="mt-8 text-center">
                <p className="text-xs text-muted/60">{dict.madeWith}</p>
            </div>
        </div>
    </footer>
  );
}
