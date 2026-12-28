"use client";

import { useState } from "react";
import { FOCUS_AREAS, TEMPLATE_IDS, WISH_TYPES, templateInfo, wishInfo, type FocusArea, type TemplateId, type WishType } from "@/domain/templates";
import { en } from "@/messages/en";
import { input, primaryButton } from "@/components/ui/styles";

const t = en.builder.pick;

const card = "flex flex-col gap-1 rounded-[14px] border bg-card p-3 text-left transition hover:border-accent";

export function StepPick({
  scenario,
  initialWish,
  onTemplate,
  onWish,
}: {
  scenario: "goal" | "wish";
  initialWish: { type: WishType; customTitle: string | null } | null;
  onTemplate: (id: TemplateId | "blank") => void;
  onWish: (wish: WishType, customTitle: string | null, focus: FocusArea) => void;
}) {
  const [wish, setWish] = useState<WishType | null>(initialWish?.type ?? null);
  const [custom, setCustom] = useState(initialWish?.customTitle ?? "");
  const [focus, setFocus] = useState<FocusArea | null>(null);

  if (scenario === "goal") {
    return (
      <section className="flex flex-col gap-4">
        <div>
          <h1 className="font-display text-xl font-extrabold">{t.goalTitle}</h1>
          <p className="mt-1 text-sm text-ink/70">{t.goalSubtitle}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {TEMPLATE_IDS.map((id) => {
            const info = templateInfo(id);
            return (
              <button key={id} type="button" onClick={() => onTemplate(id)} className={`${card} border-edge`}>
                <span className="text-2xl" aria-hidden="true">{info.emoji}</span>
                <span className="font-display text-sm font-extrabold">{info.title}</span>
                <span className="text-xs text-ink/70">{info.goal}</span>
              </button>
            );
          })}
          <button type="button" onClick={() => onTemplate("blank")} className={`${card} border-dashed border-edge`}>
            <span className="text-2xl" aria-hidden="true">✏️</span>
            <span className="font-display text-sm font-extrabold">{t.blank.title}</span>
            <span className="text-xs text-ink/70">{t.blank.text}</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-xl font-extrabold">{t.wishTitle}</h1>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {WISH_TYPES.map((w) => {
            const info = wishInfo(w);
            const active = wish === w;
            return (
              <button
                key={w}
                type="button"
                aria-pressed={active}
                onClick={() => setWish(w)}
                className={`${card} min-h-20 items-center justify-center text-center ${active ? "border-accent" : "border-edge"}`}
              >
                <span className="text-2xl" aria-hidden="true">{info.emoji}</span>
                <span className="text-xs font-semibold">{w === "other" ? t.wishOther : info.title}</span>
              </button>
            );
          })}
        </div>
        {wish === "other" && (
          <input
            className={input}
            value={custom}
            maxLength={60}
            onChange={(e) => setCustom(e.target.value)}
            placeholder={t.wishOtherPlaceholder}
            aria-label={t.wishOtherPlaceholder}
          />
        )}
      </div>

      {wish && (
        <div className="flex flex-col gap-3">
          <h2 className="font-display text-base font-extrabold">{t.focusTitle}</h2>
          <div className="flex flex-wrap gap-2">
            {FOCUS_AREAS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={focus === f}
                onClick={() => setFocus(f)}
                className={`min-h-10 rounded-full border px-3 text-sm transition ${focus === f ? "border-accent bg-accent/10 text-accent" : "border-edge bg-card-solid"}`}
              >
                {t.focus[f]}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        className={primaryButton}
        disabled={!wish || !focus}
        onClick={() => wish && focus && onWish(wish, wish === "other" ? custom.trim() || null : null, focus)}
      >
        {t.build}
      </button>
    </section>
  );
}
