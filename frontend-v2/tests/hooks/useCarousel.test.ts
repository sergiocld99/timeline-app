import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useCarousel from "@/hooks/useCarousel";

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => { vi.useFakeTimers(); });

const setHidden = (hidden: boolean) => act(() => {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  document.dispatchEvent(new Event("visibilitychange"));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("useCarousel", () => {
  it("advances on every interval and loops back to the first slide", () => {
    const { result } = renderHook(() => useCarousel(3, 1000));
    expect(result.current).toMatchObject({ active: 0, previous: null });

    advance(1000);
    expect(result.current).toMatchObject({ active: 1, previous: 0 });

    advance(1000);
    advance(1000);
    expect(result.current).toMatchObject({ active: 0, previous: 2 });
  });

  it("stops while paused and gives the slide its full time afterwards", () => {
    const { result, rerender } = renderHook(({ isPaused }) => useCarousel(3, 1000, isPaused), { initialProps: { isPaused: false } });

    advance(900);
    rerender({ isPaused: true });
    advance(5000);
    expect(result.current.active).toBe(0);

    rerender({ isPaused: false });
    advance(900);
    expect(result.current.active).toBe(0);
    advance(100);
    expect(result.current.active).toBe(1);
  });

  it("stops while the tab is hidden and gives the slide its full time on return", () => {
    const { result } = renderHook(() => useCarousel(3, 1000));

    advance(900);
    setHidden(true);
    advance(60000);
    expect(result.current).toMatchObject({ active: 0, previous: null });

    setHidden(false);
    advance(900);
    expect(result.current.active).toBe(0);
    advance(100);
    expect(result.current.active).toBe(1);
  });

  it("restarts the interval after a manual change", () => {
    const { result } = renderHook(() => useCarousel(3, 1000));

    advance(900);
    act(() => result.current.goTo(2));
    expect(result.current).toMatchObject({ active: 2, previous: 0 });

    advance(900);
    expect(result.current.active).toBe(2);
  });

  it("does not rotate a single slide", () => {
    const { result } = renderHook(() => useCarousel(1, 1000));

    advance(5000);
    expect(result.current).toMatchObject({ active: 0, previous: null });
  });

  it("goes back to the first slide when the active one disappears", () => {
    const { result, rerender } = renderHook(({ count }) => useCarousel(count, 1000), { initialProps: { count: 3 } });
    act(() => result.current.goTo(2));

    rerender({ count: 2 });
    expect(result.current.active).toBe(0);
  });
});
