import type { Frequency } from "@/domain/challenge";
import { en } from "./en";

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 7] as const;

export function frequencyLabel(f: Frequency): string {
  switch (f.type) {
    case "daily":
      return en.frequency.daily;
    case "days":
      return WEEKDAY_ORDER.filter((d) => f.days.includes(d)).map((d) => en.weekdays[d - 1]).join(", ");
    case "perWeek":
      return f.times === 1 ? en.frequency.once : en.frequency.perWeek.replace("{n}", String(f.times));
  }
}

/** "Mon, Jan 4" — formatted at UTC so the calendar date never shifts with the viewer's timezone. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in values ? String(values[k]) : `{${k}}`));
}
