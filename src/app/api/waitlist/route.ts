import { NextResponse } from "next/server";
import { getAdmin } from "@/server/supabase";
import { readSession } from "@/server/session";
import { parseWaitlistBody, readJson } from "@/server/requests";

export const runtime = "nodejs";

const empty = (status: number) => new NextResponse(null, { status });

export async function POST(req: Request) {
  const db = getAdmin();
  if (!db) return empty(503);
  const session = readSession(req);
  if (!session.sid) return empty(400);
  const json = await readJson(req);
  if (json?.tooLarge) return empty(413);
  const parsed = parseWaitlistBody(json?.body);
  // Bots get the same answer as people, so the honeypot isn't revealed.
  if (!parsed.ok) return empty(parsed.reason === "bot" ? 204 : 400);

  const { data: draft } = await db.from("challenge_drafts").select("id").eq("session_id", session.sid).maybeSingle();
  await db.rpc("advance_draft_status", { p_session_id: session.sid, p_status: "waitlisted" });
  const { error } = await db.rpc("join_waitlist", {
    p_email: parsed.email,
    p_draft_id: draft?.id ?? null,
    p_session_id: session.sid,
    p_price_id: session.priceId,
    p_utm: session.utm,
    p_country: session.country,
    p_variant: session.variant,
  });
  return empty(error ? 500 : 204);
}
