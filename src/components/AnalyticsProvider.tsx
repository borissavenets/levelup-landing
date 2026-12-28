"use client";

import { useEffect } from "react";
import posthog from "posthog-js";
import { markAnalyticsReady } from "@/lib/track";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";

let started = false;

/** Starts PostHog once with privacy-first settings: no autocapture, no session replay, our own funnel events only. */
export function AnalyticsProvider({ sid, priceId, variant }: { sid: string | null; priceId: string; variant: string }) {
  useEffect(() => {
    if (!KEY || started) return;
    started = true;
    posthog.init(KEY, {
      api_host: HOST,
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      disable_session_recording: true,
      // These can carry element text (mission titles); keep them off even if enabled in project settings.
      rageclick: false,
      capture_dead_clicks: false,
      enable_heatmaps: false,
      capture_exceptions: false,
      persistence: "localStorage+cookie",
      ...(sid ? { bootstrap: { distinctID: sid } } : {}),
    });
    posthog.register({ anonymous_session_id: sid, price_id: priceId, variant, currency: "USD", language: "en" });
    markAnalyticsReady();
  }, [sid, priceId, variant]);
  return null;
}
