import { describe, expect, it } from "vitest";
import { builderReducer, initialState, loadState, serializeState, type BuilderAction, type BuilderState } from "@/domain/builder";
import { metaPixelSnippet, googleTagSnippet } from "@/domain/pixel-snippets";
import { shouldReportPreview } from "@/domain/analytics";
import { readLocal, writeLocal } from "@/lib/draft-sync";

const TODAY = "2026-12-30";
const run = (actions: BuilderAction[], s: BuilderState = initialState()) => actions.reduce(builderReducer, s);
const customized = () =>
  run([
    { type: "scenario", scenario: "goal" },
    { type: "template", id: "learning", today: TODAY },
    { type: "patch", patch: { title: "My own title" } },
  ]);

describe("Meta pixel never auto-collects page content", () => {
  it("turns automatic configuration off before init", () => {
    const s = metaPixelSnippet("123");
    expect(s).toContain("fbq('set','autoConfig',false,'123')");
    expect(s.indexOf("autoConfig")).toBeLessThan(s.indexOf("fbq('init'"));
  });

  it("Google tag disables enhanced conversions", () => {
    expect(googleTagSnippet("AW-1")).toContain("allow_enhanced_conversions:false");
  });
});

describe("child_preview_viewed", () => {
  it("is not reported while the preview is hidden (phones, Edit tab)", () => {
    expect(shouldReportPreview({ own: true, view: "child", visible: false, reported: false })).toBe(false);
  });

  it("is reported once the kid view of the parent's own challenge is on screen", () => {
    expect(shouldReportPreview({ own: true, view: "child", visible: true, reported: false })).toBe(true);
    expect(shouldReportPreview({ own: true, view: "child", visible: true, reported: true })).toBe(false);
    expect(shouldReportPreview({ own: false, view: "child", visible: true, reported: false })).toBe(false);
  });
});

describe("restoring edits in progress", () => {
  it("keeps a task with no weekdays selected", () => {
    let s = customized();
    const id = s.challenge!.tasks[0].id;
    s = builderReducer(s, { type: "updateTask", id, patch: { frequency: { type: "days", days: [] } } });
    expect(loadState(serializeState(s))?.challenge?.tasks[0].frequency).toEqual({ type: "days", days: [] });
  });

  it("keeps a cleared emoji", () => {
    let s = customized();
    s = builderReducer(s, { type: "patch", patch: { reward: { ...s.challenge!.reward, emoji: "" } } });
    expect(loadState(serializeState(s))?.challenge?.reward.emoji).toBe("");
  });

  it("reopens the customize step when a stored review is no longer valid (start date passed)", () => {
    const s = builderReducer(customized(), { type: "goto", step: 4 });
    expect(loadState(serializeState(s), "2027-02-01")?.step).toBe(3);
    expect(loadState(serializeState(s), TODAY)?.step).toBe(4);
  });
});

describe("going back does not lose edits", () => {
  it("picking the same template again keeps the customized challenge", () => {
    const s = builderReducer({ ...customized(), step: 2 }, { type: "template", id: "learning", today: TODAY });
    expect(s.challenge?.title).toBe("My own title");
    expect(s.step).toBe(3);
  });

  it("picking a different template replaces it", () => {
    const s = builderReducer({ ...customized(), step: 2 }, { type: "template", id: "creative", today: TODAY });
    expect(s.challenge?.templateId).toBe("creative");
  });
});

describe("blocked localStorage", () => {
  it("still returns the latest builder state within the visit", () => {
    // No window in this environment: storage access throws, like a blocked-storage browser.
    writeLocal('{"v":1}');
    expect(readLocal()).toBe('{"v":1}');
  });
});
