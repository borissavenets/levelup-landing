import { z } from "zod";

// One shape for both entry points (goal-first and wish-first); later it becomes the app's challenge on activation.

export const CATEGORIES = ["health", "learning", "independence", "creativity", "personal"] as const;
export const REWARD_KINDS = ["item", "experience", "privilege"] as const;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const weekday = z.number().int().min(1).max(7);

export const FrequencySchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("daily") }),
  z.object({
    type: z.literal("days"),
    days: z.array(weekday).min(1).max(7).refine((d) => new Set(d).size === d.length, "repeated weekday"),
  }),
  z.object({ type: z.literal("perWeek"), times: z.number().int().min(1).max(7) }),
]);

export const TaskSchema = z.object({
  id: z.string().min(1).max(40),
  title: z.string().trim().min(1).max(50),
  emoji: z.string().min(1).max(16),
  frequency: FrequencySchema,
  xp: z.number().int().min(0).max(100),
  coins: z.number().int().min(0).max(100),
});

export const ChallengeSchema = z.object({
  version: z.literal(1),
  scenario: z.enum(["goal", "wish"]),
  templateId: z.string().max(40).nullable(),
  category: z.enum(CATEGORIES),
  title: z.string().trim().min(1).max(60),
  goal: z.string().max(200),
  durationWeeks: z.number().int().min(1).max(8),
  startDate: isoDate,
  tasks: z.array(TaskSchema).min(1).max(10),
  reward: z.object({
    kind: z.enum(REWARD_KINDS),
    title: z.string().trim().min(1).max(60),
    emoji: z.string().min(1).max(16),
  }),
  completionPercent: z.number().int().min(50).max(100),
  parentNotes: z.string().max(300),
});

export type Frequency = z.infer<typeof FrequencySchema>;
export type Task = z.infer<typeof TaskSchema>;
export type Challenge = z.infer<typeof ChallengeSchema>;
export type Category = (typeof CATEGORIES)[number];
export type RewardKind = (typeof REWARD_KINDS)[number];

export type CheckoutReadiness = { ok: true } | { ok: false; reason: "invalid" | "start_in_past" };

/** Whether the parent may leave the builder: a valid challenge that doesn't start before `today` (YYYY-MM-DD). */
export function isReadyForCheckout(c: unknown, today: string): CheckoutReadiness {
  const parsed = ChallengeSchema.safeParse(c);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  if (parsed.data.startDate < today) return { ok: false, reason: "start_in_past" };
  return { ok: true };
}
