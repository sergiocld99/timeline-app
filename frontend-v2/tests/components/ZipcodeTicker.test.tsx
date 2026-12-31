import type { MonthlyStats, PlacesVisited } from "@/types/travel";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import ZipcodeTicker from "@/components/dashboard/ZipcodeTicker";

import { setHidden } from "../helpers/pageVisibility";

vi.mock("@/i18n/routing", () => ({ Link: "a" }));

const monthlyStats = { "2026-12": { zipcodes: ["1000", "2000", "3000"] } } as unknown as MonthlyStats;
const currentPlaces = { zipcodes: ["1000", "2000", "3000"], data: {} } as unknown as PlacesVisited;

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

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

it("starts at a random place and loops back to the first one", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.99);
  const onChange = vi.fn();
  render(<ZipcodeTicker monthlyStats={monthlyStats} currentPlaces={currentPlaces} onActiveZipcodeChange={onChange} />);
  expect(onChange).toHaveBeenLastCalledWith("3000");

  advance(7000);
  expect(onChange).toHaveBeenLastCalledWith("1000");
});

it("stays on the same place while hovered", () => {
  const onChange = vi.fn();
  render(<ZipcodeTicker monthlyStats={monthlyStats} currentPlaces={currentPlaces} onActiveZipcodeChange={onChange} />);

  fireEvent.mouseEnter(screen.getByText(/1000/));
  advance(20000);
  expect(onChange).toHaveBeenLastCalledWith("1000");
});
