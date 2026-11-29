"use client";

import type { StatsView } from "@/types/stats";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";

import PresentialWorkAlert from "@/components/widgets/PresentialWorkAlert";
import TravelBarStats from "@/components/charts/TravelBarStats";
import TravelCalendarStats from "@/components/charts/TravelCalendarStats";
import TravelPieStats from "@/components/charts/TravelPieStats";
import TravelStatsSummary from "@/components/charts/TravelStatsSummary";
import TravelTable from "@/components/tables/TravelTable";
import useCurrentTimeTicker from "@/hooks/useCurrentTimeTicker";
import useTravelFilter from "@/hooks/useTravelFilter";
import useTravels from "@/hooks/useTravels";
import { getCurrentTimeFractionalMinutes, getCurrentTimePositions } from "@/utils/travelCurrentTime";

import AnimateTimelineBtn from "../buttons/AnimateTimelineBtn";
import BarViewBtn from "../buttons/BarViewBtn";
import CalendarViewBtn from "../buttons/CalendarViewBtn";
import CircularViewBtn from "../buttons/CircularViewBtn";
import CurrentTimeBtn from "../buttons/CurrentTimeBtn";
import LineViewBtn from "../buttons/LineViewBtn";
import TravelLineStats from "../charts/TravelLineStats";

const MapLoading = () => {
  const t = useTranslations("Dashboard");
  return (
    <div className="w-2/10 h-87 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
      <p className="text-gray-500 dark:text-gray-400">{t("loadingMap")}</p>
    </div>
  );
};

// Importar el mapa dinámicamente para evitar problemas de SSR con Leaflet
const TravelMap = dynamic(() => import("@/components/map/TravelMap"), {
  ssr: false,
  loading: () => <MapLoading />,
});

const TravelsPageClient = () => {
  const { travels: travelsData, updateTravel, deleteTravel } = useTravels();
  const { travels, stats } = travelsData;

  const [statsView, setStatsView] = useState<StatsView>("bar");
  const [showAnimatedTimeline, setShowAnimatedTimeline] = useState(false);
  const { filteredTravels, appliedFilter, onFilter, currentTimeMinutes } = useTravelFilter(travels);
  const liveMinutes = useCurrentTimeTicker(currentTimeMinutes !== null);

  const positionMinutes = liveMinutes ?? currentTimeMinutes;
  const currentTimePositions = useMemo(
    () => positionMinutes === null ? undefined : getCurrentTimePositions(filteredTravels, positionMinutes),
    [filteredTravels, positionMinutes]
  );

  useEffect(() => {
    if (currentTimeMinutes === null || liveMinutes === null) return;

    const currentMinute = Math.floor(liveMinutes);
    if (currentMinute !== Math.floor(currentTimeMinutes)) {
      onFilter({ type: "currentTime", value: currentMinute });
    }
  }, [currentTimeMinutes, liveMinutes, onFilter]);

  const handleAnimateClick = () => {
    setShowAnimatedTimeline((prev) => !prev);
  };

  const handleCurrentTimeClick = () => {
    setShowAnimatedTimeline(false);
    if (currentTimeMinutes === null) {
      onFilter({ type: "currentTime", value: getCurrentTimeFractionalMinutes() });
      return;
    }
    onFilter();
  };

  return (
    <main className="mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="space-y-6">
        <PresentialWorkAlert />
        <div className="hidden lg:block">
          <TravelStatsSummary travels={filteredTravels} initialStats={stats} />
        </div>
        <div className="hidden lg:flex gap-8">
          <TravelMap
            travels={filteredTravels}
            isFiltered={!!appliedFilter}
            stats={stats}
            isAnimating={showAnimatedTimeline}
            currentTimePositions={currentTimePositions}
          />
          <div className="w-8/10 relative">
            <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
              <BarViewBtn handleClick={() => setStatsView("bar")} isActive={statsView === "bar"} />
              <CircularViewBtn handleClick={() => setStatsView("circular")} isActive={statsView === "circular"} />
              <LineViewBtn handleClick={() => setStatsView("line")} isActive={statsView === "line"} />
              <CalendarViewBtn handleClick={() => setStatsView("calendar")} isActive={statsView === "calendar"} />
              <AnimateTimelineBtn handleClick={handleAnimateClick} isActive={showAnimatedTimeline} />
              <CurrentTimeBtn handleClick={handleCurrentTimeClick} isActive={currentTimeMinutes !== null} />
            </div>
            {statsView === "bar" && <TravelBarStats travels={filteredTravels} onFilter={onFilter} cardClassName="w-full" options={{
              backendHome: stats?.home,
              appliedFilter: appliedFilter
            }} />}
            {statsView === "line" && <TravelLineStats travels={filteredTravels} onFilter={onFilter} />}
            {statsView === "circular" && <TravelPieStats travels={filteredTravels} onFilter={onFilter} />}
            {statsView === "calendar" && <TravelCalendarStats travels={filteredTravels} onFilter={onFilter} options={{
              backendHome: stats?.home,
              appliedFilter: appliedFilter
            }} />}
          </div>
        </div>
        <TravelTable
          travels={filteredTravels}
          stats={stats}
          source="travels"
          onUpdateTravel={updateTravel}
          onDeleteTravel={deleteTravel}
          onFilter={onFilter}
          onRemoveFilter={() => onFilter()}
          appliedFilter={appliedFilter}
        />
      </div>
    </main>
  );
};

export default TravelsPageClient;

