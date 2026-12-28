import type { Challenge, Frequency, Task } from "./challenge";

export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

function parse(date: string): [number, number, number] {
  const [y, m, d] = date.split("-").map(Number);
  return [y, m, d];
}

// Calendar arithmetic via UTC midnight: immune to DST.
export function addDays(date: string, n: number): string {
  const [y, m, d] = parse(date);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function isoWeekday(date: string): Weekday {
  const [y, m, d] = parse(date);
  const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return (w === 0 ? 7 : w) as Weekday;
}

/** The Monday after `today`; a week later when today is Monday (a challenge needs a little prep time). */
export function nextMonday(today: string): string {
  return addDays(today, 8 - isoWeekday(today));
}

/** Local calendar date of the browser/server clock as YYYY-MM-DD. */
export function localToday(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function slotsPerWeek(f: Frequency): number {
  switch (f.type) {
    case "daily": return 7;
    case "days": return f.days.length;
    case "perWeek": return f.times;
  }
}

/** Tasks the kid sees on a given weekday; per-week tasks are always on the list (done any day). */
export function tasksForDay(c: Challenge, weekday: Weekday): Task[] {
  return c.tasks.filter((t) => t.frequency.type !== "days" || t.frequency.days.includes(weekday));
}

export interface ChallengeTotals { slotsPerWeek: number; taskSlots: number; maxXp: number; maxCoins: number; unlockSlots: number }

export function challengeTotals(c: Challenge): ChallengeTotals {
  let perWeek = 0, xp = 0, coins = 0;
  for (const t of c.tasks) {
    const s = slotsPerWeek(t.frequency);
    perWeek += s;
    xp += s * t.xp;
    coins += s * t.coins;
  }
  const taskSlots = perWeek * c.durationWeeks;
  return {
    slotsPerWeek: perWeek,
    taskSlots,
    maxXp: xp * c.durationWeeks,
    maxCoins: coins * c.durationWeeks,
    unlockSlots: Math.ceil((taskSlots * c.completionPercent) / 100),
  };
}

// English counterparts of the app's levels; thresholds are shares of the challenge's max XP.
export const LEVEL_NAMES = ["Rookie", "Fighter", "Pro", "Master", "Legend", "Champion"] as const;
const LEVEL_SHARES = [0, 0.15, 0.35, 0.6, 0.85, 1];

export interface LevelInfo { index: number; name: string; pct: number; nextName: string | null; nextAt: number | null }

export function levelFor(xp: number, maxXp: number): LevelInfo {
  if (maxXp <= 0) return { index: 0, name: LEVEL_NAMES[0], pct: 0, nextName: LEVEL_NAMES[1], nextAt: null };
  const share = xp / maxXp;
  let index = 0;
  for (let i = LEVEL_SHARES.length - 1; i >= 0; i--) {
    if (share >= LEVEL_SHARES[i]) { index = i; break; }
  }
  if (index === LEVEL_NAMES.length - 1) return { index, name: LEVEL_NAMES[index], pct: 100, nextName: null, nextAt: null };
  const from = LEVEL_SHARES[index], to = LEVEL_SHARES[index + 1];
  const pct = Math.round(((share - from) / (to - from)) * 100);
  return { index, name: LEVEL_NAMES[index], pct, nextName: LEVEL_NAMES[index + 1], nextAt: Math.ceil(maxXp * to) };
}
