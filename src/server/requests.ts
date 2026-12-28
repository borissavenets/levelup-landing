import { z } from "zod";
import { ChallengeSchema, type Challenge } from "@/domain/challenge";

// Pure request validation for the API routes (no server-only imports, so it is unit-tested directly).

export const MAX_BODY_BYTES = 20_000;

export function parseDraftBody(body: unknown): { ok: true; challenge: Challenge } | { ok: false } {
  const r = z.object({ challenge: ChallengeSchema }).safeParse(body);
  return r.success ? { ok: true, challenge: r.data.challenge } : { ok: false };
}

/** Statuses the browser may report; `waitlisted` is set only by the waitlist route. */
export type ClientDraftStatus = "checkout_viewed" | "checkout_started";

export function parseStatusBody(body: unknown): { ok: true; status: ClientDraftStatus } | { ok: false } {
  const r = z.object({ status: z.enum(["checkout_viewed", "checkout_started"]) }).safeParse(body);
  return r.success ? { ok: true, status: r.data.status } : { ok: false };
}

const WaitlistBody = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  consent: z.literal(true),
  website: z.string().optional(),
});

export function parseWaitlistBody(body: unknown): { ok: true; email: string } | { ok: false; reason: "invalid" | "bot" } {
  if (body && typeof body === "object" && typeof (body as { website?: unknown }).website === "string" && (body as { website: string }).website !== "") {
    return { ok: false, reason: "bot" };
  }
  const r = WaitlistBody.safeParse(body);
  return r.success ? { ok: true, email: r.data.email } : { ok: false, reason: "invalid" };
}

/** Reads a JSON body capped at MAX_BODY_BYTES; null on oversize or bad JSON (`tooLarge` tells which). */
export async function readJson(req: Request): Promise<{ body: unknown; tooLarge: boolean } | null> {
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) return { body: null, tooLarge: true };
  try {
    return { body: JSON.parse(text), tooLarge: false };
  } catch {
    return null;
  }
}
