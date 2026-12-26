import type { ChartConfig } from "@/components/ui/chart";
import type { useTranslations } from "next-intl";

import { daysOfWeek } from "@/constants";
import { translateDay } from "@/utils/date";

/** One color per weekday, shared by the charts that split their bars by day. */
export const buildWeekdayChartConfig = (t: ReturnType<typeof useTranslations>): ChartConfig => {
  const colorVars = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5", "--chart-6", "--chart-7"]

  return Object.fromEntries(
    daysOfWeek.map((day, i) => [day, { label: translateDay(day, t), color: `var(${colorVars[i]})` }])
  ) satisfies ChartConfig
}
