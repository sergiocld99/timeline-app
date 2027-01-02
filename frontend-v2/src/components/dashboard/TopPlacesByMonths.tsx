"use client";

import type { MonthlyStats, TopPlace } from "@/types/travel";

import { useTranslations } from "next-intl";
import { useMemo } from "react";

import { ACCENT3 } from "@/constants/colors";
import { Link } from "@/i18n/routing";
import { getFixedPercentage } from "@/utils";
import { calculateKmOpacityCeiling } from "@/utils/chart/monthly";
import { toShortMonthKey } from "@/utils/date";
import { getMonthDateRangeSearch } from "@/utils/dateRange";

import PlaceRow from "./PlaceRow";

type Props = {
  topPlaces: TopPlace[];
  weight?: number | null;
  monthlyStats: MonthlyStats;
  home?: string;
};

const TopPlacesByMonths = ({ topPlaces, weight, monthlyStats, home }: Props) => {
  const t = useTranslations("Dashboard");
  const tMonths = useTranslations("MonthsShort");

  const sortedMonthKeys = useMemo(
    () => Object.keys(monthlyStats).sort((a, b) => a.localeCompare(b)),
    [monthlyStats]
  );

  const fullOpacityKm = useMemo(() => calculateKmOpacityCeiling(topPlaces), [topPlaces]);

  if (topPlaces.length === 0) return null;

  const subtitle = [
    weight != null && t("topPlacesWeight", { weight: getFixedPercentage(weight) }),
    home && t("homeExcluded")
  ].filter(Boolean).join(" · ");

  const renderMonthHeader = (monthKey: string) => (
    <Link
      key={monthKey}
      href={`/travels?${getMonthDateRangeSearch(monthKey)}`}
      className="text-[0.6rem] text-center font-['Space_Mono'] cursor-pointer"
      style={{ color: ACCENT3 }}
    >
      {tMonths(toShortMonthKey(monthKey))}
    </Link>
  );

  return (
    <div className="bg-[#111118] border border-[#2a2a3a] rounded-sm p-7 relative overflow-hidden before:absolute before:top-0 before:left-0 before:w-[3px] before:h-full before:bg-[#47ff88] animate-in duration-700 delay-800 flex flex-col">
      <div className="flex justify-between items-center gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <span className="text-[0.65rem] font-['Space_Mono'] uppercase tracking-[3px] text-[#fff]">{t("topPlacesByMonths")}</span>
          {subtitle && <span className="font-['Space_Mono'] text-xs text-[#c4c4d4]">{subtitle}</span>}
        </div>
        <span className="text-2xl font-extrabold whitespace-nowrap text-[#47ff88]">{t("top7")}</span>
      </div>
      <div className="overflow-x-auto flex-1 min-h-0">
        <div
          className="grid gap-1 h-full"
          style={{
            gridTemplateColumns: `3.5rem repeat(${sortedMonthKeys.length}, minmax(1.25rem, 1fr))`,
            gridTemplateRows: `auto repeat(${topPlaces.length}, 1fr)`
          }}
        >
          <div />
          {sortedMonthKeys.map(renderMonthHeader)}
          {topPlaces.map((place, rank) => (
            <PlaceRow
              key={place.zipcode}
              place={place}
              rank={rank}
              monthKeys={sortedMonthKeys}
              fullOpacityKm={fullOpacityKm}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TopPlacesByMonths;
