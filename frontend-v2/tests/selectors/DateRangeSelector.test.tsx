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
vi.mock("@/components/buttons/PreviousWeekBtn", () => ({
  default: ({ handleClick }: { handleClick: () => void }) => <button onClick={handleClick}>previous week</button>,
}));
vi.mock("@/components/buttons/PreviousMonthBtn", () => ({
  default: ({ handleClick }: { handleClick: () => void }) => <button onClick={handleClick}>previous month</button>,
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
const weekButton = () => screen.getByRole<HTMLButtonElement>("button", { name: "week" });
const isWeekOn = () => weekButton().getAttribute("aria-pressed");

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

it("turns the week mode on and moves between the weeks of the month", () => {
  expect(isWeekOn()).toBe("false");

  fireEvent.click(weekButton());
  expect(isWeekOn()).toBe("true");
  expect(applied()).toBe("2026-12-22 2026-12-31");
  expect(window.location.search).toBe("?dateFrom=2026-12-22&dateTo=2026-12-31");

  fireEvent.click(screen.getAllByText("previous week")[0]);
  expect(applied()).toBe("2026-12-15 2026-12-21");

  fireEvent.click(screen.getAllByText("previous month")[0]);
  expect(applied()).toBe("2026-11-15 2026-11-21");
  expect(isWeekOn()).toBe("true");
});

it("keeps the range when the week mode is turned off, and moves by 7 days again", () => {
  fireEvent.click(weekButton());
  fireEvent.click(weekButton());
  expect(isWeekOn()).toBe("false");
  expect(applied()).toBe("2026-12-22 2026-12-31");

  fireEvent.click(screen.getAllByText("next week")[0]);
  expect(applied()).toBe("2026-12-29 2027-01-07");
});

it("turns the week mode off when other dates are applied or the range is reset", () => {
  fireEvent.click(weekButton());
  setDates("2026-12-01", "2026-12-07");
  fireEvent.click(applyButton());
  expect(isWeekOn()).toBe("false");

  fireEvent.click(weekButton());
  expect(isWeekOn()).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "purge" }));
  expect(isWeekOn()).toBe("false");
});

it("uses the end date on screen for the week, and needs it to be valid", () => {
  setDates("2026-12-22", "2026-11-10");
  fireEvent.click(weekButton());
  expect(applied()).toBe("2026-11-08 2026-11-14");

  fireEvent.click(weekButton());
  setDates("2026-11-08", "");
  expect(weekButton().disabled).toBe(true);
});

it("does not apply an inverted or empty range", () => {
  setDates("2026-12-10", "2026-12-07");
  expect(applyButton().disabled).toBe(true);

  setDates("", "2026-12-07");
  expect(applyButton().disabled).toBe(true);
  expect(applied()).toBe("2026-11-20 2026-12-25");
});
