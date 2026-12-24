import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { DateRangeProvider, useDateRange } from "@/contexts/DateRangeContext";

const { url } = vi.hoisted(() => ({ url: { pathname: "/", params: new URLSearchParams() } }));

vi.mock("next/navigation", () => ({ useSearchParams: () => url.params }));
vi.mock("@/i18n/routing", () => ({ usePathname: () => url.pathname }));

const Range = ({ id }: { id: string }) => {
  const { dateFrom, dateTo } = useDateRange();
  return <span data-testid={id}>{dateFrom} {dateTo}</span>;
};

const App = ({ withOwnRange = false }) => (
  <DateRangeProvider>
    <Range id="app" />
    {withOwnRange && <DateRangeProvider><Range id="page" /></DateRangeProvider>}
  </DateRangeProvider>
);

const goTo = (pathname: string, search = "") => {
  Object.assign(url, { pathname, params: new URLSearchParams(search) });
};
const text = (id: string) => screen.getByTestId(id).textContent;

const RANGE = "dateFrom=2025-02-01&dateTo=2025-03-31";
const EXPECTED = "2025-02-01T00:00 2025-03-31T23:59";

beforeEach(() => goTo("/"));
afterEach(cleanup);

it("reads the app-wide range from the URL on the Travels page", () => {
  const { rerender } = render(<App />);
  goTo("/travels", RANGE);
  rerender(<App />);

  expect(text("app")).toBe(EXPECTED);
});

it("keeps the app-wide range after visiting a route page", () => {
  const { rerender } = render(<App />);
  const initial = text("app");

  goTo("/travels/between/a/b", RANGE);
  rerender(<App withOwnRange />);
  expect(text("page")).toBe(EXPECTED);
  expect(text("app")).toBe(initial);

  goTo("/travels");
  rerender(<App />);
  expect(text("app")).toBe(initial);
});

it("keeps the default app-wide range when a route page is opened directly", () => {
  goTo("/travels/between/a/b", RANGE);
  render(<App withOwnRange />);

  expect(text("page")).toBe(EXPECTED);
  expect(text("app")).not.toBe(EXPECTED);
});
