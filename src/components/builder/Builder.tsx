"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { builderReducer, initialState, loadState, serializeState, type BuilderAction, type Step } from "@/domain/builder";
import { isReadyForCheckout } from "@/domain/challenge";
import { localToday, nextMonday } from "@/domain/preview";
import { getTemplate } from "@/domain/templates";
import { fetchServerDraft, flushServerDraft, readLocal, saveServerDraft, writeLocal } from "@/lib/draft-sync";
import { track } from "@/lib/track";
import { en } from "@/messages/en";
import { fill } from "@/messages/format";
import { secondaryButton } from "@/components/ui/styles";
import { PreviewPanel } from "@/components/preview/PreviewPanel";
import { Stepper } from "./Stepper";
import { StepScenario } from "./StepScenario";
import { StepPick } from "./StepPick";
import { StepCustomize } from "./StepCustomize";
import { StepReview } from "./StepReview";

const t = en.builder;

export function Builder() {
  const router = useRouter();
  const [state, dispatch] = useReducer(builderReducer, undefined, initialState);
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState<string | null>(null);
  const [pane, setPane] = useState<"edit" | "preview">("edit");
  const [leaving, setLeaving] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const lastStep = useRef<Step>(1);

  // The preview column is always visible from 1024px; below that only on the Preview tab.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Restore: localStorage first, then the server copy for this browser session, else a fresh start.
  useEffect(() => {
    const now = localToday();
    setToday(now);
    track("demo_started");
    const local = loadState(readLocal(), now);
    if (local) {
      dispatch({ type: "hydrate", state: local });
      lastStep.current = local.step;
      setLoaded(true);
      return;
    }
    let cancelled = false;
    void fetchServerDraft().then((c) => {
      if (cancelled) return;
      if (c) dispatch({ type: "restore", challenge: c });
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist every change; back up the challenge to the server (debounced; flushed on step change).
  useEffect(() => {
    if (!loaded) return;
    writeLocal(serializeState(state));
    if (state.challenge) saveServerDraft(state.challenge);
    if (state.step !== lastStep.current) {
      lastStep.current = state.step;
      void flushServerDraft();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (state.step === 4 && state.challenge) {
        track("challenge_created", {
          scenario_type: state.challenge.scenario,
          template_id: state.challenge.templateId ?? "blank",
          category: state.challenge.category,
          duration_weeks: state.challenge.durationWeeks,
          task_count: state.challenge.tasks.length,
        });
      }
    }
  }, [state, loaded]);

  const readiness = useMemo(
    () => (state.challenge && today ? isReadyForCheckout(state.challenge, today) : null),
    [state.challenge, today],
  );
  const error = readiness && !readiness.ok ? t.errors[readiness.reason] : null;

  const example = useMemo(() => (today ? getTemplate("daily-reading", nextMonday(today)) : null), [today]);
  const shown = state.challenge ?? example;

  if (!loaded || !today || !shown) {
    return <div className="mx-auto mt-24 h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-label="Loading" />;
  }

  const act = (a: BuilderAction) => dispatch(a);
  const canGo = (s: Step) => s <= 2 ? s === 1 || state.scenario !== null : s === 3 ? state.challenge !== null : Boolean(readiness?.ok);

  async function toCheckout() {
    setLeaving(true);
    await flushServerDraft();
    router.push("/checkout");
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 lg:flex-row lg:items-start lg:gap-10">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <Stepper step={state.step} canGo={canGo} onGo={(s) => act({ type: "goto", step: s })} />

        <div role="tablist" className="flex rounded-full border border-edge bg-card-solid p-1 text-xs font-semibold lg:hidden">
          {(["edit", "preview"] as const).map((p) => (
            <button key={p} role="tab" type="button" aria-selected={pane === p} onClick={() => setPane(p)}
              className={`min-h-9 flex-1 rounded-full transition ${pane === p ? "bg-gradient-to-r from-accent to-accent-2 text-[#05060d]" : "text-ink/80"}`}>
              {p === "edit" ? t.editTab : t.previewTab}
            </button>
          ))}
        </div>

        <div className={pane === "preview" ? "hidden lg:block" : ""}>
          {state.step <= 2 && state.challenge && (
            <button type="button" className={`${secondaryButton} mb-4 border-accent text-accent`} onClick={() => act({ type: "goto", step: 3 })}>
              {fill(t.resume, { title: state.challenge.title.trim() || "…" })}
            </button>
          )}
          {state.step === 1 && (
            <StepScenario selected={state.scenario} onPick={(scenario) => {
              track("scenario_selected", { scenario_type: scenario });
              act({ type: "scenario", scenario });
            }} />
          )}
          {state.step === 2 && state.scenario && (
            <StepPick
              scenario={state.scenario}
              initialWish={state.wish}
              onTemplate={(id) => {
                track("template_selected", { template_id: id, category: id === "blank" ? "personal" : getTemplate(id, today).category });
                act({ type: "template", id, today });
              }}
              onWish={(wish, customTitle, focus) => {
                track("reward_selected", { wish_type: wish });
                act({ type: "wish", wish, customTitle, focus, today });
              }}
            />
          )}
          {state.step === 3 && state.challenge && (
            <StepCustomize
              challenge={state.challenge}
              childName={state.childName}
              today={today}
              error={error}
              onPatch={(patch) => act({ type: "patch", patch })}
              onAddTask={() => {
                act({ type: "addTask", id: `task-${Date.now().toString(36)}` });
                track("task_added", { task_count: state.challenge!.tasks.length + 1 });
              }}
              onTask={(id, patch) => act({ type: "updateTask", id, patch })}
              onRemoveTask={(id) => act({ type: "removeTask", id })}
              onChildName={(value) => act({ type: "childName", value })}
              onNext={() => act({ type: "goto", step: 4 })}
            />
          )}
          {state.step === 4 && state.challenge && (
            <StepReview challenge={state.challenge} error={error} busy={leaving || !readiness?.ok} onContinue={toCheckout} onEdit={() => act({ type: "goto", step: 3 })} />
          )}
          {state.step >= 2 && state.step < 4 && (
            <button type="button" className="mt-4 text-sm text-ink/60" onClick={() => act({ type: "goto", step: (state.step - 1) as Step })}>
              ← {t.back}
            </button>
          )}
        </div>
      </div>

      <aside className={`lg:sticky lg:top-6 lg:block lg:w-[380px] lg:shrink-0 ${pane === "edit" ? "hidden" : ""}`}>
        {!state.challenge && <p className="mb-3 text-center text-xs text-ink/60">{t.exampleNote}</p>}
        <PreviewPanel
          challenge={shown}
          childName={state.challenge ? state.childName : ""}
          own={Boolean(state.challenge)}
          visible={desktop || pane === "preview"}
        />
      </aside>
    </div>
  );
}
