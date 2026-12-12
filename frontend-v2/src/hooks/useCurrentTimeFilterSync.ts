"use client";

import type { FilteringData } from "@/types/stats";

import { useEffect } from "react";

import { getCurrentTimeFractionalMinutes } from "@/utils/travelCurrentTime";

const MINUTE_MS = 60_000;

// Reapplies the current-time filter only when the wall clock crosses a minute,
// so stats are not re-rendered on every map tick.
const useCurrentTimeFilterSync = (
  currentTimeMinutes: number | null,
  onFilter: (data?: FilteringData) => void,
) => {
  useEffect(() => {
    if (currentTimeMinutes === null) return;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const scheduleNextMinute = () => {
      const nowMinutes = getCurrentTimeFractionalMinutes();
      const currentMinute = Math.floor(nowMinutes);

      if (currentMinute !== Math.floor(currentTimeMinutes)) {
        onFilter({ type: "currentTime", value: currentMinute });
        return;
      }

      const msUntilNextMinute = (currentMinute + 1 - nowMinutes) * MINUTE_MS;
      timeoutId = setTimeout(scheduleNextMinute, Math.max(msUntilNextMinute, 100));
    };

    scheduleNextMinute();

    return () => {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [currentTimeMinutes, onFilter]);
};

export default useCurrentTimeFilterSync;
