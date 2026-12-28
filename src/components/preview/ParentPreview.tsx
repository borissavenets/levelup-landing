import type { ReactNode } from "react";
import type { Challenge } from "@/domain/challenge";
import { addDays, challengeTotals } from "@/domain/preview";
import { Card } from "@/components/ui/Card";
import { en } from "@/messages/en";
import { fill, formatDate, frequencyLabel } from "@/messages/format";

const t = en.preview.parent;

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-edge/60 py-2 last:border-0">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-ink/60">{label}</div>
      <div className="break-words text-sm">{children}</div>
    </div>
  );
}

/** The parent's summary of the challenge: settings, tasks, reward and rules. */
export function ParentPreview({ challenge }: { challenge: Challenge }) {
  const totals = challengeTotals(challenge);
  const end = addDays(challenge.startDate, challenge.durationWeeks * 7 - 1);
  return (
    <Card className="flex flex-col">
      <div className="pb-2 font-display text-base font-extrabold break-words">{challenge.title.trim() || "…"}</div>
      {challenge.goal.trim() && <Row label={t.goal}>{challenge.goal}</Row>}
      <Row label={t.category}>{en.categories[challenge.category]}</Row>
      <Row label={t.duration}>
        {challenge.durationWeeks === 1 ? t.week : fill(t.weeks, { n: challenge.durationWeeks })} ·{" "}
        {fill(t.dates, { start: formatDate(challenge.startDate), end: formatDate(end) })}
      </Row>
      <Row label={t.tasks}>
        {challenge.tasks.length === 0 ? (
          <span className="text-ink/60">{en.preview.noTasks}</span>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {challenge.tasks.map((task) => (
              <li key={task.id} className="flex items-start gap-2">
                <span aria-hidden="true">{task.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words">{task.title.trim() || "…"}</span>
                  <span className="block text-[11px] text-ink/60">
                    {frequencyLabel(task.frequency)} · {fill(t.perTask, { xp: task.xp, coins: task.coins })}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Row>
      <Row label={t.reward}>
        {challenge.reward.emoji} {challenge.reward.title} <span className="text-ink/60">· {en.rewardKinds[challenge.reward.kind]}</span>
      </Row>
      <Row label={t.rule}>
        {fill(t.ruleText, { percent: challenge.completionPercent, target: totals.unlockSlots, total: totals.taskSlots })}
      </Row>
      <Row label={t.maxXp}>{totals.maxXp} XP · 🪙 {totals.maxCoins}</Row>
      {challenge.parentNotes.trim() && <Row label={t.notes}>{challenge.parentNotes}</Row>}
    </Card>
  );
}
