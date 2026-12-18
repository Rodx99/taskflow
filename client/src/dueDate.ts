import type { Task } from "./types";

/**
 * A due date is a calendar day, not an instant: the form saves the picked day at UTC
 * midnight, and the API may return it with or without a zone. Reading it as an instant
 * shows the day before anywhere behind UTC, so only its YYYY-MM-DD part is used.
 */
function dueDay(value: string): string {
  return value.slice(0, 10);
}

function localDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDueDate(value: string | null, locale?: string): string | null {
  if (!value) return null;
  const [year, month, day] = dueDay(value).split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(locale, { month: "short", day: "numeric" });
}

/** Overdue once the due day has passed in the person's own calendar. */
export function isOverdue(task: Pick<Task, "dueDate" | "isCompleted">, now: Date): boolean {
  return !task.isCompleted && task.dueDate !== null && dueDay(task.dueDate) < localDay(now);
}
