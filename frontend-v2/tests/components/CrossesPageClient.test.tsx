import type { CheckedState } from "@radix-ui/react-checkbox";
import type { Cross } from "@/types/cross";

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CrossesPageClient from "@/components/pages/CrossesPageClient";

type CheckEditFn = (checked: CheckedState, item: Cross) => void;
type AddCrossesFn = (travelId: string) => Promise<void>;

const { toastMock, updateTravelMock, refetchTravelsMock, handlers } = vi.hoisted(() => ({
  toastMock: { info: vi.fn(), error: vi.fn(), success: vi.fn() },
  updateTravelMock: vi.fn(),
  refetchTravelsMock: vi.fn(),
  handlers: {
    onCheckEdit: undefined as CheckEditFn | undefined,
    onCheckOR: undefined as CheckEditFn | undefined,
    onAddCrosses: undefined as AddCrossesFn | undefined,
  },
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    `${key}${values ? `:${JSON.stringify(values)}` : ""}`,
}));

vi.mock("sonner", () => ({ toast: toastMock }));

vi.mock("@/components/forms/CrossForm", () => ({ default: () => null }));

vi.mock("@/components/tables/CrossTable", () => ({
  default: ({ onCheckEdit, onCheckOR }: { onCheckEdit?: CheckEditFn; onCheckOR?: CheckEditFn }) => {
    if (onCheckEdit) handlers.onCheckEdit = onCheckEdit;
    if (onCheckOR) handlers.onCheckOR = onCheckOR;
    return null;
  },
}));

vi.mock("@/components/tables/TravelTable", () => ({
  default: ({ onAddCrosses }: { onAddCrosses?: AddCrossesFn }) => {
    handlers.onAddCrosses = onAddCrosses;
    return null;
  },
}));

vi.mock("@/hooks/useCrosses", () => ({
  default: () => ({ crosses: [], remove: vi.fn() }),
}));

const travelCrosses: Cross[] = [{ _id: "cross-1", name: "UADE" } as Cross];

vi.mock("@/hooks/useTravels", () => ({
  default: () => ({
    travels: { travels: [{ _id: "travel-1", crosses: travelCrosses }], stats: {} },
    refetch: refetchTravelsMock,
    updateTravel: updateTravelMock,
  }),
}));

const renderPage = () => render(<CrossesPageClient />);

const selectCross = (cross: Cross) => {
  act(() => {
    handlers.onCheckEdit?.(true, cross);
  });
};

beforeEach(() => {
  Object.values(toastMock).forEach(fn => fn.mockReset());
  updateTravelMock.mockReset();
  refetchTravelsMock.mockReset();
  handlers.onCheckEdit = undefined;
  handlers.onCheckOR = undefined;
  handlers.onAddCrosses = undefined;
});

afterEach(cleanup);

describe("CrossesPageClient.onAddCrosses", () => {
  it("shows the info message when no crosses are selected", async () => {
    renderPage();

    await act(async () => {
      await handlers.onAddCrosses?.("travel-1");
    });

    expect(updateTravelMock).not.toHaveBeenCalled();
    expect(toastMock.info).toHaveBeenCalledWith("Crosses.messages.noAdditionNeeded");
  });

  it("sends the duplicate selection to the backend and shows the localized error", async () => {
    updateTravelMock.mockRejectedValue({
      response: {
        data: {
          code: "travel_duplicate_crosses",
          message: "Travel crosses cannot contain duplicates",
          params: { crossIds: ["cross-1"] },
        },
      },
      message: "Request failed with status code 400",
    });

    renderPage();
    selectCross(travelCrosses[0]);

    await act(async () => {
      await handlers.onAddCrosses?.("travel-1");
    });

    expect(updateTravelMock).toHaveBeenCalledWith("travel-1", {
      crosses: [travelCrosses[0], travelCrosses[0]],
    });
    expect(toastMock.error).toHaveBeenCalledWith(
      expect.stringContaining("Crosses.messages.duplicateCrosses")
    );
    expect(toastMock.info).not.toHaveBeenCalled();
  });
});
