import { en } from "@/messages/en";

/** Four plain promises that are true of the product; no legal certifications claimed. */
export function SafetyStrip({ compact = false }: { compact?: boolean }) {
  const t = en.landing.safety;
  return (
    <section id={compact ? undefined : "safety"} className={compact ? "" : "mx-auto w-full max-w-6xl px-4 py-10"}>
      {!compact && <h2 className="mb-4 font-display text-xl font-extrabold sm:text-2xl">{t.title}</h2>}
      <ul className={`grid grid-cols-2 gap-2 ${compact ? "text-xs" : "text-sm sm:grid-cols-4"}`}>
        {t.items.map((i) => (
          <li key={i.text} className="flex items-center gap-2 rounded-[12px] border border-edge bg-card px-3 py-2.5">
            <span aria-hidden="true">{i.emoji}</span>
            {i.text}
          </li>
        ))}
      </ul>
    </section>
  );
}
