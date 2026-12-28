import { describe, expect, it } from "vitest";
import { builderReducer, initialState, loadState, serializeState, type BuilderAction, type BuilderState } from "@/domain/builder";
import { nextMonday } from "@/domain/preview";
import { wishInfo } from "@/domain/templates";

const TODAY = "2026-12-30";
const run = (actions: BuilderAction[], s: BuilderState = initialState()) => actions.reduce(builderReducer, s);

describe("builderReducer", () => {
  it("goal-first: scenario then template opens the customize step", () => {
    const s = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "learning", today: TODAY }]);
    expect(s.step).toBe(3);
    expect(s.challenge?.templateId).toBe("learning");
    expect(s.challenge?.startDate).toBe(nextMonday(TODAY));
  });

  it("scenario choice moves to step 2", () => {
    expect(run([{ type: "scenario", scenario: "wish" }]).step).toBe(2);
  });

  it("wish-first: the wish becomes the reward", () => {
    const s = run([
      { type: "scenario", scenario: "wish" },
      { type: "wish", wish: "lego", customTitle: null, focus: "chores", today: TODAY },
    ]);
    expect(s.step).toBe(3);
    expect(s.challenge?.reward.title).toBe(wishInfo("lego").title);
    expect(s.wish).toEqual({ type: "lego", customTitle: null });
  });

  it("blank template starts from scratch", () => {
    const s = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "blank", today: TODAY }]);
    expect(s.challenge?.templateId).toBeNull();
  });

  it("caps tasks at 10", () => {
    let s = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "learning", today: TODAY }]);
    for (let i = 0; i < 12; i++) s = builderReducer(s, { type: "addTask", id: `n${i}` });
    expect(s.challenge?.tasks).toHaveLength(10);
  });

  it("allows removing every task without throwing", () => {
    let s = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "learning", today: TODAY }]);
    for (const t of [...s.challenge!.tasks]) s = builderReducer(s, { type: "removeTask", id: t.id });
    expect(s.challenge?.tasks).toHaveLength(0);
  });

  it("updates one task", () => {
    let s = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "learning", today: TODAY }]);
    const id = s.challenge!.tasks[0].id;
    s = builderReducer(s, { type: "updateTask", id, patch: { title: "Read comics" } });
    expect(s.challenge?.tasks[0].title).toBe("Read comics");
  });

  it("patches challenge fields", () => {
    let s = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "learning", today: TODAY }]);
    s = builderReducer(s, { type: "patch", patch: { durationWeeks: 6 } });
    expect(s.challenge?.durationWeeks).toBe(6);
  });

  it("switching scenario drops the old challenge", () => {
    const s = run([
      { type: "scenario", scenario: "goal" },
      { type: "template", id: "learning", today: TODAY },
      { type: "scenario", scenario: "wish" },
    ]);
    expect(s.challenge).toBeNull();
    expect(s.step).toBe(2);
  });

  it("picking the same scenario again keeps the challenge", () => {
    const s = run([
      { type: "scenario", scenario: "goal" },
      { type: "template", id: "learning", today: TODAY },
      { type: "scenario", scenario: "goal" },
    ]);
    expect(s.challenge?.templateId).toBe("learning");
  });

  it("cannot jump to review without a challenge", () => {
    expect(run([{ type: "goto", step: 4 }]).step).toBe(1);
  });

  it("restore opens the customize step", () => {
    const base = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "creative", today: TODAY }]);
    const s = builderReducer(initialState(), { type: "restore", challenge: base.challenge! });
    expect(s.step).toBe(3);
    expect(s.scenario).toBe("goal");
  });

  it("hydrate replaces the whole state with a stored one", () => {
    const stored = run([
      { type: "scenario", scenario: "wish" },
      { type: "wish", wish: "lego", customTitle: null, focus: "reading", today: TODAY },
      { type: "goto", step: 4 },
      { type: "childName", value: "Max" },
    ]);
    expect(builderReducer(initialState(), { type: "hydrate", state: stored })).toEqual(stored);
  });

  it("trims the child's name to 20 characters", () => {
    expect(run([{ type: "childName", value: "x".repeat(30) }]).childName).toHaveLength(20);
  });
});

describe("loadState", () => {
  it("returns null for broken storage", () => {
    expect(loadState(null)).toBeNull();
    expect(loadState("{oops")).toBeNull();
    expect(loadState(JSON.stringify({ version: 2 }))).toBeNull();
  });

  it("returns null for an invalid stored challenge", () => {
    const s = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "learning", today: TODAY }]);
    expect(loadState(JSON.stringify({ ...s, challenge: { title: "" } }))).toBeNull();
  });

  it("keeps a stored challenge that has no tasks yet", () => {
    let s = run([{ type: "scenario", scenario: "goal" }, { type: "template", id: "learning", today: TODAY }]);
    for (const t of [...s.challenge!.tasks]) s = builderReducer(s, { type: "removeTask", id: t.id });
    expect(loadState(serializeState(s))?.challenge?.tasks).toHaveLength(0);
  });

  it("round-trips", () => {
    const s = run([{ type: "scenario", scenario: "wish" }, { type: "wish", wish: "other", customTitle: "Zoo", focus: "reading", today: TODAY }, { type: "childName", value: "Max" }]);
    expect(loadState(serializeState(s))).toEqual(s);
  });

  it("accepts the initial state", () => {
    expect(loadState(serializeState(initialState()))).toEqual(initialState());
  });
});
