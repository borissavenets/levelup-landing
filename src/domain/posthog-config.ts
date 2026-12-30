import type { PostHogConfig } from "posthog-js";

/**
 * PostHog settings. Session replay is on, but every text node and every input is masked, so recordings show
 * movement, clicks and scrolling, never what the parent typed (task names, reward, the kid's name).
 * Features that capture element text stay off even if someone enables them in project settings.
 */
export function posthogOptions(host: string, sid: string | null): Partial<PostHogConfig> {
  return {
    api_host: host,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    rageclick: false,
    capture_dead_clicks: false,
    enable_heatmaps: false,
    capture_exceptions: false,
    disable_session_recording: false,
    session_recording: { maskAllInputs: true, maskTextSelector: "*" },
    persistence: "localStorage+cookie",
    ...(sid ? { bootstrap: { distinctID: sid } } : {}),
  };
}
