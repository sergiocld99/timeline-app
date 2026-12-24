import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { usePlacesVisited } from "@/hooks/usePlacesVisited";

const { currentUser, queryCalls, getMonthlyPlaces, useSearchParamsMock } = vi.hoisted(() => ({
  currentUser: { userId: 2, name: "Test" },
  queryCalls: [] as Array<{ key: unknown[]; fn: () => Promise<unknown> }>,
  getMonthlyPlaces: vi.fn(),
  useSearchParamsMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => useSearchParamsMock(),
}));

vi.mock("@/contexts/UserContext", () => ({
  useUser: () => ({ currentUser, loading: false }),
}));

vi.mock("@tanstack/react-query", () => ({
  useQuery: (config: { queryKey: unknown[]; queryFn: () => Promise<unknown> }) => {
    queryCalls.push({ key: config.queryKey, fn: config.queryFn });
    return { data: undefined, isLoading: false, error: null };
  },
}));

vi.mock("@/services/StatsService", () => ({
  default: { getMonthlyPlaces },
}));

beforeEach(() => {
  queryCalls.length = 0;
  getMonthlyPlaces.mockReset().mockResolvedValue({});
  useSearchParamsMock.mockReturnValue(new URLSearchParams());
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-09-14T12:00:00.000Z"));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("usePlacesVisited", () => {
  it("defaults to whole days over the rolling 12-month window", async () => {
    renderHook(() => usePlacesVisited());

    const [current, prev] = queryCalls;
    expect(current.key).toEqual(["place_stats", "2025-10-01T00:00:00.000Z", "2026-09-14T23:59:59.999Z", currentUser]);
    expect(prev.key).toEqual(["place_stats_prev", "2024-10-01T00:00:00.000Z", "2025-09-14T23:59:59.999Z", currentUser]);

    await current.fn();
    expect(getMonthlyPlaces).toHaveBeenCalledWith("2025-10-01T00:00:00.000Z", "2026-09-14T23:59:59.999Z", 2);
  });

  it("pages the default window with ?offset=", () => {
    useSearchParamsMock.mockReturnValue(new URLSearchParams("offset=-1"));

    const { result } = renderHook(() => usePlacesVisited());

    expect(result.current.currentFrom).toBe("2025-09-01T00:00:00.000Z");
    expect(result.current.currentTo).toBe("2026-08-14T23:59:59.999Z");
  });

  it("keeps explicit from/to params", () => {
    useSearchParamsMock.mockReturnValue(new URLSearchParams("from=2026-03-01&to=2026-06-30"));

    const { result } = renderHook(() => usePlacesVisited());

    expect(result.current.currentFrom).toBe("2026-03-01T00:00:00.000Z");
    expect(result.current.currentTo).toBe("2026-06-30T23:59:59.999Z");
  });

  it("caps explicit ranges at 12 distinct months", () => {
    useSearchParamsMock.mockReturnValue(new URLSearchParams("from=2025-03-10&to=2026-12-31"));

    const { result } = renderHook(() => usePlacesVisited());

    expect(result.current.currentTo).toBe("2026-02-28T23:59:59.999Z");
  });
});
