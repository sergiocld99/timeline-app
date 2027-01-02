"use client";

import type { TopRoute, TravelStats } from "@/types/travel";

import { TrendingDown, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import { ACCENT4 } from "@/constants/colors";
import { Link } from "@/i18n/routing";
import { getFixedPercentage } from "@/utils";
import { calculateTopRoutesWeight, comparePercentages } from "@/utils/chart/topRoutes";
import { buildDateRangeSearch } from "@/utils/dateRange";

type Props = {
  topRoutes: TopRoute[];
  totalCount: number;
  prevStats?: TravelStats;
  currentFrom?: string;
  currentTo?: string;
};

const routeColors = [ACCENT4, "#a347ff", "#8d47ff", "#7647ff", "#6047ff"];

const FrequentRoutes = ({ topRoutes, totalCount, prevStats, currentFrom, currentTo }: Props) => {
  const t = useTranslations("Dashboard");

  const maxRouteCount = useMemo(() => {
    return Math.max(...topRoutes.map(r => r.count), 1);
  }, [topRoutes]);

  const weight = calculateTopRoutesWeight(topRoutes, totalCount);
  const prevWeight = prevStats ? calculateTopRoutesWeight(prevStats.topRoutes ?? [], prevStats.count) : null;

  const renderName = ({ route, locationIds }: TopRoute) => {
    if (!locationIds || !currentFrom || !currentTo) return <span className="text-[#f0f0f8]">{route}</span>;

    return (
      <Link
        href={`/travels/between/${locationIds.join("/")}?${buildDateRangeSearch(currentFrom, currentTo)}`}
        title={t("viewRouteTravels")}
        className="text-[#f0f0f8] underline decoration-dotted underline-offset-4 hover:text-[#b847ff]"
      >
        {route}
      </Link>
    );
  };

  const renderWeightDiff = (current: number, previous: number) => {
    const diff = comparePercentages(current, previous);

    // Dimmer than the weight, like the previous year in the charts above
    return (
      <span className="whitespace-nowrap text-[#8a8a9e]" title={`${t("previousYear")}: ${getFixedPercentage(previous)}`}>
        {t("topRoutesWeightDiff", diff)}
        {diff.trend === "more" && <TrendingUp className="ml-1 inline size-3.5" />}
        {diff.trend === "less" && <TrendingDown className="ml-1 inline size-3.5" />}
      </span>
    );
  };

  return (
    <div className="bg-[#111118] border border-[#2a2a3a] rounded-sm p-7 relative overflow-hidden before:absolute before:top-0 before:left-0 before:w-[3px] before:h-full before:bg-[#b847ff] animate-in duration-700 delay-600">
      <div className="flex justify-between items-center gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <span className="text-[0.65rem] font-['Space_Mono'] uppercase tracking-[3px] text-[#fff]">{t("mostFrequentRoutes")}</span>
          {weight !== null && (
            <span className="font-['Space_Mono'] text-xs text-[#c4c4d4]">
              {t("topRoutesWeight", { weight: getFixedPercentage(weight) })}
              {prevWeight !== null && <> · {renderWeightDiff(weight, prevWeight)}</>}
            </span>
          )}
        </div>
        <span className="text-2xl font-extrabold whitespace-nowrap text-[#b847ff]">{t("top5")}</span>
      </div>
      <div className="flex flex-col gap-6">
        {topRoutes.map((route, i) => (
          <div key={i} className="flex flex-col gap-2">
            <div className="flex justify-between items-center font-['Space_Mono'] text-[0.65rem]">
              {renderName(route)}
              <span className="font-bold" style={{ color: routeColors[i], fontSize: '0.8rem' }}>{route.count}</span>
            </div>
            <div className="h-[6px] bg-[#2a2a3a] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${(route.count / maxRouteCount) * 100}%`,
                  backgroundColor: routeColors[i]
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FrequentRoutes;
