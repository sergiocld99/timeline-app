import type { Location } from "@/types/location";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AutocompleteLocation } from "@/components/autocomplete/AutocompleteLocation";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

const downtown = { _id: "1", name: "Downtown", zipcode: "B1000" } as Location;
const airport = { _id: "2", name: "Airport", zipcode: "B2000" } as Location;

const openWith = (locations: Location[]) => {
  const onValueChange = vi.fn();
  render(<AutocompleteLocation locations={locations} value="" onValueChange={onValueChange} />);
  fireEvent.click(screen.getByRole("combobox"));
  return onValueChange;
};

const search = (value: string) => fireEvent.change(screen.getByPlaceholderText("searchPlaceholder"), { target: { value } });

afterEach(cleanup);

describe("AutocompleteLocation", () => {
  it("selects the only match of a search and closes the list", () => {
    const onValueChange = openWith([downtown, airport]);

    search("down");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("1");
    expect(screen.queryByPlaceholderText("searchPlaceholder")).toBeNull();
  });

  it("keeps the list open while there are several matches", () => {
    const onValueChange = openWith([downtown, airport]);

    search("B");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText("Downtown")).toBeTruthy();
    expect(screen.getByText("Airport")).toBeTruthy();
  });

  it("lets the user pick the only saved location instead of selecting it on render", () => {
    const onValueChange = openWith([downtown]);
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("Downtown"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("1");
  });

  it("cannot be opened until there are locations to search", () => {
    const { rerender } = render(<AutocompleteLocation locations={[]} value="" onValueChange={vi.fn()} />);
    const combobox = screen.getByRole<HTMLButtonElement>("combobox");
    expect(combobox.disabled).toBe(true);

    rerender(<AutocompleteLocation locations={[downtown]} value="" onValueChange={vi.fn()} />);
    expect(combobox.disabled).toBe(false);
  });
});
