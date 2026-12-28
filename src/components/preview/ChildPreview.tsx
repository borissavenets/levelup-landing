"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Challenge } from "@/domain/challenge";
import { challengeTotals, isoWeekday, levelFor, tasksForDay } from "@/domain/preview";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { HeroAvatar } from "./HeroAvatar";
import { en } from "@/messages/en";
import { fill } from "@/messages/format";

const t = en.preview;

/**
 * The kid's home screen for this challenge, inside a phone frame. Tapping a mission only animates locally:
 * nothing is saved, counted or sent. Give it a `key` that changes with the challenge to reset the demo state.
 */
export function ChildPreview({ challenge, childName, interactive = true }: { challenge: Challenge; childName: string; interactive?: boolean }) {
  const [done, setDone] = useState<string[]>([]);
  const [gain, setGain] = useState<{ id: string; xp: number } | null>(null);

  const totals = challengeTotals(challenge);
  const today = tasksForDay(challenge, isoWeekday(challenge.startDate));
  const doneTasks = today.filter((task) => done.includes(task.id));
  const xp = doneTasks.reduce((s, task) => s + task.xp, 0);
  const coins = doneTasks.reduce((s, task) => s + task.coins, 0);
  const level = levelFor(xp, totals.maxXp);

  function toggle(id: string, taskXp: number) {
    if (!interactive) return;
    setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
    if (!done.includes(id)) {
      setGain({ id, xp: taskXp });
      setTimeout(() => setGain((g) => (g?.id === id ? null : g)), 900);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-full max-w-[340px] rounded-[34px] border border-edge bg-app p-2.5 shadow-[0_0_40px_color-mix(in_srgb,var(--color-accent-2)_25%,transparent)]">
        <div
          className="flex flex-col gap-3 rounded-[26px] p-4"
          style={{ backgroundImage: "radial-gradient(circle at 30% 0%, #1b1040, #07081a 70%)" }}
        >
          <div className="flex items-center justify-between">
            <div className="font-display text-base font-extrabold text-accent drop-shadow-[0_0_8px_var(--color-accent)]">LEVEL UP</div>
            <div className="text-[11px] font-semibold text-ink/80">{fill(t.dayOf, { total: challenge.durationWeeks * 7 })}</div>
          </div>

          <div className="flex items-center gap-3">
            <HeroAvatar level={level.index} />
            <div className="min-w-0">
              <div className="truncate text-sm text-ink/80">{childName.trim() || t.kidFallbackName}</div>
              <div className="font-display text-sm font-extrabold uppercase">{fill(t.level, { n: level.index + 1, name: level.name })}</div>
            </div>
          </div>

          <div>
            <ProgressBar value={level.pct / 100} />
            <div className="mt-1 flex justify-between text-[11px] text-ink/80">
              <span>{xp} XP</span>
              {level.nextAt !== null && level.nextName && (
                <span>{fill(t.toNext, { xp: Math.max(0, level.nextAt - xp), name: level.nextName })}</span>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Chip>🪙 {coins}</Chip>
            <Chip>⭐ {xp} XP</Chip>
          </div>

          <Card tone="accent" className="flex flex-col gap-2">
            <div className="truncate font-display text-xs font-extrabold">{challenge.title.trim() || t.todayTitle}</div>
            <div className="text-[11px] font-semibold tracking-wide text-ink/70">{t.todayTitle}</div>
            {today.length === 0 && <div className="text-sm text-ink/70">{t.noTasks}</div>}
            <ul className="flex flex-col gap-2">
              {today.map((task) => {
                const isDone = done.includes(task.id);
                return (
                  <li key={task.id} className="relative">
                    <button
                      type="button"
                      onClick={() => toggle(task.id, task.xp)}
                      disabled={!interactive}
                      aria-pressed={isDone}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-[12px] border px-3 py-2 text-left text-sm transition ${
                        isDone ? "border-success bg-success/10" : "border-edge bg-card-solid"
                      }`}
                    >
                      <span className="text-lg" aria-hidden="true">{task.emoji}</span>
                      <span className={`min-w-0 flex-1 break-words ${isDone ? "text-success" : ""}`}>{task.title.trim() || "…"}</span>
                      {task.frequency.type === "perWeek" && !isDone && (
                        <span className="shrink-0 text-[10px] text-ink/60">{fill(t.perWeekProgress, { n: task.frequency.times })}</span>
                      )}
                      <span className={`shrink-0 text-base ${isDone ? "text-success" : "text-ink/40"}`} aria-hidden="true">
                        {isDone ? "✓" : "○"}
                      </span>
                    </button>
                    <AnimatePresence>
                      {gain?.id === task.id && (
                        <motion.span
                          initial={{ opacity: 0, y: 0 }}
                          animate={{ opacity: 1, y: -18 }}
                          exit={{ opacity: 0 }}
                          className="pointer-events-none absolute right-10 top-1 font-display text-xs font-extrabold text-accent drop-shadow-[0_0_6px_var(--color-accent)]"
                        >
                          {fill(t.xpGain, { xp: gain.xp })}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
            {interactive && today.length > 0 && done.length === 0 && <div className="text-[11px] text-ink/60">{t.tapHint}</div>}
          </Card>

          <Card>
            <div className="mb-2 flex items-start justify-between gap-2 text-sm font-semibold">
              <span className="min-w-0 break-words">
                {challenge.reward.emoji} {challenge.reward.title.trim() || t.rewardTitle}
              </span>
              <span className="shrink-0 text-ink/80">{fill(t.rewardProgress, { done: doneTasks.length, target: totals.unlockSlots })}</span>
            </div>
            <ProgressBar value={totals.unlockSlots ? doneTasks.length / totals.unlockSlots : 0} />
            <div className="mt-1 text-[11px] text-ink/70">{fill(t.rewardRule, { percent: challenge.completionPercent })}</div>
          </Card>
        </div>
      </div>
      <div className="text-[11px] text-ink/50">{t.badge}</div>
    </div>
  );
}
