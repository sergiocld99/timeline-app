import { describe, expect, it } from "vitest";

import { formatDayMonthYear, formatRecentDay } from "@/utils/date";

describe("formatDayMonthYear", () => {
  it("reads baked midnight boundaries as literal wall-clock digits (April 1 stays April 1)", () => {
    expect(formatDayMonthYear("2026-04-01T00:00:00.000Z")).toBe("01/04/2026");
  });

  it("reads baked end-of-day boundaries as literal wall-clock digits", () => {
    expect(formatDayMonthYear("2026-04-30T23:59:59.999Z")).toBe("30/04/2026");
  });

  it("reads default rolling-window real instants (Argentina-midnight) via local getters in any timezone", () => {
    expect(formatDayMonthYear("2026-04-01T03:00:00.000Z")).toBe("01/04/2026");
  });

  it("handles empty input", () => {
    expect(formatDayMonthYear(undefined)).toBe("");
    expect(formatDayMonthYear("")).toBe("");
  });
});

describe("formatRecentDay", () => {
  const now = "2027-01-01T00:10:00.000Z";

  it("names the last days by calendar day, not by elapsed hours", () => {
    expect(formatRecentDay("2027-01-01T00:05:00.000Z", "es", now)).toBe("hoy");
    expect(formatRecentDay("2026-12-31T23:55:00.000Z", "es", now)).toBe("ayer");
    expect(formatRecentDay("2026-12-30T00:00:00.000Z", "es", now)).toBe("anteayer");
    expect(formatRecentDay("2026-12-31T23:55:00.000Z", "en", now)).toBe("yesterday");
  });

  it("shows the date for older and future days", () => {
    expect(formatRecentDay("2026-12-29T23:55:00.000Z", "en", now)).toBe("Tue, Dec 29");
    expect(formatRecentDay("2027-01-02T00:05:00.000Z", "en", now)).toBe("Sat, Jan 2");
  });
});
