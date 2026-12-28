import type { Category, Challenge, RewardKind, Task } from "./challenge";

// Ready-made starting points. Parents edit everything; nothing here is fixed.

export const TEMPLATE_IDS = ["daily-reading", "active-kid", "independence", "learning", "creative"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

type TaskSeed = Omit<Task, "id" | "xp" | "coins"> & Partial<Pick<Task, "xp" | "coins">>;

interface TemplateSeed {
  category: Category;
  emoji: string;
  title: string;
  goal: string;
  tasks: TaskSeed[];
  reward: { kind: RewardKind; title: string; emoji: string };
}

const TEMPLATES: Record<TemplateId, TemplateSeed> = {
  "daily-reading": {
    category: "learning",
    emoji: "📚",
    title: "Daily Reading Challenge",
    goal: "Read every day and finish a whole book",
    tasks: [
      { emoji: "📖", title: "Read for 20 minutes", frequency: { type: "daily" } },
      { emoji: "🗣️", title: "Tell a parent what you read", frequency: { type: "days", days: [2, 4, 6] } },
      { emoji: "📝", title: "Write down one new word", frequency: { type: "perWeek", times: 3 } },
    ],
    reward: { kind: "experience", title: "Pick a new book at the bookstore", emoji: "🛍️" },
  },
  "active-kid": {
    category: "health",
    emoji: "⚡",
    title: "Active Kid Challenge",
    goal: "Get stronger and move every day",
    tasks: [
      { emoji: "💪", title: "20 push-ups", frequency: { type: "days", days: [1, 3, 5] } },
      { emoji: "🦵", title: "30 squats", frequency: { type: "days", days: [2, 4] } },
      { emoji: "⏱️", title: "Jump rope for 2 minutes", frequency: { type: "daily" } },
      { emoji: "🧱", title: "Hold a plank for 45 seconds", frequency: { type: "perWeek", times: 3 } },
    ],
    reward: { kind: "item", title: "New sneakers", emoji: "👟" },
  },
  independence: {
    category: "independence",
    emoji: "🧭",
    title: "Independence Challenge",
    goal: "Handle the everyday stuff without reminders",
    tasks: [
      { emoji: "🛏️", title: "Make your bed", frequency: { type: "daily" } },
      { emoji: "🎒", title: "Pack your school bag the night before", frequency: { type: "days", days: [7, 1, 2, 3, 4] } },
      { emoji: "🍽️", title: "Clear the table after dinner", frequency: { type: "daily" } },
      { emoji: "🧺", title: "Put away your laundry", frequency: { type: "perWeek", times: 1 } },
    ],
    reward: { kind: "privilege", title: "Choose the weekend family activity", emoji: "🎉" },
  },
  learning: {
    category: "learning",
    emoji: "🧠",
    title: "Learning Challenge",
    goal: "Build strong school habits",
    tasks: [
      { emoji: "✏️", title: "Homework done before screen time", frequency: { type: "days", days: [1, 2, 3, 4, 5] } },
      { emoji: "🔢", title: "15 minutes of math practice", frequency: { type: "perWeek", times: 3 } },
      { emoji: "🌍", title: "Learn one fun fact and share it", frequency: { type: "perWeek", times: 2 } },
    ],
    reward: { kind: "experience", title: "A trip to the science museum", emoji: "🔬" },
  },
  creative: {
    category: "creativity",
    emoji: "🎨",
    title: "Creative Skills Challenge",
    goal: "Practice a creative skill and make something to show",
    tasks: [
      { emoji: "🎨", title: "Draw or build something for 20 minutes", frequency: { type: "daily" } },
      { emoji: "🎵", title: "Practice an instrument", frequency: { type: "perWeek", times: 4 } },
      { emoji: "📸", title: "Show your work to the family", frequency: { type: "perWeek", times: 1 } },
    ],
    reward: { kind: "item", title: "A new art kit", emoji: "🖌️" },
  },
};

export const WISH_TYPES = ["bicycle", "lego", "video-game", "family-trip", "experience", "other"] as const;
export type WishType = (typeof WISH_TYPES)[number];

// `phrase` reads inside a sentence ("Earn a new bicycle").
const WISHES: Record<WishType, { title: string; phrase: string; emoji: string; kind: RewardKind }> = {
  bicycle: { title: "New bicycle", phrase: "a new bicycle", emoji: "🚲", kind: "item" },
  lego: { title: "LEGO set", phrase: "a LEGO set", emoji: "🧱", kind: "item" },
  "video-game": { title: "Video game", phrase: "a video game", emoji: "🎮", kind: "item" },
  "family-trip": { title: "Family trip", phrase: "a family trip", emoji: "🏕️", kind: "experience" },
  experience: { title: "Special experience", phrase: "a special experience", emoji: "🎢", kind: "experience" },
  other: { title: "Something special", phrase: "something special", emoji: "🎁", kind: "item" },
};

export const FOCUS_AREAS = ["reading", "activity", "chores", "school", "creativity"] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

const FOCUS_TEMPLATE: Record<FocusArea, TemplateId> = {
  reading: "daily-reading",
  activity: "active-kid",
  chores: "independence",
  school: "learning",
  creativity: "creative",
};

export function templateInfo(id: TemplateId): { title: string; emoji: string; goal: string; category: Category } {
  const t = TEMPLATES[id];
  return { title: t.title, emoji: t.emoji, goal: t.goal, category: t.category };
}

export function wishInfo(w: WishType): { title: string; emoji: string; kind: RewardKind } {
  const { title, emoji, kind } = WISHES[w];
  return { title, emoji, kind };
}

export function focusTemplate(f: FocusArea): TemplateId {
  return FOCUS_TEMPLATE[f];
}

function seedTasks(seeds: TaskSeed[], prefix: string): Task[] {
  return seeds.map((s, i) => ({
    id: `${prefix}-${i + 1}`,
    title: s.title,
    emoji: s.emoji,
    frequency: structuredClone(s.frequency),
    xp: s.xp ?? 10,
    coins: s.coins ?? 5,
  }));
}

export function getTemplate(id: TemplateId, startDate: string): Challenge {
  const t = TEMPLATES[id];
  return {
    version: 1,
    scenario: "goal",
    templateId: id,
    category: t.category,
    title: t.title,
    goal: t.goal,
    durationWeeks: 4,
    startDate,
    tasks: seedTasks(t.tasks, id),
    reward: { ...t.reward },
    completionPercent: 80,
    parentNotes: "",
  };
}

export function blankChallenge(startDate: string): Challenge {
  return {
    version: 1,
    scenario: "goal",
    templateId: null,
    category: "personal",
    title: "My challenge",
    goal: "",
    durationWeeks: 4,
    startDate,
    tasks: [{ id: "task-1", title: "My first task", emoji: "⭐", frequency: { type: "daily" }, xp: 10, coins: 5 }],
    reward: { kind: "item", title: "A special reward", emoji: "🎁" },
    completionPercent: 80,
    parentNotes: "",
  };
}

const clip = (s: string, max: number) => (s.length > max ? s.slice(0, max).trimEnd() : s);

/** Wish-first: the kid's wish becomes the reward, tasks come from the chosen focus area. */
export function buildWishChallenge(wish: WishType, customTitle: string | null, focus: FocusArea, startDate: string): Challenge {
  const w = WISHES[wish];
  const own = customTitle?.trim();
  const custom = wish === "other" && own ? clip(own, 60) : null;
  const rewardTitle = custom ?? w.title;
  const base = getTemplate(FOCUS_TEMPLATE[focus], startDate);
  return {
    ...base,
    scenario: "wish",
    templateId: "save-for-wish",
    category: "personal",
    title: clip(custom ? `Earn: ${custom}` : `Earn ${w.phrase}`, 60),
    goal: (custom ? `Earn "${custom}" by completing tasks` : `Earn ${w.phrase} by completing tasks`).slice(0, 200),
    reward: { kind: w.kind, title: rewardTitle, emoji: w.emoji },
  };
}
