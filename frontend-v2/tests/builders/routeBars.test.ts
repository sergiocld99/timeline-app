import type { Travel } from "@/types/travel";

import { describe, expect, it } from "vitest";

import { buildDailyData, buildHourlyByDayData, getActiveDays } from "@/components/builders/routeBars";

const travel = (day: string, parts: Record<string, number>) => ({
  extractedDate: `${day} 01/12/26`,
  duration: Object.values(parts).reduce((acc, minutes) => acc + minutes, 0),
  hourParts: { completeParts: Object.entries(parts).map(([hour, totalMinutes]) => ({ hour, totalMinutes })) },
}) as unknown as Travel;

const travels = [travel("Mon", { "16": 20 }), travel("Mon", { "16": 5, "17": 10 }), travel("Sat", { "16": 15 })];

describe("routeBars", () => {
  it("splits the minutes of each hour by weekday", () => {
    const rows = buildHourlyByDayData(travels);

    expect(rows.find(row => row.label === "16")).toEqual({ label: "16", Mon: 25, Sat: 15, empty: false });
    expect(rows.find(row => row.label === "17")).toEqual({ label: "17", Mon: 10, empty: false });
  });

  it("returns the seven days, each with only its own minutes", () => {
    const rows = buildDailyData(travels);

    expect(rows.map(row => row.label)).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    expect(rows[1]).toEqual({ label: "Mon", Mon: 35, empty: false });
    expect(rows[6]).toEqual({ label: "Sat", Sat: 15, empty: false });
    expect(rows[5]).toEqual({ label: "Fri", empty: true });
  });

  it("lists only the days with travels", () => {
    expect(getActiveDays(travels)).toEqual(["Mon", "Sat"]);
    expect(getActiveDays([])).toEqual([]);
  });
});
