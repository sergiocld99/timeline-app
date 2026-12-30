import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { addDays, appendDateRange, getDefaultDateRange, getMonthWeekRange, isValidDate, parseDateRangeFromSearchParams } from "@/utils/dateRange";

describe("isValidDate", () => {
  it.each(["2026-12-25", "2028-02-29"])("accepts %s", (value) => {
    expect(isValidDate(value)).toBe(true);
  });

  it.each(["", "2026-02-29", "2026-13-01", "2026-04-31", "2026-12-25T00:00", "25/12/2026"])("rejects '%s'", (value) => {
    expect(isValidDate(value)).toBe(false);
  });
});

it("addDays crosses months and years in both directions", () => {
  expect(addDays("2026-12-25", 7)).toBe("2027-01-01");
  expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  expect(addDays("2026-01-15", -30)).toBe("2025-12-16");
});

it.each([
  ["2026-12-01", "2026-12-01", "2026-12-07"],
  ["2026-12-07", "2026-12-01", "2026-12-07"],
  ["2026-12-08", "2026-12-08", "2026-12-14"],
  ["2026-12-21", "2026-12-15", "2026-12-21"],
  ["2026-12-22", "2026-12-22", "2026-12-31"],
  ["2026-11-30", "2026-11-22", "2026-11-30"],
  ["2026-02-25", "2026-02-22", "2026-02-28"],
  ["2028-02-29", "2028-02-22", "2028-02-29"],
])("getMonthWeekRange of %s is %s to %s", (day, dateFrom, dateTo) => {
  expect(getMonthWeekRange(day)).toEqual({ dateFrom, dateTo });
});

it.each([
  ["2026-12-31", -1, "2026-12-15", "2026-12-21"],
  ["2026-12-31", 1, "2027-01-01", "2027-01-07"],
  ["2026-03-07", -1, "2026-02-22", "2026-02-28"],
  ["2027-01-07", -4, "2026-12-01", "2026-12-07"],
  ["2026-01-31", 4, "2026-02-22", "2026-02-28"],
])("getMonthWeekRange of %s moved %i weeks is %s to %s", (day, offset, dateFrom, dateTo) => {
  expect(getMonthWeekRange(day, offset)).toEqual({ dateFrom, dateTo });
});

describe("getDefaultDateRange", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  // Argentina times: 15:00, 00:30 and 23:30 of the same day.
  it.each(["2026-12-25T18:00:00Z", "2026-12-25T03:30:00Z", "2026-12-26T02:30:00Z"])("ends on the Argentina day at %s", (now) => {
    vi.setSystemTime(new Date(now));
    expect(getDefaultDateRange(30)).toEqual({ dateFrom: "2026-11-25", dateTo: "2026-12-25" });
  });
});

it("appendDateRange covers whole days and skips missing dates", () => {
  const url = new URL("http://localhost/api/travels");
  appendDateRange(url, "2026-12-01", "2026-12-25");
  expect(url.searchParams.get("dateFrom")).toBe("2026-12-01T00:00");
  expect(url.searchParams.get("dateTo")).toBe("2026-12-25T23:59");

  const withoutDates = new URL("http://localhost/api/travels");
  appendDateRange(withoutDates);
  expect(withoutDates.search).toBe("");
});

describe("parseDateRangeFromSearchParams", () => {
  const parse = (search: string) => parseDateRangeFromSearchParams(new URLSearchParams(search));
  const range = { dateFrom: "2026-12-01", dateTo: "2026-12-25" };

  it("reads the dates, ignoring the time of older links", () => {
    expect(parse("dateFrom=2026-12-01&dateTo=2026-12-25")).toEqual(range);
    expect(parse("dateFrom=2026-12-01T00:00&dateTo=2026-12-25T23:59")).toEqual(range);
  });

  it.each([
    "dateFrom=2026-12-01",
    "dateFrom=2026-12-25&dateTo=2026-12-01",
    "dateFrom=2026-02-31&dateTo=2026-12-01",
  ])("ignores %s", (search) => {
    expect(parse(search)).toBeNull();
  });
});
