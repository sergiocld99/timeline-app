import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import DateRangeSelector from "@/components/selectors/DateRangeSelector";
import { DateRangeProvider, useDateRange } from "@/contexts/DateRangeContext";

const params = new URLSearchParams("dateFrom=2026-11-20&dateTo=2026-12-25");

vi.mock("next/navigation", () => ({ useSearchParams: () => params }));
vi.mock("@/i18n/routing", () => ({ usePathname: () => "/travels" }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/components/buttons/NextWeekBtn", () => ({
  default: ({ handleClick }: { handleClick: () => void }) => <button onClick={handleClick}>next week</button>,
}));

const AppliedRange = () => {
  const { dateFrom, dateTo } = useDateRange();
  return <output>{dateFrom} {dateTo}</output>;
};

const applied = () => screen.getByRole("status").textContent;
const setDates = (from: string, to: string) => {
  fireEvent.change(screen.getByLabelText("from"), { target: { value: from } });
  fireEvent.change(screen.getByLabelText("to"), { target: { value: to } });
};
const applyButton = () => screen.getByRole<HTMLButtonElement>("button", { name: /apply/i });

beforeEach(() => {
  render(<DateRangeProvider><DateRangeSelector /><AppliedRange /></DateRangeProvider>);
});

afterEach(cleanup);

it("applies whole dates and keeps them in the URL", () => {
  setDates("2026-12-01", "2026-12-01");
  fireEvent.click(applyButton());

  expect(applied()).toBe("2026-12-01 2026-12-01");
  expect(window.location.search).toBe("?dateFrom=2026-12-01&dateTo=2026-12-01");
});

it("moves both dates by a week", () => {
  fireEvent.click(screen.getAllByText("next week")[0]);

  expect(applied()).toBe("2026-11-27 2027-01-01");
});

it("does not apply an inverted or empty range", () => {
  setDates("2026-12-10", "2026-12-07");
  expect(applyButton().disabled).toBe(true);

  setDates("", "2026-12-07");
  expect(applyButton().disabled).toBe(true);
  expect(applied()).toBe("2026-11-20 2026-12-25");
});
