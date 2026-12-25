import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import DashboardRangePicker from "@/components/dashboard/DashboardRangePicker";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/i18n/routing", () => ({
  usePathname: () => "/",
  useRouter: () => ({ replace }),
}));

const setRange = (from: string, to: string) => {
  fireEvent.change(screen.getByLabelText("fromLabel"), { target: { value: from } });
  fireEvent.change(screen.getByLabelText("toLabel"), { target: { value: to } });
};

const getApplyButton = () => screen.getByRole<HTMLButtonElement>("button", { name: "applyRange" });

beforeEach(() => {
  replace.mockReset();
  render(<DashboardRangePicker defaultFrom="2026-02-01T00:00:00.000Z" defaultTo="2026-12-24T23:59:59.999Z" />);
  fireEvent.click(screen.getByRole("button"));
});

afterEach(cleanup);

describe("DashboardRangePicker", () => {
  it("explains why the range cannot be applied as soon as it is too wide", () => {
    expect(screen.queryByRole("alert")).toBeNull();

    setRange("2025-03-01", "2026-02-01");

    expect(screen.getByRole("alert").textContent).toBe("maxRangeMessage");
    expect(getApplyButton().disabled).toBe(true);
  });

  it("hides the message and applies the range once it fits", () => {
    setRange("2025-03-01", "2026-02-01");
    setRange("2025-03-01", "2026-01-31");

    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(getApplyButton());
    expect(replace).toHaveBeenCalledWith("/?from=2025-03-01&to=2026-01-31");
  });

  it("still asks for both dates when one is missing", () => {
    setRange("", "2026-01-31");
    fireEvent.click(getApplyButton());

    expect(screen.getByRole("alert").textContent).toBe("emptyRange");
    expect(replace).not.toHaveBeenCalled();
  });
});
