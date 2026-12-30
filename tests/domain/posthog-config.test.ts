import { describe, expect, it } from "vitest";
import { posthogOptions, posthogProxyRewrites } from "@/domain/posthog-config";
import { sanitizeProps } from "@/domain/analytics";

describe("proxy through our own domain", () => {
  it("sends events to /ingest and links the PostHog UI of the account's region", () => {
    const o = posthogOptions("https://eu.i.posthog.com", "sid-1");
    expect(o.api_host).toBe("/ingest");
    expect(o.ui_host).toBe("https://eu.posthog.com");
  });

  it("maps each region to its ingest and asset hosts", () => {
    expect(posthogProxyRewrites("https://eu.i.posthog.com")).toEqual([
      { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://eu-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
    ]);
    expect(posthogProxyRewrites("https://us.i.posthog.com")[2].destination).toBe("https://us.i.posthog.com/:path*");
    expect(posthogProxyRewrites(undefined)[0].destination).toBe("https://us-assets.i.posthog.com/static/:path*");
  });
});

describe("posthogOptions", () => {
  const o = posthogOptions("https://eu.i.posthog.com", "sid-1");

  it("records sessions with every text and input masked", () => {
    expect(o.disable_session_recording).toBe(false);
    expect(o.session_recording).toMatchObject({ maskAllInputs: true, maskTextSelector: "*" });
  });

  it("keeps automatic text-carrying capture off", () => {
    expect(o).toMatchObject({ autocapture: false, rageclick: false, capture_dead_clicks: false, enable_heatmaps: false });
  });

  it("bootstraps the anonymous id when there is one", () => {
    expect(o.bootstrap).toEqual({ distinctID: "sid-1" });
    expect(posthogOptions("https://eu.i.posthog.com", null).bootstrap).toBeUndefined();
  });
});

describe("section_viewed", () => {
  it("allows the section id as a property", () => {
    expect(sanitizeProps({ section: "how-it-works" })).toEqual({ section: "how-it-works" });
  });
});
