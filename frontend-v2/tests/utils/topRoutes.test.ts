import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";

import { comparePercentages } from "@/utils/chart/topRoutes";

import es from "../../messages/es.json";

const t = createTranslator({ locale: "es", messages: es, namespace: "Dashboard" });

describe("comparePercentages", () => {
  it.each([
    [26.7, 39.9, "13 pp menos que el año anterior"],
    [45.8, 41.4, "4 pp más que el año anterior"],
    [40, 40.3, "igual que el año anterior"],
  ])("describes %s against %s as '%s'", (current, previous, expected) => {
    expect(t("topRoutesWeightDiff", comparePercentages(current, previous))).toBe(expected);
  });
});
