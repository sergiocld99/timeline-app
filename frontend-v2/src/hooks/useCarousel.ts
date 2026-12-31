"use client";

import type { FocusEvent } from "react";

import { useEffect, useState } from "react";

import usePageVisible from "./usePageVisible";

type Position = {
  active: number;
  /** Slide leaving the screen, or null before the first change. */
  previous: number | null;
};

type Options = {
  intervalMs?: number;
  /** Only read on the first render. */
  initialIndex?: number;
};

const useCarousel = (count: number, { intervalMs = 6000, initialIndex = 0 }: Options = {}) => {
  const [position, setPosition] = useState<Position>({ active: initialIndex, previous: null });
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isPageVisible = usePageVisible();
  const isPaused = isHovered || isFocused || !isPageVisible;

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
    if (isPaused || count <= 1) return;

    const timeoutId = setTimeout(() => {
      setPosition({ active: (active + 1) % count, previous: active });
    }, intervalMs);
    return () => clearTimeout(timeoutId);
  }, [active, count, intervalMs, isPaused]);

  /** Spread on the carousel container to stop it while the user points at or tabs into it. */
  const pauseHandlers = {
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
    onFocus: (e: FocusEvent) => setIsFocused(e.target.matches(":focus-visible")),
    onBlur: () => setIsFocused(false),
  };

  return { active, previous, goTo, pauseHandlers };
};

export default useCarousel;
