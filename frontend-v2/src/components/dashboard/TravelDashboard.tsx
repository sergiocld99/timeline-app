"use client";

import type { TravelStats } from "@/types/travel";

import { ACCENT1 } from "@/constants/colors";

import DashboardHeader from "./DashboardHeader";
import MonthlyCharts from "./MonthlyCharts";
import FrequentRoutes from "./FrequentRoutes";
import TopPlacesByMonths from "./TopPlacesByMonths";

type Props = {
  stats: TravelStats;
  prevStats?: TravelStats;
  currentFrom?: string;
  currentTo?: string;
};

const TravelDashboard = ({ stats, prevStats, currentFrom, currentTo }: Props) => {
  const {
    monthlyStats = {},
    topRoutes = [],
    topPlaces = [],
    topRoutesWeight,
    topPlacesWeight,
    count: totalCount,
    totalDistance,
    totalHours,
    placesVisited,
    home
  } = stats;

  // Same rule as the charts above: one month is too little to compare years
  const prevRoutesWeight = Object.keys(monthlyStats).length >= 2 ? prevStats?.topRoutesWeight : undefined;

  return (
    <div className="bg-[#0a0a0f] text-[#f0f0f8] font-['Syne'] min-h-screen p-6 md:p-12 relative overflow-hidden">
      {/* Grid background effect */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5 z-0"
        style={{
          backgroundImage: `linear-gradient(${ACCENT1} 1px, transparent 1px), linear-gradient(90deg, ${ACCENT1} 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      <DashboardHeader
        count={totalCount}
        totalDistance={totalDistance}
        totalHours={totalHours}
        currentFrom={currentFrom}
        currentTo={currentTo}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10">
        <MonthlyCharts
          key={`charts-${Object.keys(monthlyStats).length}-${!!prevStats}`}
          monthlyStats={monthlyStats}
          prevStats={prevStats}
          totalDistance={totalDistance}
          placesVisited={placesVisited}
        />
        <TopPlacesByMonths topPlaces={topPlaces} weight={topPlacesWeight} monthlyStats={monthlyStats} home={home} />
        <FrequentRoutes
          topRoutes={topRoutes}
          weight={topRoutesWeight}
          prevWeight={prevRoutesWeight}
          currentFrom={currentFrom}
          currentTo={currentTo}
        />
      </div>
    </div>
  );
};

export default TravelDashboard;
