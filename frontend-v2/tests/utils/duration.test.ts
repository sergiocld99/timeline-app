import { describe, expect, it } from "vitest";

import { getHoursAndMinutes } from "@/utils";

describe("getHoursAndMinutes", () => {
  it.each([
    [45, "45 min"],
    [60, "1h"],
    [240, "4h"],
    [237, "3h 57m"],
    [605, "10h"],
    [655, "11h"],
  ])("formats %i minutes as %s", (minutes, expected) => {
    expect(getHoursAndMinutes(minutes)).toBe(expected);
  });
});
