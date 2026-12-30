import { en } from "@/messages/en";

/** The parent's side: a mission waiting for approval, as it looks in the app's review queue. */
export function ParentConfirm() {
  const t = en.landing.confirm;
  return (
    <section id="you-confirm" className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-14 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-accent-2">{t.eyebrow}</span>
        <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{t.title}</h2>
        <p className="text-ink/80">{t.text}</p>
        <ul className="flex flex-col gap-2 text-sm">
          {t.points.map((p) => (
            <li key={p} className="flex gap-2">
              <span className="text-success" aria-hidden="true">✓</span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="mx-auto w-full max-w-sm" aria-hidden="true">
        <div className="flex flex-col gap-3 rounded-[18px] border border-accent-2 bg-card p-4 shadow-[0_0_30px_color-mix(in_srgb,var(--color-accent-2)_25%,transparent)]">
          <div className="flex items-center justify-between text-xs text-ink/60">
            <span className="font-display font-extrabold text-accent">LEVEL UP</span>
            <span>{t.cardTime}</span>
          </div>
          <div className="text-sm font-semibold">{t.cardKid}</div>
          <div className="rounded-[12px] border border-edge bg-card-solid px-3 py-2.5 text-sm">{t.cardTask}</div>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <span className="flex min-h-10 items-center justify-center rounded-[10px] bg-gradient-to-r from-accent to-accent-2 text-[#05060d]">
              {t.confirmBtn}
            </span>
            <span className="flex min-h-10 items-center justify-center rounded-[10px] border border-edge">{t.redoBtn}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
