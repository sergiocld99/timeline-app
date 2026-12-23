import type { Cross } from "@/types/cross";
import type { Travel } from "@/types/travel";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CrossesModal from "@/components/modal/CrossesModal";

const allCrosses: Cross[] = [
  { _id: "cross-1", name: "UADE", latitude: -34.6176, longitude: -58.3808 },
  { _id: "cross-2", name: "Puente Agüero", latitude: -34.6717, longitude: -58.3776 },
];

const makeTravel = (crosses: Cross[]): Travel => ({
  _id: "travel-1",
  startTime: "2026-02-24T18:00:00.000Z",
  endTime: "2026-02-24T19:00:00.000Z",
  origin: { _id: "loc-1", name: "Origin", latitude: -34.6, longitude: -58.4 },
  destination: { _id: "loc-2", name: "Destination", latitude: -34.7, longitude: -58.3 },
  crosses,
} as Travel);

const { toastMock, updateMock, closeMock, catalog, handlers } = vi.hoisted(() => ({
  toastMock: { success: vi.fn(), error: vi.fn() },
  updateMock: vi.fn(),
  closeMock: vi.fn(),
  catalog: { crosses: [] as Cross[] },
  handlers: { onValueChange: undefined as ((value: string[]) => void) | undefined },
}));

vi.mock("next-intl", () => ({
  useTranslations: (namespace?: string) => (key: string, values?: Record<string, unknown>) =>
    `${namespace ? `${namespace}.` : ""}${key}${values ? `:${JSON.stringify(values)}` : ""}`,
}));

vi.mock("sonner", () => ({ toast: toastMock }));

vi.mock("@/hooks/useCrosses", () => ({
  default: () => catalog,
}));

vi.mock("@/components/autocomplete/AutocompleteCrosses", () => ({
  AutocompleteCrosses: ({ value, onValueChange }: { value: string[]; onValueChange: (value: string[]) => void }) => {
    handlers.onValueChange = onValueChange;
    return <div data-testid="crosses-input">{value.join(",")}</div>;
  },
}));

vi.mock("@/components/modal/CrossSection", () => ({
  default: ({ crosses }: { crosses: Cross[] }) =>
    crosses.length === 0 ? null : (
      <div data-testid="crosses-preview">{crosses.map(c => c.name).join(",")}</div>
    ),
}));

const selectCrosses = (ids: string[]) => {
  act(() => {
    handlers.onValueChange?.(ids);
  });
};

beforeEach(() => {
  toastMock.success.mockReset();
  toastMock.error.mockReset();
  updateMock.mockReset();
  closeMock.mockReset();
  updateMock.mockResolvedValue(makeTravel([]));
  handlers.onValueChange = undefined;
  catalog.crosses = allCrosses;
});

afterEach(cleanup);

describe("CrossesModal", () => {
  it("opens with an empty selection for a travel without crosses", () => {
    render(<CrossesModal travel={makeTravel([])} onClose={closeMock} onUpdate={updateMock} />);

    expect(screen.getByTestId("crosses-input").textContent).toBe("");
    expect(screen.queryByTestId("crosses-preview")).toBeNull();
  });

  it("initializes selected IDs and hydrated preview from the travel", () => {
    render(<CrossesModal travel={makeTravel([allCrosses[0]])} onClose={closeMock} onUpdate={updateMock} />);

    expect(screen.getByTestId("crosses-input").textContent).toBe("cross-1");
    expect(screen.getByTestId("crosses-preview").textContent).toBe("UADE");
  });

  it("saves the selected crosses and closes", async () => {
    render(<CrossesModal travel={makeTravel([allCrosses[0]])} onClose={closeMock} onUpdate={updateMock} />);

    selectCrosses(["cross-1", "cross-2"]);
    await act(async () => {
      fireEvent.click(screen.getByText("Modal.save"));
    });

    expect(updateMock).toHaveBeenCalledWith("travel-1", { crosses: allCrosses });
    expect(toastMock.success).toHaveBeenCalledWith("Crosses.messages.crossesUpdateSuccess");
    expect(closeMock).toHaveBeenCalledOnce();
  });

  it("sends an empty array when all crosses are removed", async () => {
    render(<CrossesModal travel={makeTravel([allCrosses[0]])} onClose={closeMock} onUpdate={updateMock} />);

    selectCrosses([]);
    await act(async () => {
      fireEvent.click(screen.getByText("Modal.save"));
    });

    expect(updateMock).toHaveBeenCalledWith("travel-1", { crosses: [] });
  });

  it("does not call the API when the selection is unchanged", async () => {
    render(<CrossesModal travel={makeTravel([allCrosses[0]])} onClose={closeMock} onUpdate={updateMock} />);

    await act(async () => {
      fireEvent.click(screen.getByText("Modal.save"));
    });

    expect(updateMock).not.toHaveBeenCalled();
    expect(closeMock).toHaveBeenCalledOnce();
  });

  it("shows the localized duplicate-cross error and stays open", async () => {
    updateMock.mockRejectedValue({
      response: {
        data: {
          code: "travel_duplicate_crosses",
          message: "Travel crosses cannot contain duplicates",
          params: { crossIds: ["cross-1"] },
        },
      },
      message: "Request failed with status code 400",
    });

    render(<CrossesModal travel={makeTravel([allCrosses[0]])} onClose={closeMock} onUpdate={updateMock} />);
    selectCrosses(["cross-1", "cross-2"]);

    await act(async () => {
      fireEvent.click(screen.getByText("Modal.save"));
    });

    expect(toastMock.error).toHaveBeenCalledWith(
      expect.stringContaining("Crosses.messages.duplicateCrosses")
    );
    expect(closeMock).not.toHaveBeenCalled();
  });

  it("keeps the travel's crosses while the catalog has not loaded", async () => {
    catalog.crosses = [];
    render(<CrossesModal travel={makeTravel(allCrosses)} onClose={closeMock} onUpdate={updateMock} />);

    selectCrosses(["cross-2"]);
    await act(async () => {
      fireEvent.click(screen.getByText("Modal.save"));
    });

    expect(updateMock).toHaveBeenCalledWith("travel-1", { crosses: [allCrosses[1]] });
  });

  it("closes without saving on cancel", () => {
    render(<CrossesModal travel={makeTravel([allCrosses[0]])} onClose={closeMock} onUpdate={updateMock} />);
    selectCrosses([]);
    fireEvent.click(screen.getByText("Modal.cancel"));

    expect(closeMock).toHaveBeenCalledOnce();
    expect(updateMock).not.toHaveBeenCalled();
  });
});
