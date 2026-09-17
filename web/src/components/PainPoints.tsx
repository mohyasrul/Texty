import { Banknote, Blocks, LaptopMinimal } from "lucide-react";

export default function PainPoints({ dict }: { dict: any }) {
  const problems = [
    {
      icon: <Banknote className="w-5 h-5 text-accent" strokeWidth={1.75} />,
      title: dict.card1Title,
      desc: dict.card1Desc,
      tag: "Biaya Tinggi"
    },
    {
      icon: <Blocks className="w-5 h-5 text-accent" strokeWidth={1.75} />,
      title: dict.card2Title,
      desc: dict.card2Desc,
      tag: "Fitur Berlebih"
    },
    {
      icon: <LaptopMinimal className="w-5 h-5 text-accent" strokeWidth={1.75} />,
      title: dict.card3Title,
      desc: dict.card3Desc,
      tag: "Keterbatasan OS"
    }
  ];

  return (
    <section className="py-20 lg:py-28 relative">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Left Column: Context & Philosophy */}
          <div className="lg:col-span-5 reveal lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand/40 border border-sand text-ink/80 font-mono text-xs font-medium tracking-wide mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
              {dict.badge}
            </div>

            <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-ink mb-6">
              {dict.title}
            </h2>

            <div className="mt-8 p-6 rounded-2xl bg-white border border-sand shadow-sm">
              <div className="text-xs font-mono uppercase text-muted tracking-wider mb-2">
                {dict.summaryPrefix}
              </div>
              <p className="font-display text-xl font-semibold text-ink leading-snug">
                <span className="text-accent underline decoration-accent/30 underline-offset-4">
                  {dict.summaryHighlight}
                </span>{" "}
                {dict.summarySuffix}
              </p>
            </div>
          </div>

          {/* Right Column: Problem Cards with Asymmetric Hierarchy */}
          <div className="lg:col-span-7 space-y-4 reveal">
            {problems.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 sm:p-7 border border-sand hover:border-sand-dark transition-all duration-200 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/15 flex items-center justify-center shrink-0 mt-0.5">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-lg font-bold tracking-tight text-ink mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
