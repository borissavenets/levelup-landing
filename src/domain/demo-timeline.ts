// Scene order and timing of the product video. Shared by the /demo reel (which plays it) and the landing
// (which highlights the matching "How it works" step while the recorded video plays).

export const DEMO_SCENES = [
  { id: "intro", ms: 3000, step: null },
  { id: "wish", ms: 4400, step: 1 },
  { id: "challenge", ms: 4200, step: 2 },
  { id: "missions", ms: 5600, step: 3 },
  { id: "confirm", ms: 4800, step: 3 },
  { id: "levelup", ms: 4000, step: 4 },
  { id: "reward", ms: 4200, step: 5 },
  { id: "outro", ms: 3400, step: null },
] as const;

export type DemoSceneId = (typeof DEMO_SCENES)[number]["id"];

export function demoDurationMs(): number {
  return DEMO_SCENES.reduce((sum, s) => sum + s.ms, 0);
}

/** The "How it works" step (1–5) shown at `seconds` into the looping video; null for intro and outro. */
export function stepAt(seconds: number): number | null {
  let t = (seconds * 1000) % demoDurationMs();
  for (const s of DEMO_SCENES) {
    if (t < s.ms) return s.step;
    t -= s.ms;
  }
  return null;
}
