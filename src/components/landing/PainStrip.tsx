import { en } from "@/messages/en";

/** Three things tired parents say, each paired with how LEVEL UP answers it. */
export function PainStrip() {
  const t = en.landing.pain;
  return (
    <section id="pain" className="mx-auto w-full max-w-6xl px-4 py-12">
      <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{t.title}</h2>
      <p className="mt-2 max-w-2xl text-ink/70">{t.subtitle}</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {t.items.map((i) => (
          <li key={i.quote} className="flex flex-col gap-3 rounded-[16px] border border-edge bg-card p-5">
            <div className="flex items-start gap-3">
              <span className="text-2xl" aria-hidden="true">{i.emoji}</span>
              <p className="font-display text-base font-extrabold leading-snug">{i.quote}</p>
            </div>
            <div className="mt-auto border-t border-edge/70 pt-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-accent">✓ {t.fixLabel}</div>
              <p className="mt-1 text-sm text-ink/80">{i.fix}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
