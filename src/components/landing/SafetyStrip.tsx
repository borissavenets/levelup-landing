import { en } from "@/messages/en";

/** Four plain promises that are true of the product; no legal certifications claimed. Compact at checkout. */
export function SafetyStrip({ compact = false }: { compact?: boolean }) {
  const t = en.landing.safety;
  if (compact) {
    return (
      <ul className="grid grid-cols-2 gap-2 text-xs">
        {t.items.map((i) => (
          <li key={i.text} className="flex items-center gap-2 rounded-[12px] border border-edge bg-card px-3 py-2.5">
            <span aria-hidden="true">{i.emoji}</span>
            {i.text}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <section id="safety" className="mx-auto w-full max-w-6xl px-4 py-12">
      <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{t.title}</h2>
      <p className="mt-2 max-w-2xl text-ink/70">{t.subtitle}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.items.map((i) => (
          <li key={i.text} className="flex flex-col gap-2 rounded-[16px] border border-edge bg-card p-5">
            <span className="text-2xl" aria-hidden="true">{i.emoji}</span>
            <h3 className="font-semibold">{i.text}</h3>
            <p className="text-sm text-ink/70">{i.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
