import type { Travel } from "@/types/travel";

import { describe, expect, it } from "vitest";

import { findLongestTravel, findNearestPlace, findStalestPlace, formatKm, groupPlacesByJurisdiction } from "@/utils/travelHighlights";

const place = (name: string, zipcode: string, latitude = 0, longitude = 0) => ({ name, zipcode, latitude, longitude });

const travels = [
  { origin: place("Alpha", "C1000", -34, -58), destination: place("Beta", "B1800", -35, -58) },
  { origin: place("Beta", "B1800", -35, -58), destination: place("Gamma", "U11000", -34, -56) },
] as Travel[];

describe("groupPlacesByJurisdiction", () => {
  it("groups zipcodes by their first letter, in a fixed order", () => {
    expect(groupPlacesByJurisdiction(["U11000", "B1800", "C1000"], travels)).toEqual([
      { key: "capital", places: ["C1000 - Alpha"] },
      { key: "buenosAires", places: ["B1800 - Beta"] },
      { key: "uruguay", places: ["U11000 - Gamma"] },
    ]);
  });

  it("keeps unknown prefixes so the groups always add up to the total", () => {
    expect(groupPlacesByJurisdiction(["X5000", "c1000"], travels)).toEqual([
      { key: "capital", places: ["c1000"] },
      { key: "others", places: ["X5000"] },
    ]);
  });
});

describe("formatKm", () => {
  it.each([[0, "0"], [4, "4"], [4.02, "4"], [9.94, "9.9"], [9.96, "10"], [10, "10"], [25.4, "25"], [240.9, "241"]])("formats %s km as %s", (km, expected) => {
    expect(formatKm(km)).toBe(expected);
  });
});

describe("findNearestPlace", () => {
  it("returns the closest origin or destination with its distance", () => {
    const nearest = findNearestPlace(-34.9, -58, travels);

    expect(nearest?.name).toBe("Beta");
    expect(nearest?.distanceKm).toBeCloseTo(11.1, 1);
  });

  it("returns null without travels", () => {
    expect(findNearestPlace(-34, -58, [])).toBeNull();
  });
});

describe("findStalestPlace", () => {
  const travel = (day: string, origin: ReturnType<typeof place>, destination: ReturnType<typeof place>) => ({
    origin, destination, startTime: `2026-12-${day}T10:00:00.000Z`, endTime: `2026-12-${day}T11:00:00.000Z`,
  });
  const alpha = place("Alpha", "C1000");
  const beta = place("Beta", "B1800");
  const gamma = place("Gamma", "U11000");

  it("uses the last visit of each place, whatever the order of the travels", () => {
    const visits = [travel("20", alpha, beta), travel("01", alpha, beta), travel("05", beta, gamma)] as Travel[];

    // Alpha and Beta were seen first, but both were visited again after Gamma.
    expect(findStalestPlace(visits)).toEqual({ name: "Gamma", lastVisit: "2026-12-05T11:00:00.000Z" });
  });

  it("treats locations with the same zipcode as one place", () => {
    const visits = [travel("01", place("Alpha station", "C1000"), beta), travel("10", beta, alpha)] as Travel[];

    expect(findStalestPlace(visits)?.name).toBe("Beta");
  });

  it("returns null with fewer than two places", () => {
    expect(findStalestPlace([])).toBeNull();
    expect(findStalestPlace([travel("01", alpha, alpha)] as Travel[])).toBeNull();
  });
});

describe("findLongestTravel", () => {
  it("picks the greatest distance and breaks ties by duration", () => {
    const travels = [
      { _id: "slow", distance: 5, duration: 300 },
      { _id: "short", distance: 30, duration: 60 },
      { _id: "long", distance: 30, duration: 90 },
    ] as Travel[];

    expect(findLongestTravel(travels)?._id).toBe("long");
  });

  it("returns null without travels", () => {
    expect(findLongestTravel([])).toBeNull();
  });
});
