"use client";

import { useState, type ReactNode } from "react";
import { CATEGORIES, REWARD_KINDS, type Challenge, type Task } from "@/domain/challenge";
import { MAX_TASKS, CHILD_NAME_MAX } from "@/domain/builder";
import { en } from "@/messages/en";
import { fill } from "@/messages/format";
import { emojiInput, input, label, primaryButton, secondaryButton } from "@/components/ui/styles";
import { TaskEditor } from "./TaskEditor";

const t = en.builder.customize;

function Field({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={label}>{title}</span>
      {children}
      {hint && <span className="text-[11px] text-ink/50">{hint}</span>}
    </label>
  );
}

export function StepCustomize({
  challenge,
  childName,
  today,
  error,
  onPatch,
  onAddTask,
  onTask,
  onRemoveTask,
  onChildName,
  onNext,
}: {
  challenge: Challenge;
  childName: string;
  today: string;
  error: string | null;
  onPatch: (patch: Partial<Omit<Challenge, "tasks" | "version">>) => void;
  onAddTask: () => void;
  onTask: (id: string, patch: Partial<Omit<Task, "id">>) => void;
  onRemoveTask: (id: string) => void;
  onChildName: (v: string) => void;
  onNext: () => void;
}) {
  const [advanced, setAdvanced] = useState(false);
  return (
    <section className="flex flex-col gap-5">
      <h1 className="font-display text-xl font-extrabold">{t.title}</h1>

      <Field title={t.name}>
        <input className={input} value={challenge.title} maxLength={60} onChange={(e) => onPatch({ title: e.target.value })} />
      </Field>

      <Field title={t.goal}>
        <textarea className={`${input} min-h-20`} value={challenge.goal} maxLength={200} placeholder={t.goalPlaceholder}
          onChange={(e) => onPatch({ goal: e.target.value })} />
      </Field>

      <Field title={t.category}>
        <select className={input} value={challenge.category} onChange={(e) => onPatch({ category: e.target.value as Challenge["category"] })}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{en.categories[c]}</option>
          ))}
        </select>
      </Field>

      <div className="flex flex-col gap-2">
        <span className={label}>{t.tasks}</span>
        <span className="text-[11px] text-ink/50">{t.tasksHint}</span>
        <ul className="flex flex-col gap-2">
          {challenge.tasks.map((task) => (
            <TaskEditor key={task.id} task={task} advanced={advanced} onChange={(p) => onTask(task.id, p)} onRemove={() => onRemoveTask(task.id)} />
          ))}
        </ul>
        {challenge.tasks.length < MAX_TASKS && (
          <button type="button" className={secondaryButton} onClick={onAddTask}>{t.addTask}</button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field title={t.duration}>
          <select className={input} value={challenge.durationWeeks} onChange={(e) => onPatch({ durationWeeks: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n === 1 ? t.weekOption : fill(t.weeksOption, { n })}</option>
            ))}
          </select>
        </Field>
        <Field title={t.startDate}>
          <input type="date" className={input} value={challenge.startDate} min={today}
            onChange={(e) => e.target.value && onPatch({ startDate: e.target.value })} />
        </Field>
      </div>

      <div className="flex flex-col gap-2">
        <span className={label}>{t.reward}</span>
        <div className="flex gap-2">
          <input className={emojiInput} value={challenge.reward.emoji} maxLength={4} aria-label={t.emoji}
            onChange={(e) => onPatch({ reward: { ...challenge.reward, emoji: e.target.value } })} />
          <input className={input} value={challenge.reward.title} maxLength={60} aria-label={t.rewardTitle} placeholder={t.rewardTitle}
            onChange={(e) => onPatch({ reward: { ...challenge.reward, title: e.target.value } })} />
        </div>
        <select className={input} aria-label={t.rewardKind} value={challenge.reward.kind}
          onChange={(e) => onPatch({ reward: { ...challenge.reward, kind: e.target.value as Challenge["reward"]["kind"] } })}>
          {REWARD_KINDS.map((k) => (
            <option key={k} value={k}>{en.rewardKinds[k]}</option>
          ))}
        </select>
      </div>

      <Field title={t.completion} hint={fill(t.completionHint, { percent: challenge.completionPercent })}>
        <input type="range" min={50} max={100} step={10} value={challenge.completionPercent} className="accent-[var(--color-accent)]"
          onChange={(e) => onPatch({ completionPercent: Number(e.target.value) })} />
      </Field>

      <Field title={t.childName} hint={t.childNameHint}>
        <input className={input} value={childName} maxLength={CHILD_NAME_MAX} autoComplete="off" onChange={(e) => onChildName(e.target.value)} />
      </Field>

      <button type="button" className="self-start text-sm font-semibold text-accent" onClick={() => setAdvanced((a) => !a)} aria-expanded={advanced}>
        {advanced ? t.advancedHide : t.advancedShow}
      </button>
      {advanced && (
        <Field title={t.notes}>
          <textarea className={`${input} min-h-20`} value={challenge.parentNotes} maxLength={300} placeholder={t.notesPlaceholder}
            onChange={(e) => onPatch({ parentNotes: e.target.value })} />
        </Field>
      )}

      <div className="flex flex-col gap-2">
        {error && <p role="alert" className="text-sm text-warning">{error}</p>}
        <button type="button" className={primaryButton} disabled={Boolean(error)} onClick={onNext}>{t.continue}</button>
      </div>
    </section>
  );
}
