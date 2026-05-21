import { Check } from 'lucide-react';

export default function Transparency({ dict }: { dict: any }) {
  return (
    <section className="py-24 lg:py-32 bg-white border-y border-sand">
        <div className="max-w-3xl mx-auto px-6 text-center reveal">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/30 border border-sand mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
                <span className="font-mono text-xs text-accent tracking-wider font-semibold uppercase">{dict.badge}</span>
            </div>
            <h2 className="mt-4 font-display text-3xl lg:text-5xl font-bold tracking-tight leading-tight">
                {dict.title}
            </h2>
            <p className="mt-6 text-lg text-muted leading-relaxed">
                {dict.desc}
            </p>
            <div className="mt-10 grid grid-cols-2 gap-3 max-w-sm mx-auto">
                <div className="bg-accent-light border border-accent/10 rounded-xl py-3 px-4 flex items-center gap-2">
                    <Check className="w-4 h-4 text-accent shrink-0" />
                    <span className="text-sm font-medium text-ink">Gmail</span>
                </div>
                <div className="bg-accent-light border border-accent/10 rounded-xl py-3 px-4 flex items-center gap-2">
                    <Check className="w-4 h-4 text-accent shrink-0" />
                    <span className="text-sm font-medium text-ink">Zendesk</span>
                </div>
                <div className="bg-accent-light border border-accent/10 rounded-xl py-3 px-4 flex items-center gap-2">
                    <Check className="w-4 h-4 text-accent shrink-0" />
                    <span className="text-sm font-medium text-ink">WA Web</span>
                </div>
                <div className="bg-accent-light border border-accent/10 rounded-xl py-3 px-4 flex items-center gap-2">
                    <Check className="w-4 h-4 text-accent shrink-0" />
                    <span className="text-sm font-medium text-ink">Notion</span>
                </div>
                <div className="bg-stone-100 border border-stone-200 rounded-xl py-3 px-4 flex items-center gap-2 opacity-50">
                    <svg className="w-4 h-4 text-stone-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    <span className="text-sm text-stone-400 line-through">Slack Desktop</span>
                </div>
                <div className="bg-stone-100 border border-stone-200 rounded-xl py-3 px-4 flex items-center gap-2 opacity-50">
                    <svg className="w-4 h-4 text-stone-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    <span className="text-sm text-stone-400 line-through">MS Word</span>
                </div>
            </div>
            <p className="mt-8 text-muted">
                {dict.conclusionPrefix} <strong className="text-accent">{dict.conclusionHighlight}</strong>
            </p>
        </div>
    </section>
  );
}