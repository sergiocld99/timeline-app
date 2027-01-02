import { describe, expect, it } from "vitest";

import { calculateTopPlacesByMonths } from "@/utils/chart/monthly";

const buildMonth = (kmByZipcode: Record<string, number>) => ({
  km: 0, minutes: 0, count: 1, zipcodes: Object.keys(kmByZipcode), kmByZipcode
});

const rank = (months: Record<string, number>[], limit?: number) => {
  const monthlyStats = Object.fromEntries(months.map((km, i) => [`2026-0${i + 1}`, buildMonth(km)]));
  return calculateTopPlacesByMonths(monthlyStats, undefined, "Home", limit).map(({ zipcode }) => zipcode);
};

describe("calculateTopPlacesByMonths", () => {
  it("puts more months before more km", () => {
    expect(rank([{ FAR: 500, NEAR: 1 }, { NEAR: 1 }])).toEqual(["NEAR", "FAR"]);
  });

  it("breaks ties by the km of all months", () => {
    expect(rank([{ A: 30, B: 20 }, { A: 5, B: 40 }])).toEqual(["B", "A"]);
  });

  it("applies the tie-break before the limit", () => {
    expect(rank([{ A: 1, B: 2, C: 3 }], 2)).toEqual(["C", "B"]);
  });
});
