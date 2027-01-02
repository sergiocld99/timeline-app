import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import CreatorPageClient from "@/components/pages/CreatorPageClient";

const failing = vi.hoisted(() => ({ location: false, travel: false }));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/hooks/useLocations", () => ({ default: () => ({ locations: [] }) }));
vi.mock("@/hooks/useCrosses", () => ({ default: () => ({ crosses: [] }) }));
vi.mock("@/components/forms/LocationForm", () => ({
  default: () => {
    if (failing.location) throw new Error("location form failed");
    return <input aria-label="location" />;
  },
}));
vi.mock("@/components/forms/TravelForm", () => ({
  default: () => {
    if (failing.travel) throw new Error("travel form failed");
    return <input aria-label="travel" />;
  },
}));

beforeEach(() => {
  Object.assign(failing, { location: false, travel: false });
  // React logs every caught render error.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("keeps the travel being loaded when the location form fails, and recovers on retry", () => {
  const { rerender } = render(<CreatorPageClient />);
  fireEvent.change(screen.getByLabelText("travel"), { target: { value: "half-typed" } });

  failing.location = true;
  rerender(<CreatorPageClient />);
  expect(screen.getByRole("alert").textContent).toContain("addLocation");
  expect(screen.getByLabelText<HTMLInputElement>("travel").value).toBe("half-typed");

  failing.location = false;
  fireEvent.click(screen.getByRole("button", { name: "retry" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByLabelText("location")).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>("travel").value).toBe("half-typed");
});

it("keeps the location form available when the travel form fails", () => {
  failing.travel = true;
  render(<CreatorPageClient />);

  expect(screen.getByRole("alert").textContent).toContain("addTravel");
  expect(screen.getByLabelText("location")).toBeTruthy();
});
