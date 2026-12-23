"use client";

import type { PlacesVisited, Travel, TravelStats } from "@/types/travel";

import { CalendarSearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import { useTravelStats } from "@/hooks/useTravelStats";
import { getHoursAndMinutes } from "@/utils";
import { extractDate, getDaysRange } from "@/utils/date";

import { PointWithCopyBtn } from "../render/coordinates";
import { StatLabel } from "../widgets/label";

type Props = {
  travels: Travel[];
  initialStats?: TravelStats;
};

type LabeledCount = {
  label: string;
  count: number;
};

type DayCount = LabeledCount & {
  date: string;
  totalDurationMs: number;
};

const pickMostActiveDay = (entries: DayCount[]): DayCount | null => {
  return entries.reduce<DayCount | null>((best, entry) => {
    if (!best) return entry;
    if (entry.count > best.count) return entry;
    if (entry.count === best.count && entry.totalDurationMs > best.totalDurationMs) return entry;
    return best;
  }, null);
};

// Same pattern as TravelTableContent's handleGoToDate: opens in a new tab so the
// user keeps the date range they had here; startTime carries Argentina wall-clock
// digits, so the date part is taken literally instead of being timezone-converted.
const handleGoToDate = (date: string) => {
  window.open(`${window.location.pathname}?dateFrom=${date}&dateTo=${date}`, '_blank');
};

const TravelStatsSummary = ({ travels, initialStats }: Props) => {
  const t = useTranslations("Travels");
  const tRoot = useTranslations();
  const { stats } = useTravelStats(travels, initialStats);
  const { placesVisited } = stats || {};

  // Not sourced from `stats`: the from-ids endpoint that recomputes stats on filter
  // doesn't return topRoutes/records, so these are derived straight from `travels`
  // to stay in sync with chart filters the same way the totals above do.
  const mostActiveDay = useMemo(() => {
    const byDay = new Map<string, { label: string; zipcodes: Set<string>; totalDurationMs: number }>();
    travels.forEach(travel => {
      const date = travel.startTime.split('T')[0];
      const entry = byDay.get(date) || { label: extractDate(travel.startTime, tRoot), zipcodes: new Set<string>(), totalDurationMs: 0 };
      entry.zipcodes.add(travel.origin.zipcode);
      entry.zipcodes.add(travel.destination.zipcode);
      const durationMs = new Date(travel.endTime).getTime() - new Date(travel.startTime).getTime();
      if (Number.isFinite(durationMs) && durationMs > 0) entry.totalDurationMs += durationMs;
      byDay.set(date, entry);
    });
    const entries: DayCount[] = [...byDay.entries()].map(([date, { label, zipcodes, totalDurationMs }]) => ({ date, label, count: zipcodes.size, totalDurationMs }));
    return pickMostActiveDay(entries);
  }, [travels, tRoot]);

  const renderCenter = ({ averageLatitude, averageLongitude }: TravelStats) => (
    <div className="flex-1 min-w-56 flex items-baseline gap-1 flex-wrap">
      <StatLabel>{t("summary.coordinates")}</StatLabel>
      <span className="font-medium text-gray-900 dark:text-white">
        <PointWithCopyBtn latitude={averageLatitude} longitude={averageLongitude} />
      </span>
    </div>
  )

  const renderPlacesCount = ({count, zipcodes}: PlacesVisited) => {
    const showTooltip = !!(count <= 14 && zipcodes.length);
    const tooltipText = showTooltip ? zipcodes.sort().join(", ") : undefined;
    const daysRange = getDaysRange(travels[travels.length - 1].startTime, travels[0].endTime)

    return (
      <div className="flex-1 min-w-56 flex items-baseline gap-1">
        <span className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{t("summary.placesVisited")}</span>
        <span
          className={`font-medium text-gray-900 dark:text-white ${showTooltip ? "cursor-help border-b border-dotted border-gray-400 dark:border-gray-500" : ""}`}
          title={tooltipText}
        >
          {t("footer.placesCount", { count })}
        </span>
        <span className="font-normal text-gray-500 dark:text-gray-400">({t("footer.daysCount", { count: daysRange })})</span>
      </div>
    )
  }

  const renderMostActiveDay = ({ date, label, count, totalDurationMs }: DayCount) => {
    const totalMinutes = Math.round(totalDurationMs / 60000);
    const durationLabel = totalMinutes > 0 ? `, ${getHoursAndMinutes(totalMinutes)}` : "";

    return (
      <div className="flex-1 min-w-56 flex items-baseline gap-1">
        <StatLabel>{t("summary.mostActiveDay")}</StatLabel>
        <button
          type="button"
          onClick={() => handleGoToDate(date)}
          title={tRoot("Actions.goToDate")}
          className="inline-flex items-baseline gap-1 font-medium text-gray-900 dark:text-white hover:underline cursor-pointer"
        >
          <CalendarSearchIcon className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400 self-center" />
          {label}{" "}
          <span className="font-normal text-gray-500 dark:text-gray-400">
            ({t("footer.placesCount", { count })}{durationLabel})
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-x-8">
      {mostActiveDay && renderMostActiveDay(mostActiveDay)}
      {stats && renderCenter(stats)}
      {placesVisited?.count ? renderPlacesCount(placesVisited) : undefined}
    </div>
  );
};

export default TravelStatsSummary;
