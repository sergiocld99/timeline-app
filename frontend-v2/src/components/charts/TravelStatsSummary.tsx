"use client";

import type { CarouselItem } from "@/types/carousel";
import type { JurisdictionPlaces, StalePlace } from "@/types/place";
import type { PlacesVisited, Travel, TravelStats } from "@/types/travel";

import { CalendarSearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, useMemo } from "react";

import { cn } from "@/lib/utils";
import { useTravelStats } from "@/hooks/useTravelStats";
import { getArgentineCurrentTime, getHoursAndMinutes } from "@/utils";
import { extractDate, getDaysRange } from "@/utils/date";
import { findLongestTravel, findNearestPlace, findStalestPlace, formatKm, groupPlacesByJurisdiction } from "@/utils/travelHighlights";

import { PointWithCopyBtn } from "../render/coordinates";
import VerticalCarousel from "../widgets/VerticalCarousel";
import { StatLabel } from "../widgets/label";

type Props = {
  travels: Travel[];
  initialStats?: TravelStats;
};

const DETAIL_CLASS = "font-normal text-gray-500 dark:text-gray-400";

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
    const entries: DayCount[] = [...byDay.entries()].map(([date, { zipcodes, ...day }]) => ({ date, count: zipcodes.size, ...day }));
    return pickMostActiveDay(entries);
  }, [travels, tRoot]);

  const stalestPlace = useMemo(() => findStalestPlace(travels), [travels]);
  const longestTravel = findLongestTravel(travels);
  // Highlights that compare days or travels say nothing when there is only one of them.
  const hasSeveralDays = new Set(travels.map(({ startTime }) => startTime.split('T')[0])).size > 1;
  const hasSeveralTravels = travels.length > 1;

  const renderCenter = ({ averageLatitude, averageLongitude }: TravelStats) => {
    const nearest = findNearestPlace(averageLatitude, averageLongitude, travels);

    return (
      <div className="flex items-baseline gap-1">
        <StatLabel>{t("summary.coordinates")}</StatLabel>
        <span className="font-medium text-gray-900 dark:text-white">
          <PointWithCopyBtn latitude={averageLatitude} longitude={averageLongitude} />
        </span>
        {nearest && (
          <span className={cn(DETAIL_CLASS, "ml-4")}>
            {t("summary.nearestPlace", { name: nearest.name, distance: formatKm(nearest.distanceKm) })}
          </span>
        )}
      </div>
    );
  }

  const getJurisdictionText = ({ key, places }: JurisdictionPlaces, isOnlyOne: boolean) => {
    const name = t(`summary.jurisdictions.${key}`);
    // "Others" is not a place, so it always shows its count.
    return isOnlyOne && key !== "others" ? t("summary.allIn", { count: places.length, name }) : `${places.length} ${name}`;
  };

  const renderJurisdiction = (group: JurisdictionPlaces, index: number, groups: JurisdictionPlaces[]) => (
    <Fragment key={group.key}>
      {index > 0 && " · "}
      <span title={group.places.join("\n")} className="cursor-help">
        {getJurisdictionText(group, groups.length === 1)}
      </span>
    </Fragment>
  );

  const renderPlacesCount = ({ count, zipcodes }: PlacesVisited) => {
    const daysRange = getDaysRange(travels[travels.length - 1].startTime, travels[0].endTime)

    return (
      <div className="flex items-baseline gap-1">
        <span className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{t("summary.placesVisited")}</span>
        <span className="font-medium text-gray-900 dark:text-white">{t("footer.placesCount", { count })}</span>
        {daysRange > 1 && <span className={DETAIL_CLASS}>{t("summary.inDays", { count: daysRange })}</span>}
        <span className={cn(DETAIL_CLASS, "ml-4")}>
          {groupPlacesByJurisdiction(zipcodes, travels).map(renderJurisdiction)}
        </span>
      </div>
    )
  }

  const renderGoToDateButton = (date: string, text: string) => (
     <button
       type="button"
       onClick={() => handleGoToDate(date)}
       title={tRoot("Actions.goToDate")}
       className="inline-flex items-baseline gap-1 font-medium text-gray-900 dark:text-white hover:underline cursor-pointer"
     >
       <CalendarSearchIcon className="h-3.5 w-3.5 text-gray-500 dark:text-gray-400 self-center" />
       {text}
     </button>
  );

  const renderMostActiveDay = ({ date, label, count, totalDurationMs }: DayCount) => {
    const totalMinutes = Math.round(totalDurationMs / 60000);
    const details = [
      t("footer.placesCount", { count }),
      ...(totalMinutes > 0 ? [getHoursAndMinutes(totalMinutes)] : []),
    ];

    return (
      <div className="flex items-baseline gap-1">
        <StatLabel>{t("summary.mostActiveDay")}</StatLabel>
        {renderGoToDateButton(date, label)}
        <span className={cn(DETAIL_CLASS, "ml-4")}>{details.join(" · ")}</span>
      </div>
    );
  }

  const renderStalestPlace = ({ name, lastVisit }: StalePlace) => {
    // Both dates carry Argentina wall-clock digits; getDaysRange counts both ends.
    const days = Math.max(getDaysRange(lastVisit, getArgentineCurrentTime().toISOString()) - 1, 0);

    return (
      <div className="flex items-baseline gap-1">
        <StatLabel>{t("summary.stalestPlace")}</StatLabel>
        <span className="font-medium text-gray-900 dark:text-white">{name}</span>
        <span className={cn(DETAIL_CLASS, "ml-4")}>{t("summary.daysAgo", { count: days })}</span>
      </div>
    );
  }

  const renderLongestTravel = ({ startTime, origin, destination, distance, duration }: Travel) => {
    const minutes = Math.round(duration);
    const details = [`${formatKm(distance)} km`, ...(minutes > 0 ? [getHoursAndMinutes(minutes)] : [])];

    return (
      <div className="flex items-baseline gap-1">
        <StatLabel>{t("summary.longestTravel")}</StatLabel>
        {renderGoToDateButton(startTime.split('T')[0], `${origin.name} → ${destination.name}`)}
        <span className={cn(DETAIL_CLASS, "ml-4")}>{details.join(" · ")}</span>
      </div>
    );
  }

  const items: CarouselItem[] = [];
  if (placesVisited?.count) items.push({ key: "places", label: t("summary.placesVisited"), content: renderPlacesCount(placesVisited) });
  if (stats?.averageLatitude) items.push({ key: "center", label: t("summary.coordinates"), content: renderCenter(stats) });
  if (longestTravel && hasSeveralTravels) items.push({ key: "longest", label: t("summary.longestTravel"), content: renderLongestTravel(longestTravel) });
  if (mostActiveDay && hasSeveralDays) items.push({ key: "day", label: t("summary.mostActiveDay"), content: renderMostActiveDay(mostActiveDay) });
  if (stalestPlace && hasSeveralDays) items.push({ key: "stalest", label: t("summary.stalestPlace"), content: renderStalestPlace(stalestPlace) });

  return <VerticalCarousel items={items} />;
};

export default TravelStatsSummary;
