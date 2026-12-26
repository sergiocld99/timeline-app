import { describe, expect, it } from "vitest";

import { sortByConfigOrder } from "../../src/utils/chart/order";

const config = { red: {}, orange: {}, others: {} };

describe("sortByConfigOrder", () => {
  it("follows the config order instead of the incoming order", () => {
    const items = [{ dataKey: "others" }, { dataKey: "orange" }, { dataKey: "red" }];

    expect(sortByConfigOrder(items, config).map(i => i.dataKey)).toEqual(["red", "orange", "others"]);
  });

  it("keeps unknown series last, in their original order, without mutating the input", () => {
    const items = [{ dataKey: "b" }, { dataKey: "a" }, { dataKey: "red" }];

    expect(sortByConfigOrder(items, config).map(i => i.dataKey)).toEqual(["red", "b", "a"]);
    expect(items[0].dataKey).toBe("b");
  });
});
