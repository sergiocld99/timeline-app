"use client";

import type { StatsView } from "@/types/stats";
import type { RouteDirection } from "@/types/travel";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import BackAction from "@/components/buttons/BackAction";
import BarViewBtn from "@/components/buttons/BarViewBtn";
import LineViewBtn from "@/components/buttons/LineViewBtn";
import RouteBarStats from "@/components/charts/RouteBarStats";
import TravelLineStats from "@/components/charts/TravelLineStats";
import RouteDirectionSelector from "@/components/selectors/RouteDirectionSelector";
import TravelTable from "@/components/tables/TravelTable";
import { DateRangeProvider, useDateRange } from "@/contexts/DateRangeContext";
import useLocations from "@/hooks/useLocations";
import useTravelFilter from "@/hooks/useTravelFilter";
import useTravels from "@/hooks/useTravels";
import { Link } from "@/i18n/routing";
import { buildDashboardHref } from "@/utils/date/dashboardRange";
import { filterByDirection } from "@/utils/travelRoute";

type Props = {
  locationAId: string;
  locationBId: string;
};

const RouteViewer = ({ locationAId, locationBId }: Props) => {
  const t = useTranslations("RouteViewer");
  const tCommon = useTranslations("Common");
  const tLocations = useTranslations("Locations");
  const { dateFrom, dateTo } = useDateRange();
  const { locations, loading: locationsLoading } = useLocations();
  const { travels: travelsData, error, loading, retry } = useTravels({ locBetween: `${locationAId},${locationBId}` });
  const { travels, stats } = travelsData;
  const [direction, setDirection] = useState<RouteDirection>("all");
  const [statsView, setStatsView] = useState<StatsView>("line");
  // Memoized: useTravelFilter clears its filter whenever this array changes.
  const directionTravels = useMemo(
    () => filterByDirection(travels, locationAId, direction),
    [travels, locationAId, direction]
  );
  const { filteredTravels, appliedFilter, onFilter } = useTravelFilter(directionTravels);
  // Mounting the chart before its data arrives would use up its entry animation.
  const hasNoTravels = !loading && directionTravels.length === 0;
  const isChartReady = filteredTravels.length > 0 || !!appliedFilter || hasNoTravels;

  const getLocationName = (id: string) => {
    if (locationsLoading) return tCommon("loading");
    return locations.find(location => location._id === id)?.name ?? tLocations("viewer.unknownLocation");
  };

  const nameA = getLocationName(locationAId);
  const nameB = getLocationName(locationBId);

  return (
    <main className="mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href={buildDashboardHref(dateFrom, dateTo)}>
            <BackAction />
          </Link>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("title")}</p>
            <h2 className="text-lg lg:text-2xl font-bold text-gray-900 dark:text-white">{nameA} ↔ {nameB}</h2>
          </div>
        </div>
        <div className="flex flex-col lg:flex-row gap-6">
          <RouteDirectionSelector
            travels={travels}
            locationAId={locationAId}
            names={[nameA, nameB]}
            value={direction}
            onValueChange={setDirection}
          />
          <div className="hidden lg:block relative flex-1 min-w-0 min-h-[350px]">
            <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
              <LineViewBtn handleClick={() => setStatsView("line")} isActive={statsView === "line"} />
              <BarViewBtn handleClick={() => setStatsView("bar")} isActive={statsView === "bar"} />
            </div>
            {isChartReady && statsView === "line" && <TravelLineStats travels={filteredTravels} onFilter={onFilter} />}
            {isChartReady && statsView === "bar" && <RouteBarStats travels={filteredTravels} onFilter={onFilter} />}
          </div>
        </div>
        <TravelTable
          travels={filteredTravels}
          stats={stats}
          source="routeViewer"
          isLoading={loading}
          hasLoadError={!!error}
          onRetry={() => retry()}
          onRemoveFilter={() => onFilter()}
          appliedFilter={appliedFilter}
        />
      </div>
    </main>
  );
};

const RouteViewerPageClient = (props: Props) => (
  <DateRangeProvider initialDays={365}>
    <RouteViewer {...props} />
  </DateRangeProvider>
);

export default RouteViewerPageClient;
