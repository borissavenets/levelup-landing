"use client";

import { useEffect } from "react";
import posthog from "posthog-js";
import { markAnalyticsReady } from "@/lib/track";
import { posthogOptions } from "@/domain/posthog-config";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

let started = false;

/** Starts PostHog once: our own funnel events plus fully masked session replay (see posthogOptions). */
export function AnalyticsProvider({ sid, priceId, variant }: { sid: string | null; priceId: string; variant: string }) {
  useEffect(() => {
    if (!KEY || started) return;
    started = true;
    posthog.init(KEY, posthogOptions(HOST, sid));
    posthog.register({ anonymous_session_id: sid, price_id: priceId, variant, currency: "USD", language: "en" });
    markAnalyticsReady();
  }, [sid, priceId, variant]);
  return null;
}
