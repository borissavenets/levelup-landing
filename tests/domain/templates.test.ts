import { describe, expect, it } from "vitest";
import { ChallengeSchema } from "@/domain/challenge";
import { FOCUS_AREAS, TEMPLATE_IDS, WISH_TYPES, blankChallenge, buildWishChallenge, getTemplate, wishInfo } from "@/domain/templates";

describe("templates", () => {
  it.each(TEMPLATE_IDS)("%s is a valid goal-first challenge with 3–5 tasks", (id) => {
    const c = getTemplate(id, "2027-01-04");
    expect(ChallengeSchema.parse(c)).toEqual(c);
    expect(c.tasks.length).toBeGreaterThanOrEqual(3);
    expect(c.tasks.length).toBeLessThanOrEqual(5);
    expect(c.scenario).toBe("goal");
    expect(c.templateId).toBe(id);
    expect(c.startDate).toBe("2027-01-04");
  });

  it("returns a fresh copy each time", () => {
    const a = getTemplate("learning", "2027-01-04");
    a.tasks[0].title = "changed";
    expect(getTemplate("learning", "2027-01-04").tasks[0].title).not.toBe("changed");
  });

  it("blank challenge is valid and starts with one task", () => {
    const c = blankChallenge("2027-01-04");
    expect(ChallengeSchema.safeParse(c).success).toBe(true);
    expect(c.templateId).toBeNull();
    expect(c.category).toBe("personal");
    expect(c.tasks).toHaveLength(1);
  });

  it("lists every wish type and focus area", () => {
    expect(WISH_TYPES).toEqual(["bicycle", "lego", "video-game", "family-trip", "experience", "other"]);
    expect(FOCUS_AREAS).toEqual(["reading", "activity", "chores", "school", "creativity"]);
  });
});

describe("buildWishChallenge", () => {
  it("turns a wish into the reward and takes tasks from the focus template", () => {
    const c = buildWishChallenge("bicycle", null, "reading", "2027-01-04");
    expect(c.scenario).toBe("wish");
    expect(c.templateId).toBe("save-for-wish");
    expect(c.category).toBe("personal");
    expect(c.reward.kind).toBe("item");
    expect(c.reward.title).toBe(wishInfo("bicycle").title);
    expect(c.title).toBe("Earn a new bicycle");
    expect(buildWishChallenge("lego", null, "reading", "2027-01-04").title).toBe("Earn a LEGO set");
    expect(buildWishChallenge("other", "Trip to the zoo", "reading", "2027-01-04").title).toBe("Earn: Trip to the zoo");
    expect(c.tasks.map((t) => t.title)).toEqual(getTemplate("daily-reading", "2027-01-04").tasks.map((t) => t.title));
    expect(ChallengeSchema.safeParse(c).success).toBe(true);
  });

  it("uses experience rewards for trips", () => {
    expect(buildWishChallenge("family-trip", null, "chores", "2027-01-04").reward.kind).toBe("experience");
  });

  it("uses the parent's own title for 'other'", () => {
    expect(buildWishChallenge("other", "Trip to the zoo", "activity", "2027-01-04").reward.title).toBe("Trip to the zoo");
  });

  it("falls back to a generic title when 'other' has no text", () => {
    const c = buildWishChallenge("other", "   ", "activity", "2027-01-04");
    expect(c.reward.title.length).toBeGreaterThan(0);
    expect(ChallengeSchema.safeParse(c).success).toBe(true);
  });

  it("keeps the title within 60 characters", () => {
    const c = buildWishChallenge("other", "x".repeat(80), "school", "2027-01-04");
    expect(c.title.length).toBeLessThanOrEqual(60);
    expect(ChallengeSchema.safeParse(c).success).toBe(true);
  });
});
