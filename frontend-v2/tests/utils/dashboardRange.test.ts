import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildDashboardHref, DASHBOARD_MAX_MONTHS, getExplicitRange, getMaxDateTo, getRollingRange } from "@/utils/date/dashboardRange";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("buildDashboardHref", () => {
  it("keeps the range of the page", () => {
    expect(buildDashboardHref("2026-03-01T00:00", "2026-11-30T23:59")).toBe("/?from=2026-03-01&to=2026-11-30");
  });

  it("keeps a range that touches exactly the dashboard's month limit", () => {
    expect(buildDashboardHref("2026-02-01T00:00", "2026-12-31T23:59")).toBe("/?from=2026-02-01&to=2026-12-31");
  });

  it("falls back to the default range when the dashboard cannot show it whole", () => {
    expect(buildDashboardHref("2026-02-01T00:00", "2027-01-01T23:59")).toBe("/");
  });
});

describe("getRollingRange", () => {
  it("covers whole days for the current and previous periods", () => {
    vi.setSystemTime(new Date("2026-12-24T15:30:12.345Z"));

    expect(getRollingRange(0, 11)).toEqual({
      currentFrom: "2026-02-01T00:00:00.000Z",
      currentTo: "2026-12-24T23:59:59.999Z",
      prevFrom: "2025-02-01T00:00:00.000Z",
      prevTo: "2025-12-24T23:59:59.999Z",
    });
  });

  it("returns the same range at any time of the day, so queries can be cached", () => {
    vi.setSystemTime(new Date("2026-12-24T12:00:00.001Z"));
    const morning = getRollingRange(0, 11);

    vi.setSystemTime(new Date("2026-12-24T20:15:59.999Z"));
    expect(getRollingRange(0, 11)).toEqual(morning);
  });

  it("uses the Argentina day when UTC is already on the next month", () => {
    // 22:30 on August 31 in Argentina
    vi.setSystemTime(new Date("2026-09-01T01:30:00.000Z"));

    const { currentFrom, currentTo } = getRollingRange(0, 11);
    expect(currentFrom).toBe("2025-10-01T00:00:00.000Z");
    expect(currentTo).toBe("2026-08-31T23:59:59.999Z");
  });

  it("pages by month across years without overflowing short months", () => {
    vi.setSystemTime(new Date("2026-12-31T15:00:00.000Z"));

    expect(getRollingRange(2, 11).currentTo).toBe("2027-02-28T23:59:59.999Z");
    expect(getRollingRange(2, 11).currentFrom).toBe("2026-04-01T00:00:00.000Z");
    expect(getRollingRange(-10, 12).currentFrom).toBe("2025-03-01T00:00:00.000Z");
  });

  it("clamps February 29 in the previous year", () => {
    vi.setSystemTime(new Date("2028-02-29T15:00:00.000Z"));

    expect(getRollingRange(0, 11).currentTo).toBe("2028-02-29T23:59:59.999Z");
    expect(getRollingRange(0, 11).prevTo).toBe("2027-02-28T23:59:59.999Z");
  });
});

describe("getMaxDateTo", () => {
  it("returns the last day of the last allowed month, whatever the start day", () => {
    expect(getMaxDateTo("2025-03-01", DASHBOARD_MAX_MONTHS)).toBe("2026-01-31");
    expect(getMaxDateTo("2025-03-31", DASHBOARD_MAX_MONTHS)).toBe("2026-01-31");
    expect(getMaxDateTo("2025-06-15", DASHBOARD_MAX_MONTHS)).toBe("2026-04-30");
    expect(getMaxDateTo("2027-04-10", DASHBOARD_MAX_MONTHS)).toBe("2028-02-29");
  });

  it("returns an empty limit while the start date is incomplete", () => {
    expect(getMaxDateTo("", DASHBOARD_MAX_MONTHS)).toBe("");
  });
});

describe("getExplicitRange", () => {
  const range = (from: string, to: string) =>
    getExplicitRange(new Date(`${from}T00:00:00.000Z`), new Date(`${to}T23:59:59.999Z`), DASHBOARD_MAX_MONTHS);

  it("keeps the widest range the picker allows", () => {
    const maxTo = getMaxDateTo("2025-03-01", DASHBOARD_MAX_MONTHS);

    expect(range("2025-03-01", maxTo).currentTo).toBe(`${maxTo}T23:59:59.999Z`);
  });

  it("caps wider ranges at the same limit as the picker", () => {
    expect(range("2025-03-01", "2026-02-01").currentTo).toBe("2026-01-31T23:59:59.999Z");
    expect(range("2025-06-15", "2026-12-31").currentTo).toBe("2026-04-30T23:59:59.999Z");
  });

  it("compares against the same calendar days when a leap year is involved", () => {
    expect(range("2024-03-01", "2024-04-30")).toMatchObject({
      prevFrom: "2023-03-01T00:00:00.000Z",
      prevTo: "2023-04-30T23:59:59.999Z",
    });
    expect(range("2024-02-01", "2024-02-29").prevTo).toBe("2023-02-28T23:59:59.999Z");
  });
});
