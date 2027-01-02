import type { ReactNode } from "react";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import TopPlacesByMonths from "@/components/dashboard/TopPlacesByMonths";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: { weight: string }) => (values ? `${key} ${values.weight}` : key),
}));
vi.mock("@/i18n/routing", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

const monthlyStats = { "2026-12": { km: 100, minutes: 60, count: 4, zipcodes: ["HOME", "B", "A"] } };

const buildPlace = (zipcode: string) => ({
  zipcode, name: `Place ${zipcode}`, id: zipcode, monthKeys: ["2026-12"], kmByMonth: { "2026-12": 10 }
});

const topPlaces = [buildPlace("B"), buildPlace("A")];

afterEach(cleanup);

describe("TopPlacesByMonths", () => {
  it("shows the places in the order of the stats service", () => {
    render(<TopPlacesByMonths topPlaces={topPlaces} monthlyStats={monthlyStats} />);

    const places = screen.getAllByRole("link").filter(link => link.getAttribute("href")?.startsWith("/travels/to/"));
    expect(places.map(link => link.textContent)).toEqual(["B", "A"]);
  });

  it("shows the weight and that the home is excluded", () => {
    render(<TopPlacesByMonths topPlaces={topPlaces} weight={40.8} monthlyStats={monthlyStats} home="Home" />);

    expect(screen.getByText("topPlacesWeight 41% · homeExcluded")).toBeTruthy();
  });

  it("does not mention the home when there is none", () => {
    render(<TopPlacesByMonths topPlaces={topPlaces} weight={50} monthlyStats={monthlyStats} />);

    expect(screen.getByText("topPlacesWeight 50%")).toBeTruthy();
  });

  it("hides the weight when every travel has 0 km", () => {
    render(<TopPlacesByMonths topPlaces={topPlaces} weight={null} monthlyStats={monthlyStats} home="Home" />);

    expect(screen.getByText("homeExcluded")).toBeTruthy();
    expect(screen.queryByText(/topPlacesWeight/)).toBeNull();
  });

  it("renders nothing without places", () => {
    const { container } = render(<TopPlacesByMonths topPlaces={[]} monthlyStats={{}} />);

    expect(container.innerHTML).toBe("");
  });
});
