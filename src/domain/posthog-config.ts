import type { PostHogConfig } from "posthog-js";

const region = (host: string | undefined): "eu" | "us" => (host?.includes("eu.") ? "eu" : "us");

/**
 * Events go to /ingest on our own domain and Vercel forwards them to PostHog (see next.config.ts), so browser
 * tracking prevention and ad blockers that block posthog.com don't silently drop parents from the funnel.
 */
export function posthogProxyRewrites(host: string | undefined): { source: string; destination: string }[] {
  const r = region(host);
  return [
    { source: "/ingest/static/:path*", destination: `https://${r}-assets.i.posthog.com/static/:path*` },
    { source: "/ingest/array/:path*", destination: `https://${r}-assets.i.posthog.com/array/:path*` },
    { source: "/ingest/:path*", destination: `https://${r}.i.posthog.com/:path*` },
  ];
}

/**
 * PostHog settings. Session replay is on, but every text node and every input is masked, so recordings show
 * movement, clicks and scrolling, never what the parent typed (task names, reward, the kid's name).
 * Features that capture element text stay off even if someone enables them in project settings.
 */
export function posthogOptions(host: string | undefined, sid: string | null): Partial<PostHogConfig> {
  return {
    api_host: "/ingest",
    ui_host: `https://${region(host)}.posthog.com`,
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
