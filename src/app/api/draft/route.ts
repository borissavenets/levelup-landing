import { NextResponse } from "next/server";
import { getAdmin } from "@/server/supabase";
import { readSession } from "@/server/session";
import { parseDraftBody, readJson } from "@/server/requests";
import { ChallengeSchema } from "@/domain/challenge";

export const runtime = "nodejs";

const empty = (status: number) => new NextResponse(null, { status });

export async function GET(req: Request) {
  const db = getAdmin();
  if (!db) return empty(503);
  const { sid } = readSession(req);
  if (!sid) return empty(400);
  const { data, error } = await db.from("challenge_drafts").select("challenge").eq("session_id", sid).maybeSingle();
  if (error) return empty(500);
  const parsed = ChallengeSchema.safeParse(data?.challenge);
  if (!parsed.success) return empty(404);
  return NextResponse.json({ challenge: parsed.data });
}

export async function PUT(req: Request) {
  const db = getAdmin();
  if (!db) return empty(503);
  const session = readSession(req);
  if (!session.sid) return empty(400);
  const json = await readJson(req);
  if (json?.tooLarge) return empty(413);
  const parsed = parseDraftBody(json?.body);
  if (!parsed.ok) return empty(400);
  const c = parsed.challenge;
  const { error } = await db.from("challenge_drafts").upsert(
    {
      session_id: session.sid,
      challenge: c,
      scenario: c.scenario,
      template_id: c.templateId,
      price_id: session.priceId,
      variant: session.variant,
      utm: session.utm,
      country: session.country,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "session_id" },
  );
  return empty(error ? 500 : 204);
}
