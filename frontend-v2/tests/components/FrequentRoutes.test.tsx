import type { ReactNode } from "react";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import FrequentRoutes from "@/components/dashboard/FrequentRoutes";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, string | number>) => [key, ...Object.values(values ?? {})].join(" "),
}));
vi.mock("@/i18n/routing", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

const range = { currentFrom: "2026-02-01T00:00:00.000Z", currentTo: "2026-12-24T23:59:59.999Z" };

afterEach(cleanup);

describe("FrequentRoutes", () => {
  it("links each route to its travels in the dashboard's date range", () => {
    render(<FrequentRoutes topRoutes={[{ route: "A ↔ B", count: 3, locationIds: ["a", "b"] }]} {...range} />);

    expect(screen.getByRole("link", { name: "A ↔ B" }).getAttribute("href"))
      .toBe("/travels/between/a/b?dateFrom=2026-02-01&dateTo=2026-12-24");
  });

  it("shows plain text when the stats service sends no IDs", () => {
    render(<FrequentRoutes topRoutes={[{ route: "A ↔ B", count: 3 }]} {...range} />);

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("A ↔ B")).toBeTruthy();
  });

  it.each([
    { weight: 26.7, text: "topRoutesWeightDiff 13 less", arrow: /trending-down/ },
    { weight: 50, text: "topRoutesWeightDiff 10 more", arrow: /trending-up/ },
    { weight: 40.2, text: "topRoutesWeightDiff 0 same", arrow: /^$/ },
  ])("compares a $weight% share with 40% in the previous year", ({ weight, text, arrow }) => {
    render(<FrequentRoutes topRoutes={[{ route: "A ↔ B", count: 3 }]} weight={weight} prevWeight={40} {...range} />);

    const diff = screen.getByText(text);
    expect(diff.title).toBe("previousYear: 40%");
    expect(diff.querySelector("svg")?.getAttribute("class") ?? "").toMatch(arrow);
  });

  it("does not compare with a previous year without travels", () => {
    render(<FrequentRoutes topRoutes={[{ route: "A ↔ B", count: 27 }]} weight={27} prevWeight={null} {...range} />);

    expect(screen.getByText("topRoutesWeight 27%")).toBeTruthy();
    expect(screen.queryByText(/topRoutesWeightDiff/)).toBeNull();
  });

  it("hides the share when there are no travels to divide by", () => {
    render(<FrequentRoutes topRoutes={[]} weight={null} {...range} />);

    expect(screen.queryByText(/topRoutesWeight/)).toBeNull();
  });
});
