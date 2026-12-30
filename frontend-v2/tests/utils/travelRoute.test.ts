import type { Travel } from "@/types/travel";

import { describe, expect, it } from "vitest";

import { filterByDirection, summarizeTravels } from "@/utils/travelRoute";

const travel = (id: string, origin: string, duration: number, distance: number) =>
  ({ _id: id, origin: { _id: origin }, duration, distance }) as unknown as Travel;

const travels = [travel("1", "a", 30, 10), travel("2", "b", 50, 12), travel("3", "a", 40, 11)];
const ids = (list: Travel[]) => list.map(({ _id }) => _id);

describe("filterByDirection", () => {
  it("splits the travels by the location they leave from", () => {
    expect(ids(filterByDirection(travels, "a", "forward"))).toEqual(["1", "3"]);
    expect(ids(filterByDirection(travels, "a", "backward"))).toEqual(["2"]);
  });

  it("returns the same array for both directions, so filters are not reset", () => {
    expect(filterByDirection(travels, "a", "all")).toBe(travels);
  });
});

describe("summarizeTravels", () => {
  it("averages duration and distance", () => {
    expect(summarizeTravels(travels)).toEqual({ count: 3, averageDuration: 40, averageDistance: 11 });
  });

  it("returns zeros without travels", () => {
    expect(summarizeTravels([])).toEqual({ count: 0, averageDuration: 0, averageDistance: 0 });
  });
});
