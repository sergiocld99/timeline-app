import { describe, expect, it } from "vitest";

import { excludeZeros } from "../../src/utils/chart/zeros";

describe("excludeZeros", () => {
  it("drops only the items whose value is zero", () => {
    const items = [{ name: "a", value: 0 }, { name: "b", value: 12 }, { name: "c", value: "0" }];

    expect(excludeZeros(items).map(i => i.name)).toEqual(["b"]);
  });

  it("returns an empty list when every value is zero", () => {
    expect(excludeZeros([{ value: 0 }, { value: 0 }])).toEqual([]);
  });
});
