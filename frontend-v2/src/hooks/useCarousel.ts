"use client";

import { useEffect, useState } from "react";

import usePageVisible from "./usePageVisible";

type Position = {
  active: number;
  /** Slide leaving the screen, or null before the first change. */
  previous: number | null;
};

const useCarousel = (count: number, intervalMs: number, isPaused = false) => {
  const [position, setPosition] = useState<Position>({ active: 0, previous: null });
  const isPageVisible = usePageVisible();

  // The slide count can shrink while a filter reloads the stats.
  const active = position.active < count ? position.active : 0;
  const previous = position.previous !== null && position.previous < count && position.previous !== active
    ? position.previous
    : null;

  const goTo = (index: number) => {
    if (index !== active) setPosition({ active: index, previous: active });
  };

  // Depends on `active`, so every slide gets its full time after a manual change or a pause.
  useEffect(() => {
    if (isPaused || !isPageVisible || count <= 1) return;

    const timeoutId = setTimeout(() => {
      setPosition({ active: (active + 1) % count, previous: active });
    }, intervalMs);
    return () => clearTimeout(timeoutId);
  }, [active, count, intervalMs, isPaused, isPageVisible]);

  return { active, previous, goTo };
};

export default useCarousel;
