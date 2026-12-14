import { describe, expect, it } from "vitest";

import { getRecommendedChartIndex, getTransportModeColor } from "@/utils/transportModeColor";

describe("getRecommendedChartIndex", () => {
  it("uses the same chart slots as the circular stats", () => {
    expect(getRecommendedChartIndex("car")).toBe(5);
    expect(getRecommendedChartIndex("bus")).toBe(3);
    expect(getRecommendedChartIndex("walking")).toBe(2);
    expect(getRecommendedChartIndex("taxi")).toBe(4);
    expect(getRecommendedChartIndex("mixed")).toBe(6);
  });

  it("groups rail and ferry into the same slot", () => {
    expect(getRecommendedChartIndex("train")).toBe(1);
    expect(getRecommendedChartIndex("subway")).toBe(1);
    expect(getRecommendedChartIndex("ferry")).toBe(1);
  });
});

describe("getTransportModeColor", () => {
  it("returns a theme-aware CSS variable", () => {
    expect(getTransportModeColor("car")).toBe("var(--chart-5)");
    expect(getTransportModeColor("bus")).toBe("var(--chart-3)");
    expect(getTransportModeColor("walking")).toBe("var(--chart-2)");
  });
});
