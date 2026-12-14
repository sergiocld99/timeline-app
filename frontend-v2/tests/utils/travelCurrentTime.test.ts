import type { TimeWindow, Travel } from "@/types/travel";

import { afterEach, describe, expect, it, vi } from "vitest";

import { calculateDistance } from "@/utils/numbers";
import {
  formatMinutesOfDay,
  getCurrentTimeFractionalMinutes,
  getCurrentTimeMinutes,
  getCurrentTimePositions,
  getTravelPositionAt,
  isTravelActiveAt,
} from "@/utils/travelCurrentTime";

const MINUTES_PER_DAY = 24 * 60;

const makeWindow = (startMinutes: number, spanMinutes: number, wrapsMidnight = false): TimeWindow => ({
  startMinutes,
  endMinutes: wrapsMidnight
    ? (startMinutes + spanMinutes) % MINUTES_PER_DAY
    : startMinutes + spanMinutes,
  spanMinutes,
  wrapsMidnight,
});

const makeTravel = (
  id: string,
  timeWindow: TimeWindow,
  origin: [number, number] = [-34.7, -58.3],
  destination: [number, number] = [-34.8, -58.4],
  crosses: [number, number][] = [],
) => ({
  _id: id,
  timeWindow,
  origin: { latitude: origin[0], longitude: origin[1] },
  destination: { latitude: destination[0], longitude: destination[1] },
  crosses: crosses.map(([latitude, longitude], index) => ({
    _id: `cross-${index}`,
    latitude,
    longitude,
  })),
}) as unknown as Travel;

afterEach(() => vi.useRealTimers());

describe("isTravelActiveAt", () => {
  const travel = makeTravel("1", makeWindow(11 * 60, 60));

  it("keeps the arrow through the whole end minute", () => {
    expect(isTravelActiveAt(travel, 11 * 60 + 25)).toBe(true);
    expect(isTravelActiveAt(travel, 11 * 60)).toBe(true);
    expect(isTravelActiveAt(travel, 12 * 60)).toBe(true);
    expect(isTravelActiveAt(travel, 12 * 60 + 59 / 60)).toBe(true);
    expect(isTravelActiveAt(travel, 11 * 60 - 1 / 60)).toBe(false);
    expect(isTravelActiveAt(travel, 12 * 60 + 1)).toBe(false);
  });

  it("handles windows that cross midnight, including the final minute after midnight", () => {
    const overnight = makeTravel("2", makeWindow(22 * 60, 240, true));

    expect(isTravelActiveAt(overnight, 23 * 60 + 30)).toBe(true);
    expect(isTravelActiveAt(overnight, 1 * 60)).toBe(true);
    expect(isTravelActiveAt(overnight, 21 * 60 + 59)).toBe(false);
    expect(isTravelActiveAt(overnight, 2 * 60)).toBe(true);
    expect(isTravelActiveAt(overnight, 2 * 60 + 59 / 60)).toBe(true);
    expect(isTravelActiveAt(overnight, 2 * 60 + 1)).toBe(false);
    expect(isTravelActiveAt(overnight, 12 * 60)).toBe(false);
  });

  it("matches the whole minute when start and end are the same", () => {
    const instant = makeTravel("3", makeWindow(11 * 60 + 25, 0));

    expect(isTravelActiveAt(instant, 11 * 60 + 25)).toBe(true);
    expect(isTravelActiveAt(instant, 11 * 60 + 25 + 59 / 60)).toBe(true);
    expect(isTravelActiveAt(instant, 11 * 60 + 24)).toBe(false);
    expect(isTravelActiveAt(instant, 11 * 60 + 26)).toBe(false);
  });
});

describe("getTravelPositionAt", () => {
  const travel = makeTravel("1", makeWindow(10 * 60, 120), [0, 0], [10, 20]);

  it("interpolates linearly between origin and destination", () => {
    expect(getTravelPositionAt(travel, 10 * 60)).toEqual([0, 0]);
    expect(getTravelPositionAt(travel, 11 * 60)).toEqual([5, 10]);
    expect(getTravelPositionAt(travel, 12 * 60)).toEqual([10, 20]);
  });

  it("clamps the fraction outside the travel window", () => {
    expect(getTravelPositionAt(travel, 9 * 60)).toEqual([0, 0]);
    expect(getTravelPositionAt(travel, 13 * 60)).toEqual([10, 20]);
  });

  it("holds the arrow at the destination during the end minute", () => {
    expect(getTravelPositionAt(travel, 12 * 60)).toEqual([10, 20]);
    expect(getTravelPositionAt(travel, 12 * 60 + 59 / 60)).toEqual([10, 20]);
    expect(getTravelPositionAt(travel, 12 * 60 + 1)).toEqual([10, 20]);
  });

  it("interpolates across a midnight boundary", () => {
    const overnight = makeTravel("2", makeWindow(22 * 60, 240, true), [0, 0], [10, 20]);

    expect(getTravelPositionAt(overnight, 0)).toEqual([5, 10]);
  });

  it("follows crosses as intermediate waypoints", () => {
    const withCross = makeTravel("3", makeWindow(10 * 60, 120), [0, 0], [10, 0], [[0, 10]]);
    const firstLeg = calculateDistance(0, 0, 0, 10);
    const secondLeg = calculateDistance(0, 10, 10, 0);
    const minuteAtCross = 10 * 60 + 120 * (firstLeg / (firstLeg + secondLeg));

    const [latitude, longitude] = getTravelPositionAt(withCross, minuteAtCross);

    expect(latitude).toBeCloseTo(0);
    expect(longitude).toBeCloseTo(10);
  });
});

describe("getCurrentTimePositions", () => {
  it("returns only active travels with their interpolated positions", () => {
    const travels = [
      makeTravel("outside", makeWindow(9 * 60, 60), [0, 0], [1, 1]),
      makeTravel("inside", makeWindow(11 * 60, 60), [0, 0], [10, 20]),
    ];

    expect(getCurrentTimePositions(travels, 11 * 60 + 30)).toEqual([
      { travel: travels[1], position: [5, 10] },
    ]);
  });

  it("keeps a travel whose end minute is still in progress", () => {
    const ending = makeTravel("ending", makeWindow(11 * 60, 60), [0, 0], [10, 20]);

    expect(getCurrentTimePositions([ending], 12 * 60 + 30 / 60)).toEqual([
      { travel: ending, position: [10, 20] },
    ]);
  });
});

describe("getCurrentTimeMinutes", () => {
  it("reads Argentina wall-clock digits from the current time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-02T14:30:00.000Z"));

    expect(getCurrentTimeMinutes()).toBe(11 * 60 + 30);
  });
});

describe("getCurrentTimeFractionalMinutes", () => {
  it("includes seconds for smooth interpolation", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-02T14:30:45.000Z"));

    expect(getCurrentTimeFractionalMinutes()).toBe(11 * 60 + 30.75);
  });
});

describe("formatMinutesOfDay", () => {
  it("floors fractional minutes for the HH:MM chip", () => {
    expect(formatMinutesOfDay(11 * 60 + 30.75)).toBe("11:30");
  });
});
