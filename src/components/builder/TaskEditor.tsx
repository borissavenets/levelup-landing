"use client";

import type { Frequency, Task } from "@/domain/challenge";
import { en } from "@/messages/en";
import { emojiInput, input, inputBase } from "@/components/ui/styles";

const t = en.builder.customize;
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;

function nextFrequency(type: Frequency["type"], current: Frequency): Frequency {
  if (type === current.type) return current;
  if (type === "daily") return { type: "daily" };
  if (type === "days") return { type: "days", days: [1, 3, 5] };
  return { type: "perWeek", times: 3 };
}

const clampInt = (v: string, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number(v) || 0)));

export function TaskEditor({
  task,
  advanced,
  onChange,
  onRemove,
}: {
  task: Task;
  advanced: boolean;
  onChange: (patch: Partial<Omit<Task, "id">>) => void;
  onRemove: () => void;
}) {
  const f = task.frequency;
  return (
    <li className="flex flex-col gap-2 rounded-[12px] border border-edge bg-card-solid p-3">
      <div className="flex items-center gap-2">
        <input
          className={emojiInput}
          value={task.emoji}
          maxLength={4}
          onChange={(e) => onChange({ emoji: e.target.value })}
          aria-label={t.emoji}
        />
        <input
          className={input}
          value={task.title}
          maxLength={50}
          onChange={(e) => onChange({ title: e.target.value })}
          aria-label={t.taskTitle}
          placeholder={t.taskTitle}
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label={t.removeTask}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-edge text-ink/60 hover:border-danger hover:text-danger"
        >
          ✕
        </button>
      </div>

      <div className="flex rounded-[10px] border border-edge p-0.5 text-xs">
        {(["daily", "days", "perWeek"] as const).map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={f.type === type}
            onClick={() => onChange({ frequency: nextFrequency(type, f) })}
            className={`min-h-9 flex-1 rounded-[8px] px-1 transition ${f.type === type ? "bg-accent/15 font-semibold text-accent" : "text-ink/70"}`}
          >
            {t.frequency[type]}
          </button>
        ))}
      </div>

      {f.type === "days" && (
        <div className="flex gap-1">
          {WEEKDAYS.map((d) => {
            const on = f.days.includes(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ frequency: { type: "days", days: on ? f.days.filter((x) => x !== d) : [...f.days, d].sort() } })}
                className={`min-h-9 flex-1 rounded-[8px] border text-[11px] transition ${on ? "border-accent bg-accent/15 text-accent" : "border-edge text-ink/60"}`}
              >
                {en.weekdays[d - 1]}
              </button>
            );
          })}
        </div>
      )}

      {f.type === "perWeek" && (
        <label className="flex items-center gap-2 text-sm text-ink/80">
          <select
            className={`${inputBase} w-20 px-3`}
            value={f.times}
            onChange={(e) => onChange({ frequency: { type: "perWeek", times: clampInt(e.target.value, 1, 7) } })}
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          {t.timesPerWeek}
        </label>
      )}

      {advanced && (
        <div className="flex gap-2">
          <label className="flex flex-1 items-center gap-2 text-xs text-ink/70">
            {t.xp}
            <input type="number" inputMode="numeric" min={0} max={100} className={input} value={task.xp}
              onChange={(e) => onChange({ xp: clampInt(e.target.value, 0, 100) })} />
          </label>
          <label className="flex flex-1 items-center gap-2 text-xs text-ink/70">
            {t.coins}
            <input type="number" inputMode="numeric" min={0} max={100} className={input} value={task.coins}
              onChange={(e) => onChange({ coins: clampInt(e.target.value, 0, 100) })} />
          </label>
        </div>
      )}
    </li>
  );
}
