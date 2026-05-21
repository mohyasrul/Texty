export default function Stats({ dict }: { dict: any }) {
  const stats = [
    { value: dict.snippetsValue, label: dict.snippetsLabel },
    { value: dict.keystrokesValue, label: dict.keystrokesLabel },
    { value: dict.usersValue, label: dict.usersLabel },
  ];

  return (
    <section className="py-12 bg-white border-b border-sand">
      <div className="max-w-4xl mx-auto px-6">
        <div className="grid grid-cols-3 gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="reveal text-center" style={i > 0 ? { transitionDelay: `${i * 0.1}s` } : undefined}>
              <div className="font-display text-2xl lg:text-4xl font-bold text-accent tracking-tight">{stat.value}</div>
              <div className="mt-1 text-xs text-muted font-medium tracking-wide uppercase">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}