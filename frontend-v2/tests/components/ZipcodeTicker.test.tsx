import type { MonthlyStats, PlacesVisited } from "@/types/travel";

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import ZipcodeTicker from "@/components/dashboard/ZipcodeTicker";

vi.mock("@/i18n/routing", () => ({ Link: "a" }));

const monthlyStats = { "2026-12": { zipcodes: ["1000", "2000", "3000"] } } as unknown as MonthlyStats;
const currentPlaces = { zipcodes: ["1000", "2000", "3000"], data: {} } as unknown as PlacesVisited;

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

const setHidden = (hidden: boolean) => act(() => {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  document.dispatchEvent(new Event("visibilitychange"));
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("stays on the same place while the tab is hidden", () => {
  const onChange = vi.fn();
  render(<ZipcodeTicker monthlyStats={monthlyStats} currentPlaces={currentPlaces} onActiveZipcodeChange={onChange} />);

  advance(7000);
  expect(onChange).toHaveBeenLastCalledWith("2000");

  setHidden(true);
  advance(7000);
  expect(onChange).toHaveBeenLastCalledWith("2000");

  setHidden(false);
  advance(6900);
  expect(onChange).toHaveBeenLastCalledWith("2000");
  advance(100);
  expect(onChange).toHaveBeenLastCalledWith("3000");
});
