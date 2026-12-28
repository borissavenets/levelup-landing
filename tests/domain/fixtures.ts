import type { Challenge } from "@/domain/challenge";

export function makeChallenge(over: Partial<Challenge> = {}): Challenge {
  return {
    version: 1,
    scenario: "goal",
    templateId: null,
    category: "learning",
    title: "Reading hero",
    goal: "Read every day",
    durationWeeks: 4,
    startDate: "2027-01-04",
    tasks: [
      { id: "t1", title: "Read 20 minutes", emoji: "📚", frequency: { type: "daily" }, xp: 10, coins: 5 },
      { id: "t2", title: "Practice piano", emoji: "🎹", frequency: { type: "days", days: [1, 3, 5] }, xp: 10, coins: 5 },
      { id: "t3", title: "Help cook dinner", emoji: "🍳", frequency: { type: "perWeek", times: 2 }, xp: 20, coins: 5 },
    ],
    reward: { kind: "item", title: "LEGO set", emoji: "🧱" },
    completionPercent: 80,
    parentNotes: "",
    ...over,
  };
}
