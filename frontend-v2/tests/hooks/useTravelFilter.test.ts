import type { Travel } from "@/types/travel";

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import useTravelFilter from "@/hooks/useTravelFilter";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("@/utils/date", () => ({
  translateDay: (day: string) => day,
}));

const travel = (id: string, line?: string, modeOfTransport = "bus") =>
  ({ _id: id, line, modeOfTransport }) as unknown as Travel;

const timedTravel = (id: string, startMinutes: number, spanMinutes: number, line?: string) => ({
  ...travel(id, line),
  timeWindow: {
    startMinutes,
    endMinutes: startMinutes + spanMinutes,
    spanMinutes,
    wrapsMidnight: false,
  },
}) as unknown as Travel;

afterEach(cleanup);

describe("useTravelFilter line filter", () => {
  const travels = [
    travel("1", "152"),
    travel("2", "60"),
    travel("3", "152"),
    travel("4", "152", "car"), // a stray line on a non-bus travel must not match
    travel("5"),
  ];

  it("keeps only bus travels from the selected line and exposes it as the applied filter", () => {
    const { result } = renderHook(() => useTravelFilter(travels));

    act(() => result.current.onFilter({ type: "line", value: "152" }));

    expect(result.current.filteredTravels.map(t => t._id)).toEqual(["1", "3"]);
    expect(result.current.appliedFilter).toBe("152");
  });

  it("restores all travels when the filter is cleared", () => {
    const { result } = renderHook(() => useTravelFilter(travels));

    act(() => result.current.onFilter({ type: "line", value: "152" }));
    act(() => result.current.onFilter());

    expect(result.current.filteredTravels).toEqual(travels);
    expect(result.current.appliedFilter).toBeNull();
  });
});

describe("useTravelFilter current-time filter", () => {
  const now = 11 * 60 + 30;
  const travels = [
    timedTravel("active", 11 * 60, 60, "152"),
    timedTravel("future", 12 * 60, 60, "60"),
  ];

  it("keeps only travels active at that minute and exposes the HH:MM filter name", () => {
    const { result } = renderHook(() => useTravelFilter(travels));

    act(() => result.current.onFilter({ type: "currentTime", value: now }));

    expect(result.current.filteredTravels.map(t => t._id)).toEqual(["active"]);
    expect(result.current.appliedFilter).toBe("11:30");
    expect(result.current.currentTimeMinutes).toBe(now);
  });

  it("clears the clock filter when the filter is removed", () => {
    const { result } = renderHook(() => useTravelFilter(travels));

    act(() => result.current.onFilter({ type: "currentTime", value: now }));
    act(() => result.current.onFilter());

    expect(result.current.filteredTravels).toEqual(travels);
    expect(result.current.appliedFilter).toBeNull();
    expect(result.current.currentTimeMinutes).toBeNull();
  });

  it("clears the clock state when another filter replaces it", () => {
    const { result } = renderHook(() => useTravelFilter(travels));

    act(() => result.current.onFilter({ type: "currentTime", value: now }));
    act(() => result.current.onFilter({ type: "line", value: "60" }));

    expect(result.current.filteredTravels.map(t => t._id)).toEqual(["future"]);
    expect(result.current.appliedFilter).toBe("60");
    expect(result.current.currentTimeMinutes).toBeNull();
  });
});
