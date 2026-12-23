import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useTravels from "@/hooks/useTravels";

const { travelServiceMock, dateRange, user } = vi.hoisted(() => ({
  travelServiceMock: { getAll: vi.fn(), update: vi.fn(), delete: vi.fn() },
  // Stable object identities: useTravels' refetch callback depends on them.
  dateRange: { dateFrom: "2026-01-01T00:00", dateTo: "2026-01-31T20:59" },
  user: { currentUser: { userId: 2 }, loading: false, error: null as unknown, reloadUser: vi.fn() },
}));

vi.mock("@/contexts/DateRangeContext", () => ({
  useDateRange: () => dateRange,
}));

vi.mock("@/contexts/UserContext", () => ({
  useUser: () => user,
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));

vi.mock("@/services/TravelService", () => ({
  default: travelServiceMock,
}));

beforeEach(() => {
  travelServiceMock.getAll.mockReset();
  travelServiceMock.getAll.mockResolvedValue({ travels: [] });
  Object.assign(user, { loading: false, error: null });
  user.reloadUser.mockReset();
});

afterEach(cleanup);

describe("useTravels modeOfTransport filter", () => {
  it("forwards the requested mode to the service", async () => {
    const { result } = renderHook(() => useTravels('duration', '', '', 'bus', true));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(travelServiceMock.getAll).toHaveBeenCalledTimes(1);
    expect(travelServiceMock.getAll).toHaveBeenCalledWith(expect.objectContaining({
      dateFrom: "2026-01-01T00:00",
      dateTo: "2026-01-31T20:59",
      modeOfTransport: "bus",
      includeByLine: true,
      userId: 2,
    }));
  });

  it("sends no mode filter by default", async () => {
    renderHook(() => useTravels());

    await waitFor(() => expect(travelServiceMock.getAll).toHaveBeenCalledTimes(1));

    expect(travelServiceMock.getAll).toHaveBeenCalledWith(expect.objectContaining({
      modeOfTransport: '',
      includeByLine: false,
    }));
  });
});

describe("useTravels load errors", () => {
  it("exposes the load error and clears it when the retry succeeds", async () => {
    const loadError = new Error("Network Error");
    travelServiceMock.getAll.mockRejectedValueOnce(loadError);
    const { result } = renderHook(() => useTravels());

    await waitFor(() => expect(result.current.error).toBe(loadError));
    expect(result.current.loading).toBe(false);

    travelServiceMock.getAll.mockResolvedValue({ travels: [{ _id: "travel-1" }] });
    act(() => result.current.retry(["cross-1"]));

    await waitFor(() => expect(result.current.error).toBeNull());
    expect(result.current.travels.travels).toHaveLength(1);
    expect(travelServiceMock.getAll).toHaveBeenLastCalledWith(expect.objectContaining({ crossIds: ["cross-1"] }));
  });

  it.each(["update", "delete"] as const)("throws %s failures without reporting a load error", async (method) => {
    const failure = new Error("Rejected");
    travelServiceMock[method].mockRejectedValueOnce(failure);
    const { result } = renderHook(() => useTravels());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      const request = method === "update"
        ? result.current.updateTravel("travel-1", {})
        : result.current.deleteTravel("travel-1");
      await expect(request).rejects.toBe(failure);
    });

    expect(result.current.error).toBeNull();
  });

  it("reports a user load failure and retries the user instead of the travels", () => {
    const userError = new Error("Network Error");
    Object.assign(user, { loading: true, error: userError });
    const { result } = renderHook(() => useTravels());

    expect(result.current.error).toBe(userError);
    expect(result.current.loading).toBe(false);

    act(() => result.current.retry());

    expect(user.reloadUser).toHaveBeenCalledOnce();
    expect(travelServiceMock.getAll).not.toHaveBeenCalled();
  });
});
