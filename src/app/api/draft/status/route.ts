import { NextResponse } from "next/server";
import { getAdmin } from "@/server/supabase";
import { readSession } from "@/server/session";
import { parseStatusBody, readJson } from "@/server/requests";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const db = getAdmin();
  if (!db) return new NextResponse(null, { status: 503 });
  const { sid } = readSession(req);
  if (!sid) return new NextResponse(null, { status: 400 });
  const json = await readJson(req);
  const parsed = parseStatusBody(json?.body);
  if (!parsed.ok) return new NextResponse(null, { status: 400 });
  const { error } = await db.rpc("advance_draft_status", { p_session_id: sid, p_status: parsed.status });
  return new NextResponse(null, { status: error ? 500 : 204 });
}
