import { en } from "@/messages/en";

const t = en.builder.scenario;

export function StepScenario({ selected, onPick }: { selected: "goal" | "wish" | null; onPick: (s: "goal" | "wish") => void }) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-xl font-extrabold">{t.title}</h1>
        <p className="mt-1 text-sm text-ink/70">{t.subtitle}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {(["goal", "wish"] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onPick(id)}
            className={`flex flex-col gap-2 rounded-[14px] border bg-card p-4 text-left transition hover:border-accent ${
              selected === id ? "border-accent shadow-[0_0_20px_color-mix(in_srgb,var(--color-accent)_30%,transparent)]" : "border-edge"
            }`}
          >
            <span className="text-3xl" aria-hidden="true">{t[id].emoji}</span>
            <span className="font-display text-base font-extrabold">{t[id].title}</span>
            <span className="text-sm text-ink/70">{t[id].text}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
