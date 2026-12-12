import type { TravelMapPosition } from "@/types/map";
import type { Travel } from "@/types/travel";

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useLiveCurrentTimeFilter from "@/hooks/useLiveCurrentTimeFilter";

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

describe("useLiveCurrentTimeFilter", () => {
  it("computes positions with the fractional live minute while active", () => {
    const travel = { _id: "active" } as unknown as Travel;
    const positions = [{ travel, position: [1, 2] }] as TravelMapPosition[];
    mocks.getCurrentTimePositions.mockReturnValue(positions);

    const { result } = renderHook(() => useLiveCurrentTimeFilter({
      currentTimeMinutes: now,
      filteredTravels: [travel],
      onFilter: vi.fn(),
    }));

    expect(mocks.getCurrentTimePositions).toHaveBeenCalledWith([travel], now + 0.25);
    expect(result.current.currentTimePositions).toBe(positions);
  });

  it("does not compute positions or read the clock while inactive", () => {
    const { result } = renderHook(() => useLiveCurrentTimeFilter({
      currentTimeMinutes: null,
      filteredTravels: [],
      onFilter: vi.fn(),
    }));

    expect(result.current.currentTimePositions).toBeUndefined();
    expect(mocks.getCurrentTimeFractionalMinutes).not.toHaveBeenCalled();
    expect(mocks.getCurrentTimePositions).not.toHaveBeenCalled();
  });

  it("reapplies the filter when the live clock reaches the next minute", () => {
    const onFilter = vi.fn();

    renderHook(() => useLiveCurrentTimeFilter({
      currentTimeMinutes: now,
      filteredTravels: [],
      onFilter,
    }));

    expect(onFilter).not.toHaveBeenCalled();

    mocks.getCurrentTimeFractionalMinutes.mockReturnValue(now + 1.4);
    act(() => vi.advanceTimersByTime(1000));

    expect(onFilter).toHaveBeenCalledWith({ type: "currentTime", value: now + 1 });
  });

  it("does not reapply the filter while still inside the same minute", () => {
    const onFilter = vi.fn();

    renderHook(() => useLiveCurrentTimeFilter({
      currentTimeMinutes: now,
      filteredTravels: [],
      onFilter,
    }));

    mocks.getCurrentTimeFractionalMinutes.mockReturnValue(now + 0.9);
    act(() => vi.advanceTimersByTime(1000));

    expect(onFilter).not.toHaveBeenCalled();
  });
});
