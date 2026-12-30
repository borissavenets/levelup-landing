import { describe, expect, it } from "vitest";
import { posthogOptions } from "@/domain/posthog-config";
import { sanitizeProps } from "@/domain/analytics";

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
