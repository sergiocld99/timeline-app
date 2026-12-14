import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useCurrentTimeTicker from "@/hooks/useCurrentTimeTicker";

const mocks = vi.hoisted(() => ({
  getCurrentTimeFractionalMinutes: vi.fn(() => 11 * 60 + 30),
}));

vi.mock("@/utils/travelCurrentTime", () => ({
  getCurrentTimeFractionalMinutes: mocks.getCurrentTimeFractionalMinutes,
}));

beforeEach(() => {
  vi.useFakeTimers();
  mocks.getCurrentTimeFractionalMinutes.mockReturnValue(11 * 60 + 30);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useCurrentTimeTicker", () => {
  it("reads the clock immediately and on every tick while active", () => {
    const { result } = renderHook(() => useCurrentTimeTicker(true, 1000));

    expect(result.current).toBe(11 * 60 + 30);

    mocks.getCurrentTimeFractionalMinutes.mockReturnValue(11 * 60 + 30.5);
    act(() => vi.advanceTimersByTime(1000));

    expect(result.current).toBe(11 * 60 + 30.5);
  });

  it("returns null and stops ticking while inactive", () => {
    const { result } = renderHook(() => useCurrentTimeTicker(false, 1000));

    expect(result.current).toBeNull();

    mocks.getCurrentTimeFractionalMinutes.mockReturnValue(11 * 60 + 31);
    act(() => vi.advanceTimersByTime(5000));

    expect(result.current).toBeNull();
    expect(mocks.getCurrentTimeFractionalMinutes).not.toHaveBeenCalled();
  });

  it("clears the value when deactivated", () => {
    const { result, rerender } = renderHook(
      ({ active }) => useCurrentTimeTicker(active, 1000),
      { initialProps: { active: true } },
    );

    expect(result.current).toBe(11 * 60 + 30);

    rerender({ active: false });

    expect(result.current).toBeNull();
  });
});
