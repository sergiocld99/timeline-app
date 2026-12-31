import { act } from "@testing-library/react";
import { vi } from "vitest";

/** Simulates hiding or showing the tab. Undo it with `vi.restoreAllMocks()`. */
export const setHidden = (hidden: boolean) => act(() => {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  document.dispatchEvent(new Event("visibilitychange"));
});
