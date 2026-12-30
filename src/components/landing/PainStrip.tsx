import { en } from "@/messages/en";

/** Three short lines a tired parent recognises — kept compact so the builder stays close on phones. */
export function PainStrip() {
  const t = en.landing.pain;
  return (
    <section id="pain" className="mx-auto w-full max-w-6xl px-4 pb-6">
      <div className="flex flex-col gap-2 rounded-[14px] border border-edge bg-card/60 px-4 py-4 sm:flex-row sm:items-center sm:gap-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-accent-2">{t.title}</span>
        <ul className="flex flex-col gap-1 text-sm text-ink/80 sm:flex-row sm:gap-6">
          {t.lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
