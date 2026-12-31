import type { FocusEvent } from "react";

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import useCarousel from "@/hooks/useCarousel";

import { setHidden } from "../helpers/pageVisibility";

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => { vi.useFakeTimers(); });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("useCarousel", () => {
  it("advances on every interval and loops back to the first slide", () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));
    expect(result.current).toMatchObject({ active: 0, previous: null });

    advance(1000);
    expect(result.current).toMatchObject({ active: 1, previous: 0 });

    advance(1000);
    advance(1000);
    expect(result.current).toMatchObject({ active: 0, previous: 2 });
  });

  it("shows each slide for 6 seconds by default", () => {
    const { result } = renderHook(() => useCarousel(3));

    advance(5900);
    expect(result.current.active).toBe(0);
    advance(100);
    expect(result.current.active).toBe(1);
  });

  it("stops while hovered and gives the slide its full time afterwards", () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));

    advance(900);
    act(() => result.current.pauseHandlers.onMouseEnter());
    advance(5000);
    expect(result.current.active).toBe(0);

    act(() => result.current.pauseHandlers.onMouseLeave());
    advance(900);
    expect(result.current.active).toBe(0);
    advance(100);
    expect(result.current.active).toBe(1);
  });

  it("stops only for keyboard focus", () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));
    const focus = (isVisible: boolean) => act(() => {
      result.current.pauseHandlers.onFocus({ target: { matches: () => isVisible } } as unknown as FocusEvent);
    });

    focus(false);
    advance(1000);
    expect(result.current.active).toBe(1);

    focus(true);
    advance(5000);
    expect(result.current.active).toBe(1);

    act(() => result.current.pauseHandlers.onBlur());
    advance(1000);
    expect(result.current.active).toBe(2);
  });

  it("starts at the given slide without a leaving one", () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000, initialIndex: 2 }));
    expect(result.current).toMatchObject({ active: 2, previous: null });

    advance(1000);
    expect(result.current).toMatchObject({ active: 0, previous: 2 });
  });

  it("stops while the tab is hidden and gives the slide its full time on return", () => {
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));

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
    const { result } = renderHook(() => useCarousel(3, { intervalMs: 1000 }));

    advance(900);
    act(() => result.current.goTo(2));
    expect(result.current).toMatchObject({ active: 2, previous: 0 });

    advance(900);
    expect(result.current.active).toBe(2);
  });

  it("does not rotate a single slide", () => {
    const { result } = renderHook(() => useCarousel(1, { intervalMs: 1000 }));

    advance(5000);
    expect(result.current).toMatchObject({ active: 0, previous: null });
  });

  it("goes back to the first slide when the active one disappears", () => {
    const { result, rerender } = renderHook(({ count }) => useCarousel(count, { intervalMs: 1000 }), { initialProps: { count: 3 } });
    act(() => result.current.goTo(2));

    rerender({ count: 2 });
    expect(result.current.active).toBe(0);
  });
});
