import { z } from "zod";
import { CATEGORIES, REWARD_KINDS, isReadyForCheckout, type Challenge, type Task } from "./challenge";
import { nextMonday } from "./preview";
import {
  WISH_TYPES,
  blankChallenge,
  buildWishChallenge,
  getTemplate,
  type FocusArea,
  type TemplateId,
  type WishType,
} from "./templates";

export type Step = 1 | 2 | 3 | 4;

export interface BuilderState {
  version: 1;
  step: Step;
  scenario: "goal" | "wish" | null;
  wish: { type: WishType; customTitle: string | null } | null;
  // While editing, the challenge may be temporarily incomplete (no tasks, empty title); checkout validates it strictly.
  challenge: Challenge | null;
  childName: string;
}

export type BuilderAction =
  | { type: "scenario"; scenario: "goal" | "wish" }
  | { type: "template"; id: TemplateId | "blank"; today: string }
  | { type: "wish"; wish: WishType; customTitle: string | null; focus: FocusArea; today: string }
  | { type: "patch"; patch: Partial<Omit<Challenge, "tasks" | "version">> }
  | { type: "addTask"; id: string }
  | { type: "updateTask"; id: string; patch: Partial<Omit<Task, "id">> }
  | { type: "removeTask"; id: string }
  | { type: "childName"; value: string }
  | { type: "goto"; step: Step }
  | { type: "restore"; challenge: Challenge }
  | { type: "hydrate"; state: BuilderState };

export const MAX_TASKS = 10;
export const CHILD_NAME_MAX = 20;
export const STORAGE_KEY = "lu_builder_v1";

export function initialState(): BuilderState {
  return { version: 1, step: 1, scenario: null, wish: null, challenge: null, childName: "" };
}

function withChallenge(s: BuilderState, f: (c: Challenge) => Challenge): BuilderState {
  return s.challenge ? { ...s, challenge: f(s.challenge) } : s;
}

export function builderReducer(s: BuilderState, a: BuilderAction): BuilderState {
  switch (a.type) {
    case "scenario":
      if (a.scenario === s.scenario) return { ...s, step: 2 };
      return { ...s, scenario: a.scenario, wish: null, challenge: null, step: 2 };
    case "template": {
      // Going back and tapping the same template again keeps the parent's edits.
      const current = s.challenge && s.challenge.scenario === "goal" ? s.challenge.templateId ?? "blank" : null;
      if (current === a.id) return { ...s, step: 3 };
      const start = nextMonday(a.today);
      const challenge = a.id === "blank" ? blankChallenge(start) : getTemplate(a.id, start);
      return { ...s, scenario: "goal", wish: null, challenge, step: 3 };
    }
    case "wish":
      return {
        ...s,
        scenario: "wish",
        wish: { type: a.wish, customTitle: a.customTitle },
        challenge: buildWishChallenge(a.wish, a.customTitle, a.focus, nextMonday(a.today)),
        step: 3,
      };
    case "patch":
      return withChallenge(s, (c) => ({ ...c, ...a.patch }));
    case "addTask":
      return withChallenge(s, (c) =>
        c.tasks.length >= MAX_TASKS
          ? c
          : { ...c, tasks: [...c.tasks, { id: a.id, title: "New task", emoji: "⭐", frequency: { type: "daily" }, xp: 10, coins: 5 }] },
      );
    case "updateTask":
      return withChallenge(s, (c) => ({ ...c, tasks: c.tasks.map((t) => (t.id === a.id ? { ...t, ...a.patch } : t)) }));
    case "removeTask":
      return withChallenge(s, (c) => ({ ...c, tasks: c.tasks.filter((t) => t.id !== a.id) }));
    case "childName":
      return { ...s, childName: a.value.slice(0, CHILD_NAME_MAX) };
    case "goto":
      if (a.step >= 3 && !s.challenge) return s;
      if (a.step === 2 && !s.scenario) return s;
      return { ...s, step: a.step };
    case "restore":
      return { ...s, scenario: a.challenge.scenario, challenge: a.challenge, step: 3 };
    case "hydrate":
      return a.state;
  }
}

// Lenient shape for what's stored mid-edit: same structure as Challenge, but texts may be empty and tasks may be none.
const DraftChallengeSchema = z.object({
  version: z.literal(1),
  scenario: z.enum(["goal", "wish"]),
  templateId: z.string().max(40).nullable(),
  category: z.enum(CATEGORIES),
  title: z.string().max(60),
  goal: z.string().max(200),
  durationWeeks: z.number().int().min(1).max(8),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tasks: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        title: z.string().max(50),
        emoji: z.string().max(16),
        // Mid-edit a "some days" task may have every day unticked; checkout still requires at least one.
        frequency: z.discriminatedUnion("type", [
          z.object({ type: z.literal("daily") }),
          z.object({ type: z.literal("days"), days: z.array(z.number().int().min(1).max(7)).max(7) }),
          z.object({ type: z.literal("perWeek"), times: z.number().int().min(1).max(7) }),
        ]),
        xp: z.number().int().min(0).max(100),
        coins: z.number().int().min(0).max(100),
      }),
    )
    .max(MAX_TASKS),
  reward: z.object({ kind: z.enum(REWARD_KINDS), title: z.string().max(60), emoji: z.string().max(16) }),
  completionPercent: z.number().int().min(50).max(100),
  parentNotes: z.string().max(300),
});

const StateSchema = z.object({
  version: z.literal(1),
  step: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  scenario: z.enum(["goal", "wish"]).nullable(),
  wish: z.object({ type: z.enum(WISH_TYPES), customTitle: z.string().max(60).nullable() }).nullable(),
  challenge: DraftChallengeSchema.nullable(),
  childName: z.string().max(CHILD_NAME_MAX),
});

/**
 * Restores the builder from localStorage; null for anything missing, corrupt, outdated or inconsistent.
 * With `today`, a stored review step that can no longer go to checkout (e.g. the start date passed) reopens step 3.
 */
export function loadState(raw: string | null, today?: string): BuilderState | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  const r = StateSchema.safeParse(data);
  if (!r.success) return null;
  const s = r.data as BuilderState;
  if (s.step >= 3 && !s.challenge) return { ...s, step: s.scenario ? 2 : 1 };
  if (s.step === 4 && today && !isReadyForCheckout(s.challenge, today).ok) return { ...s, step: 3 };
  return s;
}

export function serializeState(s: BuilderState): string {
  return JSON.stringify(s);
}
