import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useCurrentTimeFilterSync from "@/hooks/useCurrentTimeFilterSync";

const now = 11 * 60 + 30;

const mocks = vi.hoisted(() => ({
  getCurrentTimeFractionalMinutes: vi.fn(() => 0),
}));

vi.mock("@/utils/travelCurrentTime", () => ({
  getCurrentTimeFractionalMinutes: mocks.getCurrentTimeFractionalMinutes,
}));

const setClock = (minutes: number, seconds: number) => {
  const date = new Date(Date.UTC(2026, 0, 1, 0, 0, 0, 0));
  date.setUTCMinutes(minutes);
  date.setUTCSeconds(seconds);
  vi.setSystemTime(date);
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  mocks.getCurrentTimeFractionalMinutes.mockImplementation(() => {
    const now = new Date();
    return now.getUTCHours() * 60 + now.getUTCMinutes()
      + now.getUTCSeconds() / 60 + now.getUTCMilliseconds() / 60000;
  });
  setClock(now, 30);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useCurrentTimeFilterSync", () => {
  it("reapplies the filter when the clock crosses the next minute", () => {
    const onFilter = vi.fn();

    renderHook(() => useCurrentTimeFilterSync(now, onFilter));

    act(() => vi.advanceTimersByTime(29_999));
    expect(onFilter).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(onFilter).toHaveBeenCalledWith({ type: "currentTime", value: now + 1 });
  });

  it("does nothing while the current-time filter is inactive", () => {
    const onFilter = vi.fn();

    renderHook(() => useCurrentTimeFilterSync(null, onFilter));
    act(() => vi.advanceTimersByTime(60_000));

    expect(onFilter).not.toHaveBeenCalled();
    expect(mocks.getCurrentTimeFractionalMinutes).not.toHaveBeenCalled();
  });
});
