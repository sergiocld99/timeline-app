import type { FormEvent, ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useTravelCreator from "@/hooks/useTravelCreator";

const { travelServiceMock, user } = vi.hoisted(() => ({
  travelServiceMock: { getMostRecent: vi.fn(), suggestDestination: vi.fn(), findLastTravel: vi.fn(), create: vi.fn() },
  user: { currentUser: { userId: 1 }, loading: false },
}));

vi.mock("@/contexts/UserContext", () => ({ useUser: () => user }));
vi.mock("@/services/TravelService", () => ({ default: travelServiceMock }));
vi.mock("@/services/VisitService", () => ({ default: { persistIfNeeded: vi.fn() } }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const lastTravelTo = (destination: string) => ({ destination: { _id: destination } });

const renderCreator = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000 } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(() => useTravelCreator(), { wrapper });
};

beforeEach(() => {
  vi.resetAllMocks();
  Object.assign(user, { currentUser: { userId: 1 }, loading: false });
  travelServiceMock.getMostRecent.mockResolvedValue(lastTravelTo("home"));
  travelServiceMock.suggestDestination.mockResolvedValue(null);
  travelServiceMock.findLastTravel.mockResolvedValue(null);
});

afterEach(cleanup);

describe("useTravelCreator origin suggestion", () => {
  it("starts at the destination of the last travel without suggesting a destination yet", async () => {
    const { result } = renderCreator();

    await waitFor(() => expect(result.current.formData.origin).toBe("home"));
    expect(travelServiceMock.getMostRecent).toHaveBeenCalledWith(1);
    expect(travelServiceMock.suggestDestination).not.toHaveBeenCalled();
  });

  it("suggests a destination from the suggested origin once the start time changes", async () => {
    travelServiceMock.suggestDestination.mockResolvedValue({ destination: "work", durationMinutes: 30 });
    const { result } = renderCreator();
    await waitFor(() => expect(result.current.formData.origin).toBe("home"));

    await act(() => result.current.handleChange("startTime", "2026-12-30T08:00"));

    await waitFor(() => expect(result.current.formData).toMatchObject({ destination: "work", endTime: "2026-12-30T08:30" }));
    expect(travelServiceMock.suggestDestination).toHaveBeenCalledWith("home", "2026-12-30T08:00", 1);
  });

  it("keeps the origin chosen before the last travel arrives", async () => {
    let resolve: (travel: unknown) => void = () => {};
    travelServiceMock.getMostRecent.mockReturnValue(new Promise(r => { resolve = r; }));
    const { result } = renderCreator();

    await act(() => result.current.handleChange("origin", "gym"));
    act(() => resolve(lastTravelTo("home")));

    await waitFor(() => expect(result.current.lastTravel).not.toBeNull());
    expect(result.current.formData.origin).toBe("gym");
  });

  it("follows the user while the origin was not chosen, even after editing other fields", async () => {
    const { result, rerender } = renderCreator();
    await waitFor(() => expect(result.current.formData.origin).toBe("home"));
    await act(() => result.current.handleChange("price", "100"));

    travelServiceMock.getMostRecent.mockResolvedValue(lastTravelTo("office"));
    user.currentUser = { userId: 2 };
    rerender();

    await waitFor(() => expect(result.current.formData.origin).toBe("office"));
    expect(result.current.formData.price).toBe("100");
  });

  it("leaves the origin empty when there is no recent travel", async () => {
    travelServiceMock.getMostRecent.mockResolvedValue(null);
    const { result } = renderCreator();

    await waitFor(() => expect(travelServiceMock.getMostRecent).toHaveBeenCalled());
    expect(result.current.formData.origin).toBe("");
  });

  it("submits the suggested origin and refreshes the last travel", async () => {
    const { result } = renderCreator();
    await waitFor(() => expect(result.current.formData.origin).toBe("home"));
    await act(() => result.current.handleChange("startTime", "2026-12-30T08:00"));
    await act(() => result.current.handleChange("endTime", "08:30"));
    await act(() => result.current.handleChange("destination", "work"));

    await act(() => result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as FormEvent<HTMLFormElement>));

    expect(travelServiceMock.create).toHaveBeenCalledWith(expect.objectContaining({ origin: "home", destination: "work" }), 1);
    expect(result.current.formData.origin).toBe("work");
    await waitFor(() => expect(travelServiceMock.getMostRecent).toHaveBeenCalledTimes(2));
  });
});
