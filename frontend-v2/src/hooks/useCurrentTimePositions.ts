"use client";

import type { TravelMapPosition } from "@/types/map";
import type { Travel } from "@/types/travel";

import { useMemo } from "react";

import useCurrentTimeTicker from "@/hooks/useCurrentTimeTicker";
import { getCurrentTimePositions } from "@/utils/travelCurrentTime";

// Keeps map arrows moving smoothly without re-rendering the page every second.
const useCurrentTimePositions = (
  travels: Travel[],
  currentTimeMinutes: number | null,
) => {
  const liveMinutes = useCurrentTimeTicker(currentTimeMinutes !== null);
  const positionMinutes = liveMinutes ?? currentTimeMinutes;

  return useMemo<TravelMapPosition[] | undefined>(
    () => positionMinutes === null ? undefined : getCurrentTimePositions(travels, positionMinutes),
    [travels, positionMinutes]
  );
};

export default useCurrentTimePositions;
