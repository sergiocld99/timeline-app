import type { ReactNode } from "react";

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { UserProvider, useUser } from "@/contexts/UserContext";

const { getAllMock } = vi.hoisted(() => ({ getAllMock: vi.fn() }));

vi.mock("@/services/UserService", () => ({ default: { getAll: getAllMock } }));

const wrapper = ({ children }: { children: ReactNode }) => <UserProvider>{children}</UserProvider>;

beforeEach(() => {
  getAllMock.mockReset();
  localStorage.setItem("currentUserId", "2");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

it("keeps loading after a failure and restores the saved user on reload", async () => {
  const failure = new Error("Network Error");
  getAllMock.mockRejectedValueOnce(failure);
  const { result } = renderHook(() => useUser(), { wrapper });

  await waitFor(() => expect(result.current.error).toBe(failure));
  expect(result.current.loading).toBe(true);

  getAllMock.mockResolvedValue([{ userId: 1 }, { userId: 2 }]);
  await act(() => result.current.reloadUser());

  expect(result.current.error).toBeNull();
  expect(result.current.loading).toBe(false);
  expect(result.current.currentUser?.userId).toBe(2);
});
