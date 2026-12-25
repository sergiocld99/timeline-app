"use client";

import type { FilteringData } from "@/types/stats";
import type { Travel } from "@/types/travel";

import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import { buildWeekdayChartConfig } from "@/utils/chart/weekday";
import { translateDay } from "@/utils/date";

import { buildDailyData, buildHourlyByDayData, getActiveDays } from "../builders/routeBars";
import { Card, CardContent } from "../ui/card";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "../ui/chart";

type Props = {
  travels: Travel[];
  onFilter: (data: FilteringData) => void;
};

const RouteBarStats = ({ travels, onFilter }: Props) => {
  const t = useTranslations();
  // Memoized: a new data array on every render cuts the bar animation short.
  const { hourlyData, dailyData, activeDays } = useMemo(() => ({
    hourlyData: buildHourlyByDayData(travels),
    dailyData: buildDailyData(travels),
    activeDays: getActiveDays(travels),
  }), [travels]);
  const chartConfig = buildWeekdayChartConfig(t);

  const handleDayClick = (day?: string) => onFilter({ type: "day", value: day });

  const renderDayBars = () => activeDays.map(day => (
    <Bar
      key={day}
      dataKey={day}
      stackId="a"
      fill={`var(--color-${day})`}
      className="cursor-pointer"
      onClick={() => handleDayClick(day)}
    />
  ));

  return (
    <Card className="w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
      <CardContent className="h-[300px] flex items-center gap-4 pr-14">
        <ChartContainer config={chartConfig} className="min-h-[300px] max-h-[300px] min-w-0 flex-1 xl:flex-[2]">
          <BarChart accessibilityLayer data={hourlyData}>
            <CartesianGrid vertical={false} />
            <XAxis
              className="hover:cursor-pointer"
              dataKey="label"
              tickMargin={10}
              onClick={(data) => onFilter({ type: "hour", value: data?.value })}
            />
            <ChartTooltip content={<ChartTooltipContent labelFormatter={(value) => `${value}hs`} />} />
            <ChartLegend content={<ChartLegendContent className="flex-wrap gap-y-1" onItemClick={handleDayClick} />} />
            {renderDayBars()}
          </BarChart>
        </ChartContainer>
        <ChartContainer config={chartConfig} className="min-h-[270px] max-h-[270px] min-w-0 flex-1">
          <BarChart accessibilityLayer data={dailyData}>
            <CartesianGrid vertical={false} />
            <XAxis
              className="hover:cursor-pointer"
              dataKey="label"
              interval={0}
              tickMargin={10}
              tickFormatter={(value) => translateDay(value, t)}
              onClick={(data) => handleDayClick(data?.value)}
            />
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            {renderDayBars()}
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

export default RouteBarStats;
