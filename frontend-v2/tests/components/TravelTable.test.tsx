import type { Travel } from "@/types/travel";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import TravelTable from "@/components/tables/TravelTable";

vi.mock("next-intl", () => ({
  useTranslations: (namespace?: string) => (key: string) => (namespace ? `${namespace}.${key}` : key),
}));
vi.mock("@/contexts/DateRangeContext", () => ({
  useDateRange: () => ({ dateFrom: "2026-01-01", dateTo: "2026-01-31", daysRange: 31 }),
}));
vi.mock("@/contexts/UserContext", () => ({ useUser: () => ({ currentUser: null }) }));
vi.mock("@/hooks/useTravelStats", () => ({ useTravelStats: () => ({ stats: undefined }) }));
vi.mock("@/components/selectors/DateRangeSelector", () => ({ default: () => null }));
vi.mock("@/components/selectors/CrossSelector", () => ({ default: () => null, FILTER_ALL: "all" }));
vi.mock("@/components/selectors/TravelSortSelector", () => ({
  default: () => null,
  sortTravels: (travels: Travel[]) => travels,
}));
vi.mock("@/components/mobile/TravelListContent", () => ({ default: () => null }));
vi.mock("@/components/tables/TravelTableContent", () => ({
  default: ({ travels }: { travels: Travel[] }) => <div data-testid="rows">{travels.length}</div>,
}));

const travel = { _id: "travel-1" } as Travel;

afterEach(cleanup);

describe("TravelTable load states", () => {
  it("shows the empty message only after a successful load", () => {
    const { rerender } = render(<TravelTable travels={[]} isLoading />);
    expect(screen.getByText("Common.loading")).toBeTruthy();
    expect(screen.queryByText("Travels.noTravelsFound")).toBeNull();

    rerender(<TravelTable travels={[]} />);
    expect(screen.getByText("Travels.noTravelsFound")).toBeTruthy();
  });

  it("shows the error with a retry button instead of the empty message", () => {
    const onRetry = vi.fn();
    render(<TravelTable travels={[]} hasLoadError onRetry={onRetry} />);

    expect(screen.getByRole("alert").textContent).toContain("Travels.loadError");
    expect(screen.queryByText("Travels.noTravelsFound")).toBeNull();

    fireEvent.click(screen.getByText("Actions.retry"));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("hides the table when loading fails without travels", () => {
    const { rerender } = render(<TravelTable travels={[]} hasLoadError />);
    expect(screen.queryByTestId("rows")).toBeNull();

    rerender(<TravelTable travels={[]} />);
    expect(screen.getByTestId("rows")).toBeTruthy();
  });

  it("keeps the loaded rows and disables the button while retrying", () => {
    render(<TravelTable travels={[travel]} hasLoadError isLoading onRetry={vi.fn()} />);

    expect(screen.getByTestId("rows").textContent).toBe("1");
    expect(screen.getByRole("button", { name: "Actions.retry" }).hasAttribute("disabled")).toBe(true);
  });
});
