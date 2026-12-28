import { describe, expect, it } from "vitest";
import { challengeTotals, isoWeekday, levelFor, nextMonday, tasksForDay } from "@/domain/preview";
import { makeChallenge } from "./fixtures";

describe("challengeTotals", () => {
  it("counts slots, max XP and the unlock target", () => {
    expect(challengeTotals(makeChallenge())).toEqual({
      slotsPerWeek: 12,
      taskSlots: 48,
      maxXp: 560,
      maxCoins: 240,
      unlockSlots: 39,
    });
  });

  it("is all zeros without tasks", () => {
    expect(challengeTotals(makeChallenge({ tasks: [] }))).toEqual({ slotsPerWeek: 0, taskSlots: 0, maxXp: 0, maxCoins: 0, unlockSlots: 0 });
  });
});

describe("tasksForDay", () => {
  it("shows daily and per-week tasks but not tasks for other weekdays", () => {
    expect(tasksForDay(makeChallenge(), 2).map((t) => t.id)).toEqual(["t1", "t3"]);
  });

  it("includes a 'some days' task on its day", () => {
    expect(tasksForDay(makeChallenge(), 3).map((t) => t.id)).toEqual(["t1", "t2", "t3"]);
  });
});

describe("levelFor", () => {
  it("starts at Rookie", () => {
    expect(levelFor(0, 560)).toMatchObject({ index: 0, name: "Rookie", nextName: "Fighter", pct: 0 });
  });

  it("reaches Champion at max XP", () => {
    expect(levelFor(560, 560)).toMatchObject({ index: 5, name: "Champion", nextName: null, pct: 100 });
  });

  it("shows progress towards the next level", () => {
    // Fighter starts at 15% of 1000 = 150, Pro at 350: 250 is halfway.
    expect(levelFor(250, 1000)).toMatchObject({ name: "Fighter", pct: 50, nextAt: 350 });
  });

  it("tells the XP needed for the next level", () => {
    expect(levelFor(0, 560).nextAt).toBe(84);
    expect(levelFor(560, 560).nextAt).toBeNull();
  });

  it("handles a challenge without XP", () => {
    expect(levelFor(0, 0)).toMatchObject({ index: 0, name: "Rookie", pct: 0 });
  });
});

describe("dates", () => {
  it("next Monday from a Monday is a week later", () => {
    expect(nextMonday("2026-12-28")).toBe("2027-01-04");
  });

  it("next Monday from a Thursday", () => {
    expect(nextMonday("2026-12-31")).toBe("2027-01-04");
  });

  it("isoWeekday", () => {
    expect(isoWeekday("2026-12-28")).toBe(1);
    expect(isoWeekday("2027-01-03")).toBe(7);
  });
});
