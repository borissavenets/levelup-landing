"use client";

import { ChallengeSchema, type Challenge } from "@/domain/challenge";
import { STORAGE_KEY } from "@/domain/builder";
import type { ClientDraftStatus } from "@/server/requests";

// Browser side of draft persistence. localStorage is the source of truth for the builder;
// the server copy is a best-effort backup (and what we analyse later). Failures never reach the user.

// In-memory copy for browsers that block storage: it survives client-side navigation (builder → checkout).
let memory: string | null = null;

export function readLocal(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? memory;
  } catch {
    return memory;
  }
}

export function writeLocal(value: string): void {
  memory = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Private mode or storage full: the in-memory copy carries this visit.
  }
}

export async function fetchServerDraft(): Promise<Challenge | null> {
  try {
    const res = await fetch("/api/draft", { cache: "no-store" });
    if (!res.ok) return null;
    const parsed = ChallengeSchema.safeParse((await res.json())?.challenge);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

let pending: Challenge | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

async function send(c: Challenge): Promise<void> {
  // Only complete challenges are stored; the server rejects anything else anyway.
  if (!ChallengeSchema.safeParse(c).success) return;
  try {
    await fetch("/api/draft", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ challenge: c }),
      keepalive: true,
    });
  } catch {
    // Offline or server down: localStorage still has it.
  }
}

/** Debounced (2 s) backup of the challenge. Takes only the challenge, so the child's name can't be sent. */
export function saveServerDraft(c: Challenge): void {
  pending = c;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void flushServerDraft(), 2000);
}

export async function flushServerDraft(): Promise<void> {
  if (timer) clearTimeout(timer);
  timer = null;
  const c = pending;
  pending = null;
  if (c) await send(c);
}

export async function postStatus(status: ClientDraftStatus): Promise<void> {
  try {
    await fetch("/api/draft/status", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
      keepalive: true,
    });
  } catch {
    // Analytics-only signal; ignore.
  }
}
