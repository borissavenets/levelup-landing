// Funnel events. Only allow-listed, non-personal properties ever leave the browser:
// no challenge titles, goals, task texts, reward names, child names or emails.

export type EventName =
  | "landing_view"
  | "demo_started"
  | "scenario_selected"
  | "template_selected"
  | "reward_selected"
  | "task_added"
  | "challenge_created"
  | "child_preview_viewed"
  | "checkout_viewed"
  | "checkout_started"
  | "waitlist_joined"
  | "section_viewed";

export const ALLOWED_PROPS = [
  "scenario_type",
  "template_id",
  "category",
  "duration_weeks",
  "task_count",
  "wish_type",
  "price_id",
  "variant",
  "section",
  "currency",
  "language",
] as const;

const MAX_STRING = 40;

/** `child_preview_viewed` means the parent actually saw the kid view of their own challenge, once. */
export function shouldReportPreview(p: { own: boolean; view: "child" | "parent"; visible: boolean; reported: boolean }): boolean {
  return p.own && p.view === "child" && p.visible && !p.reported;
}

export function sanitizeProps(p: Record<string, unknown>): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const key of ALLOWED_PROPS) {
    const v = p[key];
    if (typeof v === "string") out[key] = v.slice(0, MAX_STRING);
    else if ((typeof v === "number" && Number.isFinite(v)) || typeof v === "boolean") out[key] = v;
  }
  return out;
}
