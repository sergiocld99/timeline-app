"use client";

import { useEffect, useState } from "react";

import { getCurrentTimeFractionalMinutes } from "@/utils/travelCurrentTime";

// Keeps a fractional "now" while the current-time filter is active, so map
// markers can interpolate smoothly between minute boundaries.
const useCurrentTimeTicker = (active: boolean, intervalMs = 1000) => {
  const [minutes, setMinutes] = useState<number | null>(null);

  useEffect(() => {
    if (!active) {
      setMinutes(null);
      return;
    }

    const update = () => setMinutes(getCurrentTimeFractionalMinutes());
    update();

    const intervalId = setInterval(update, intervalMs);
    return () => clearInterval(intervalId);
  }, [active, intervalMs]);

  return minutes;
};

export default useCurrentTimeTicker;
