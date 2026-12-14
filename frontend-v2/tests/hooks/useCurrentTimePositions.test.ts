import type { TravelMapPosition } from "@/types/map";
import type { Travel } from "@/types/travel";

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useCurrentTimePositions from "@/hooks/useCurrentTimePositions";

const now = 11 * 60 + 30;

const mocks = vi.hoisted(() => ({
  getCurrentTimeFractionalMinutes: vi.fn(() => 11 * 60 + 30.25),
  getCurrentTimePositions: vi.fn(() => [] as TravelMapPosition[]),
}));

vi.mock("@/utils/travelCurrentTime", () => ({
  getCurrentTimeFractionalMinutes: mocks.getCurrentTimeFractionalMinutes,
  getCurrentTimePositions: mocks.getCurrentTimePositions,
}));

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  mocks.getCurrentTimeFractionalMinutes.mockReturnValue(now + 0.25);
  mocks.getCurrentTimePositions.mockReturnValue([]);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useCurrentTimePositions", () => {
  it("computes and refreshes positions with the fractional live minute", () => {
    const travel = { _id: "active" } as unknown as Travel;
    const positions = [{ travel, position: [1, 2] }] as TravelMapPosition[];
    mocks.getCurrentTimePositions.mockReturnValue(positions);

    const { result } = renderHook(() => useCurrentTimePositions([travel], now));

    expect(mocks.getCurrentTimePositions).toHaveBeenCalledWith([travel], now + 0.25);
    expect(result.current).toBe(positions);

    mocks.getCurrentTimeFractionalMinutes.mockReturnValue(now + 0.75);
    act(() => vi.advanceTimersByTime(1000));

    expect(mocks.getCurrentTimePositions).toHaveBeenLastCalledWith([travel], now + 0.75);
  });

  it("does not read the clock or compute positions while inactive", () => {
    const { result } = renderHook(() => useCurrentTimePositions([], null));

    expect(result.current).toBeUndefined();
    expect(mocks.getCurrentTimeFractionalMinutes).not.toHaveBeenCalled();
    expect(mocks.getCurrentTimePositions).not.toHaveBeenCalled();
  });
});
