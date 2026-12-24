import type { ReactNode } from "react";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import FrequentRoutes from "@/components/dashboard/FrequentRoutes";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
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
});
