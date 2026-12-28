import type { Step } from "@/domain/builder";
import { en } from "@/messages/en";

/** Progress through the four builder steps; reachable steps are clickable. */
export function Stepper({ step, canGo, onGo }: { step: Step; canGo: (s: Step) => boolean; onGo: (s: Step) => void }) {
  return (
    <ol className="flex items-center gap-1.5" aria-label="Progress">
      {en.builder.steps.map((name, i) => {
        const s = (i + 1) as Step;
        const active = s === step;
        const reachable = canGo(s);
        return (
          <li key={name} className="flex min-w-0 flex-1 flex-col gap-1">
            <button
              type="button"
              onClick={() => reachable && onGo(s)}
              disabled={!reachable}
              aria-current={active ? "step" : undefined}
              className="flex flex-col gap-1 text-left disabled:cursor-default"
            >
              <span className={`h-1.5 w-full rounded-full ${s <= step ? "bg-gradient-to-r from-accent to-accent-2" : "bg-track"}`} />
              <span className={`truncate text-[11px] font-semibold ${active ? "text-accent" : "text-ink/60"}`}>
                {i + 1}. {name}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
