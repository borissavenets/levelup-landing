"use client";

import posthog from "posthog-js";
import { sanitizeProps, type EventName } from "@/domain/analytics";

const ENABLED = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
let ready = false;
// Events fired before PostHog starts (effects order) wait here instead of being lost.
const queue: [EventName, Record<string, string | number | boolean>][] = [];

export function markAnalyticsReady() {
  ready = true;
  for (const [event, props] of queue.splice(0)) posthog.capture(event, props);
}

/** Sends a funnel event; a no-op without a PostHog key. Properties always pass the allow-list. */
export function track(event: EventName, props: Record<string, unknown> = {}): void {
  if (!ENABLED) return;
  const clean = sanitizeProps(props);
  if (ready) posthog.capture(event, clean);
  else if (queue.length < 20) queue.push([event, clean]);
}
