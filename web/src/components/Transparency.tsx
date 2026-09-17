import { Check, X } from 'lucide-react';

export default function Transparency({ dict }: { dict: any }) {
  return (
    <section className="py-20 lg:py-28 relative">
      <div className="max-w-3xl mx-auto px-6 text-center reveal">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/40 border border-sand text-ink/80 font-mono text-xs font-medium tracking-wide mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
          {dict.badge}
        </div>
        <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-ink">
          {dict.title}
        </h2>
        <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed max-w-xl mx-auto">
          {dict.desc}
        </p>

        <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="bg-white border border-sand rounded-xl py-3 px-3.5 flex items-center gap-2.5 shadow-sm">
            <Check className="w-4 h-4 text-accent shrink-0" strokeWidth={2.5} />
            <span className="text-xs sm:text-sm font-medium text-ink">Gmail Web</span>
          </div>
          <div className="bg-white border border-sand rounded-xl py-3 px-3.5 flex items-center gap-2.5 shadow-sm">
            <Check className="w-4 h-4 text-accent shrink-0" strokeWidth={2.5} />
            <span className="text-xs sm:text-sm font-medium text-ink">Zendesk</span>
          </div>
          <div className="bg-white border border-sand rounded-xl py-3 px-3.5 flex items-center gap-2.5 shadow-sm">
            <Check className="w-4 h-4 text-accent shrink-0" strokeWidth={2.5} />
            <span className="text-xs sm:text-sm font-medium text-ink">WhatsApp Web</span>
          </div>
          <div className="bg-white border border-sand rounded-xl py-3 px-3.5 flex items-center gap-2.5 shadow-sm">
            <Check className="w-4 h-4 text-accent shrink-0" strokeWidth={2.5} />
            <span className="text-xs sm:text-sm font-medium text-ink">Notion</span>
          </div>
          <div className="bg-stone-100/70 border border-sand/60 rounded-xl py-3 px-3.5 flex items-center gap-2.5 opacity-60">
            <X className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={2} />
            <span className="text-xs sm:text-sm text-stone-500 line-through">Slack Desktop</span>
          </div>
          <div className="bg-stone-100/70 border border-sand/60 rounded-xl py-3 px-3.5 flex items-center gap-2.5 opacity-60">
            <X className="w-4 h-4 text-stone-400 shrink-0" strokeWidth={2} />
            <span className="text-xs sm:text-sm text-stone-500 line-through">MS Word</span>
          </div>
        </div>

        <p className="mt-8 text-sm text-muted">
          {dict.conclusionPrefix} <strong className="text-accent font-semibold">{dict.conclusionHighlight}</strong>
        </p>
      </div>
    </section>
  );
}