import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import usePageVisible from "@/hooks/usePageVisible";

const setHidden = (hidden: boolean) => act(() => {
  vi.spyOn(document, "hidden", "get").mockReturnValue(hidden);
  document.dispatchEvent(new Event("visibilitychange"));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("usePageVisible", () => {
  it("follows the visibility of the tab", () => {
    const { result } = renderHook(() => usePageVisible());
    expect(result.current).toBe(true);

    setHidden(true);
    expect(result.current).toBe(false);

    setHidden(false);
    expect(result.current).toBe(true);
  });

  it("stops listening after unmount", () => {
    const removeListener = vi.spyOn(document, "removeEventListener");
    const { unmount } = renderHook(() => usePageVisible());

    unmount();
    expect(removeListener).toHaveBeenCalledWith("visibilitychange", expect.any(Function));
  });
});
