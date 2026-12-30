import { describe, expect, it } from "vitest";
import { DEMO_SCENES, demoDurationMs, stepAt } from "@/domain/demo-timeline";

describe("demo timeline", () => {
  it("walks through the five landing steps in order", () => {
    const steps = DEMO_SCENES.map((s) => s.step).filter((s) => s !== null);
    expect([...new Set(steps)]).toEqual([1, 2, 3, 4, 5]);
  });

  it("has no step during the intro and the outro", () => {
    expect(stepAt(0.5)).toBeNull();
    expect(stepAt(demoDurationMs() / 1000 - 0.5)).toBeNull();
  });

  it("maps a moment of the video to the step being shown", () => {
    const start = (id: string) => {
      let ms = 0;
      for (const s of DEMO_SCENES) {
        if (s.id === id) return ms / 1000;
        ms += s.ms;
      }
      throw new Error(id);
    };
    expect(stepAt(start("wish") + 0.1)).toBe(1);
    expect(stepAt(start("challenge") + 0.1)).toBe(2);
    expect(stepAt(start("confirm") + 0.1)).toBe(3);
    expect(stepAt(start("levelup") + 0.1)).toBe(4);
    expect(stepAt(start("reward") + 0.1)).toBe(5);
  });

  it("wraps around when the video loops", () => {
    expect(stepAt(demoDurationMs() / 1000 + 0.5)).toBeNull();
  });
});
