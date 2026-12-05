import { describe, expect, it } from "vitest";
import { dateParts, formatDate, isUpcoming, todayIso } from "./format";

describe("format", () => {
  it("formats API dates in both languages without shifting the day", () => {
    expect(formatDate("2026-10-15", "en")).toBe("15 October 2026");
    expect(formatDate("2026-10-15", "az")).toMatch(/^15 .+ 2026$/);
    expect(formatDate(null, "en")).toBeNull();
    expect(formatDate("15/10/2026", "en")).toBeNull();
  });

  it("splits a date for the calendar block", () => {
    expect(dateParts("2026-06-20", "en")).toEqual({ day: "20", month: "Jun", year: "2026" });
  });

  it("marks only future dates as upcoming", () => {
    const today = todayIso(new Date("2026-12-05T10:00:00Z"));
    expect(today).toBe("2026-12-05");
    expect(isUpcoming("2026-12-06", today)).toBe(true);
    expect(isUpcoming("2026-12-05", today)).toBe(false);
    expect(isUpcoming("2026-10-15", today)).toBe(false);
    expect(isUpcoming(null, today)).toBe(false);
  });
});
