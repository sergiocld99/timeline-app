import type { Travel } from "@/types/travel";

import { describe, expect, it } from "vitest";

import { getTravelLegs, getTravelWaypoints } from "@/utils/travelWaypoints";

const makeTravel = (crosses: [number, number][] = []) => ({
  origin: { latitude: 0, longitude: 0 },
  destination: { latitude: 10, longitude: 0 },
  crosses: crosses.map(([latitude, longitude], index) => ({
    _id: `cross-${index}`,
    latitude,
    longitude,
  })),
}) as unknown as Travel;

describe("getTravelWaypoints", () => {
  it("falls back to origin→destination when there are no crosses", () => {
    expect(getTravelWaypoints(makeTravel())).toEqual([[0, 0], [10, 0]]);
  });

  it("keeps a single cross in stored order", () => {
    expect(getTravelWaypoints(makeTravel([[5, 5]]))).toEqual([[0, 0], [5, 5], [10, 0]]);
  });

  it("sorts multiple crosses by projection onto the origin→destination axis", () => {
    // Stored far-then-near; the backend does not guarantee cross order.
    expect(getTravelWaypoints(makeTravel([[8, 0], [2, 0]]))).toEqual([
      [0, 0], [2, 0], [8, 0], [10, 0],
    ]);
  });
});

describe("getTravelLegs", () => {
  it("drops zero-length legs from duplicate waypoints", () => {
    expect(getTravelLegs(makeTravel([[0, 0], [10, 0]]))).toEqual([
      { from: [0, 0], to: [10, 0], length: 10 },
    ]);
  });

  it("keeps a placeholder leg for a fully degenerate route", () => {
    const travel = {
      ...makeTravel(),
      destination: { latitude: 0, longitude: 0 },
    } as unknown as Travel;

    expect(getTravelLegs(travel)).toEqual([
      { from: [0, 0], to: [0, 0], length: 1 },
    ]);
  });
});
