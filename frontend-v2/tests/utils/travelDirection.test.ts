import type { Travel } from "@/types/travel";

import { describe, expect, it } from "vitest";

import { getHeadingForPosition, getLegHeading } from "@/utils/travelDirection";
import { getTravelLegs } from "@/utils/travelWaypoints";

const makeTravel = (crosses: [number, number][] = []) => ({
  origin: { latitude: 0, longitude: 0 },
  destination: { latitude: 10, longitude: 0 },
  crosses: crosses.map(([latitude, longitude], index) => ({
    _id: `cross-${index}`,
    latitude,
    longitude,
  })),
}) as unknown as Travel;

describe("getLegHeading", () => {
  it("points north for a trip heading to higher latitudes", () => {
    expect(getLegHeading({ from: [0, 0], to: [10, 0], length: 10 })).toBe(0);
  });

  it("points east for a trip heading to higher longitudes", () => {
    expect(getLegHeading({ from: [0, 0], to: [0, 10], length: 10 })).toBe(90);
  });

  it("points south-west for decreasing latitudes and longitudes", () => {
    expect(getLegHeading({ from: [0, 0], to: [-10, -10], length: 10 })).toBe(-135);
  });
});

describe("getHeadingForPosition", () => {
  it("matches the direction of the leg containing the interpolated position", () => {
    const travel = makeTravel([[0, 10]]);
    const legs = getTravelLegs(travel);

    expect(getHeadingForPosition(travel, [0, 0])).toBe(90);
    expect(getHeadingForPosition(travel, [0, 5])).toBe(90);
    expect(getHeadingForPosition(travel, [0, 10])).toBe(90);
    expect(getHeadingForPosition(travel, [5, 5])).toBe(getLegHeading(legs[legs.length - 1]));
  });

  it("points from origin to destination when there are no crosses", () => {
    expect(getHeadingForPosition(makeTravel(), [5, 0])).toBe(0);
  });
});
