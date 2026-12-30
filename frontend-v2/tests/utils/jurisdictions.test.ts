import { describe, expect, it } from "vitest";

import { getJurisdiction } from "@/constants/jurisdictions";

describe("getJurisdiction", () => {
  it.each([
    ["C1000", "capital"],
    ["b1800", "buenosAires"],
    ["U11000", "uruguay"],
    ["X5000", undefined],
    ["", undefined],
    [undefined, undefined],
  ])("resolves %s to %s", (zipcode, expected) => {
    expect(getJurisdiction(zipcode)?.key).toBe(expected);
  });
});
