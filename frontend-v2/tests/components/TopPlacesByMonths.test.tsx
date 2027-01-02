import type { ReactNode } from "react";
import type { MonthlyStats } from "@/types/travel";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import TopPlacesByMonths from "@/components/dashboard/TopPlacesByMonths";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: { weight: string }) => (values ? `${key} ${values.weight}` : key),
}));
vi.mock("@/i18n/routing", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

const buildMonth = (kmByZipcode?: Record<string, number>) => ({
  km: 100, minutes: 60, count: 4, zipcodes: ["HOME", "A", "B"], kmByZipcode
});

const buildPlace = (name: string) => ({ id: name, name, months: [], latitude: 0, longitude: 0 });

const placesVisited = {
  count: 3,
  zipcodes: ["HOME", "A", "B"],
  data: { HOME: buildPlace("Home"), A: buildPlace("Place A"), B: buildPlace("Place B") }
};

const renderCard = (monthlyStats: MonthlyStats, home?: string, totalDistance = 200) => render(
  <TopPlacesByMonths monthlyStats={monthlyStats} placesVisited={placesVisited} home={home} totalDistance={totalDistance} />
);

afterEach(cleanup);

describe("TopPlacesByMonths", () => {
  it("shows the share of the total km in its cells, without the km back home", () => {
    const month = buildMonth({ HOME: 50, A: 30, B: 11 });
    renderCard({ "2026-11": month, "2026-12": month }, "Home");

    expect(screen.getByText("topPlacesWeight 41% · homeExcluded")).toBeTruthy();
  });

  it("does not mention the home when there is none", () => {
    renderCard({ "2026-12": buildMonth({ HOME: 50, A: 30, B: 20 }) });

    expect(screen.getByText("topPlacesWeight 50%")).toBeTruthy();
  });

  it("hides the weight when the stats service sends no km per place", () => {
    renderCard({ "2026-12": buildMonth() }, "Home");

    expect(screen.getByText("homeExcluded")).toBeTruthy();
  });

  it("hides the weight when every travel has 0 km", () => {
    renderCard({ "2026-12": buildMonth({ HOME: 0, A: 0, B: 0 }) }, "Home", 0);

    expect(screen.getByText("homeExcluded")).toBeTruthy();
    expect(screen.queryByText(/topPlacesWeight/)).toBeNull();
  });
});
