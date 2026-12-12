"use client";

import type { TravelMapPosition } from "@/types/map";
import type { FilteringData } from "@/types/stats";
import type { Travel } from "@/types/travel";

import { useEffect, useMemo } from "react";

import useCurrentTimeTicker from "@/hooks/useCurrentTimeTicker";
import { getCurrentTimePositions } from "@/utils/travelCurrentTime";

type UseLiveCurrentTimeFilterOptions = {
  currentTimeMinutes: number | null
  filteredTravels: Travel[]
  onFilter: (data?: FilteringData) => void
}

// Ticks the current-time filter once per minute while keeping fractional
// positions for smooth marker movement.
const useLiveCurrentTimeFilter = ({
  currentTimeMinutes,
  filteredTravels,
  onFilter,
}: UseLiveCurrentTimeFilterOptions) => {
  const liveMinutes = useCurrentTimeTicker(currentTimeMinutes !== null);
  const positionMinutes = liveMinutes ?? currentTimeMinutes;

  const currentTimePositions = useMemo<TravelMapPosition[] | undefined>(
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

  return { currentTimePositions };
};

export default useLiveCurrentTimeFilter;
