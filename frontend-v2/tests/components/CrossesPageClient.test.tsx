import type { Cross } from "@/types/cross";

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CrossesPageClient from "@/components/pages/CrossesPageClient";

const { toastMock, removeMock, crosses } = vi.hoisted(() => ({
  toastMock: { error: vi.fn(), success: vi.fn() },
  removeMock: vi.fn(),
  crosses: [{ _id: "cross-1", name: "UADE", latitude: -34.6, longitude: -58.4 } as Cross],
}));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

vi.mock("sonner", () => ({ toast: toastMock }));

vi.mock("@/components/forms/CrossForm", () => ({ default: () => null }));

vi.mock("@/hooks/useCrosses", () => ({
  default: () => ({ crosses, remove: removeMock }),
}));

// Desktop and mobile tables are both in the DOM; the first one is the desktop table.
const clickDelete = () => {
  fireEvent.click(screen.getAllByRole("button")[0]);
};

beforeEach(() => {
  Object.values(toastMock).forEach(fn => fn.mockReset());
  removeMock.mockReset();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("CrossesPageClient", () => {
  it("lists the crosses without selection checkboxes", () => {
    render(<CrossesPageClient />);

    expect(screen.getAllByText("UADE")).toHaveLength(2);
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  });

  it("deletes a cross after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    removeMock.mockResolvedValue(undefined);
    render(<CrossesPageClient />);

    clickDelete();

    expect(removeMock).toHaveBeenCalledWith("cross-1");
    await waitFor(() => expect(toastMock.success).toHaveBeenCalledWith("messages.deleteSuccess"));
  });

  it("does not delete when the confirmation is dismissed", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<CrossesPageClient />);

    clickDelete();

    expect(removeMock).not.toHaveBeenCalled();
  });
});
