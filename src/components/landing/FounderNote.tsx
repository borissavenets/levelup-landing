import { en } from "@/messages/en";

/** Why the product exists, in the founder's voice, plus the principles it's built on. No claims about results. */
export function FounderNote() {
  const t = en.landing.founder;
  return (
    <section id="founder" className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-14 lg:grid-cols-[1.2fr_1fr]">
      <article className="flex flex-col gap-4 rounded-[20px] border border-edge bg-card p-6 sm:p-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-accent-2">{t.eyebrow}</span>
        <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{t.title}</h2>
        {t.paragraphs.map((p) => (
          <p key={p} className="text-ink/80">{p}</p>
        ))}
        <p className="font-semibold text-accent">{t.signature}</p>
      </article>
      <div className="flex flex-col gap-3">
        <h3 className="font-display text-lg font-extrabold">{t.beliefsTitle}</h3>
        {t.beliefs.map((b) => (
          <div key={b.title} className="flex gap-3 rounded-[14px] border border-edge bg-card p-4">
            <span className="text-2xl" aria-hidden="true">{b.emoji}</span>
            <div className="flex flex-col gap-1">
              <span className="font-semibold">{b.title}</span>
              <span className="text-sm text-ink/70">{b.text}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
