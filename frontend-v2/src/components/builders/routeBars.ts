import type { WeekdayChartRow } from "@/types/chart";
import type { Travel } from "@/types/travel";

import { daysOfWeek } from "@/constants";
import { cleanUnusedBorders, getChartHours, roundChartValue } from "@/utils/chart";

// Same literal day the "day" filter compares against.
const getTravelDay = (travel: Travel) => travel.extractedDate.slice(0, 3);

export const getActiveDays = (travels: Travel[]) =>
  daysOfWeek.filter(day => travels.some(travel => getTravelDay(travel) === day));

// Days without minutes are left out, so the tooltip does not list them as zeros.
const sumMinutes = (travels: Travel[], getMinutes: (travel: Travel) => number) => {
  const activeEntries = daysOfWeek
    .map(day => [day, roundChartValue(travels.reduce((acc, travel) => getTravelDay(travel) === day ? acc + getMinutes(travel) : acc, 0))])
    .filter(([, minutes]) => minutes !== 0);

  return { ...Object.fromEntries(activeEntries), empty: activeEntries.length === 0 };
};

/** Minutes travelled in each hour, split by the weekday of the travel. */
export const buildHourlyByDayData = (travels: Travel[]): WeekdayChartRow[] =>
  cleanUnusedBorders(getChartHours().map(hour => ({
    label: hour,
    ...sumMinutes(travels, travel => travel.hourParts.completeParts.find(part => part.hour === hour)?.totalMinutes ?? 0),
  } as WeekdayChartRow)));

/** Minutes travelled on each weekday. Every row only fills its own day, so each bar gets that day's color. */
export const buildDailyData = (travels: Travel[]): WeekdayChartRow[] =>
  daysOfWeek.map(day => ({
    label: day,
    ...sumMinutes(travels.filter(travel => getTravelDay(travel) === day), travel => travel.duration),
  } as WeekdayChartRow));
