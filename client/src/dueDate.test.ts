import { describe, expect, it } from "vitest";
import { formatDueDate, isOverdue } from "./dueDate";

const due = (dueDate: string | null, isCompleted = false) => ({ dueDate, isCompleted });

describe("due dates", () => {
  it("runs in a time zone behind UTC, where the old code showed the day before", () => {
    expect(new Date("2026-12-20T00:00:00.000Z").getDate()).toBe(19);
  });

  it.each([
    ["the date picked in the form", "2026-12-20T00:00:00.000Z"],
    ["the API's sample data", "2026-12-20T00:00:00Z"],
    ["a date the API returns without a zone", "2026-12-20T00:00:00"],
  ])("shows the day that was picked for %s", (_name, value) => {
    expect(formatDueDate(value, "en-US")).toBe("Dec 20");
  });

  it("shows nothing without a due date", () => {
    expect(formatDueDate(null, "en-US")).toBeNull();
  });

  it("is not overdue on its own day, even late at night", () => {
    expect(isOverdue(due("2026-12-20T00:00:00.000Z"), new Date(2026, 11, 20, 23, 30))).toBe(false);
  });

  it("is not overdue the evening before, when UTC is already on the due day", () => {
    expect(isOverdue(due("2026-12-20T00:00:00.000Z"), new Date(2026, 11, 19, 21, 0))).toBe(false);
  });

  it("is overdue from the next day on", () => {
    expect(isOverdue(due("2026-12-20T00:00:00.000Z"), new Date(2026, 11, 21, 8, 0))).toBe(true);
  });

  it("is never overdue when it is done or has no due date", () => {
    const later = new Date(2027, 0, 1);
    expect(isOverdue(due("2026-12-20T00:00:00.000Z", true), later)).toBe(false);
    expect(isOverdue(due(null), later)).toBe(false);
  });
});
