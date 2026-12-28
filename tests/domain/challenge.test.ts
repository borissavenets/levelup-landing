import { describe, expect, it } from "vitest";
import { ChallengeSchema, isReadyForCheckout } from "@/domain/challenge";
import { makeChallenge } from "./fixtures";

describe("ChallengeSchema", () => {
  it("accepts a valid challenge", () => {
    expect(ChallengeSchema.safeParse(makeChallenge()).success).toBe(true);
  });

  it.each([
    ["no tasks", { tasks: [] }],
    ["empty title", { title: "" }],
    ["9 weeks", { durationWeeks: 9 }],
    ["completion below 50%", { completionPercent: 40 }],
  ])("rejects %s", (_name, over) => {
    expect(ChallengeSchema.safeParse(makeChallenge(over as never)).success).toBe(false);
  });

  it("rejects a 'some days' task with no days", () => {
    const c = makeChallenge();
    c.tasks[1] = { ...c.tasks[1], frequency: { type: "days", days: [] } };
    expect(ChallengeSchema.safeParse(c).success).toBe(false);
  });

  it("rejects repeated weekdays", () => {
    const c = makeChallenge();
    c.tasks[1] = { ...c.tasks[1], frequency: { type: "days", days: [1, 1] } };
    expect(ChallengeSchema.safeParse(c).success).toBe(false);
  });

  it("strips unknown fields such as a child's name", () => {
    const parsed = ChallengeSchema.parse({ ...makeChallenge(), childName: "Max" });
    expect(parsed).not.toHaveProperty("childName");
  });
});

describe("isReadyForCheckout", () => {
  it("blocks a start date in the past", () => {
    expect(isReadyForCheckout(makeChallenge({ startDate: "2027-01-03" }), "2027-01-04")).toEqual({ ok: false, reason: "start_in_past" });
  });

  it("allows starting today", () => {
    expect(isReadyForCheckout(makeChallenge({ startDate: "2027-01-03" }), "2027-01-03")).toEqual({ ok: true });
  });

  it("reports an invalid challenge", () => {
    expect(isReadyForCheckout({}, "2027-01-03")).toEqual({ ok: false, reason: "invalid" });
  });

  it("reports a challenge with no tasks as invalid", () => {
    expect(isReadyForCheckout(makeChallenge({ tasks: [] }), "2027-01-03")).toEqual({ ok: false, reason: "invalid" });
  });
});
