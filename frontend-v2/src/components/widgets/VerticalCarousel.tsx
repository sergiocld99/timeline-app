"use client";

import type { CarouselItem } from "@/types/carousel";

import { useState } from "react";

import useCarousel from "@/hooks/useCarousel";
import { cn } from "@/lib/utils";

type Props = {
  items: CarouselItem[];
  intervalMs?: number;
};

const VerticalCarousel = ({ items, intervalMs = 6000 }: Props) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const { active, previous, goTo } = useCarousel(items.length, intervalMs, isHovered || isFocused);

  if (items.length === 0) return null;

  const renderDot = ({ key, label }: CarouselItem, index: number) => (
    <button
      key={key}
      type="button"
      onClick={() => goTo(index)}
      title={label}
      aria-label={label}
      aria-current={index === active}
      className="group h-7 px-1 cursor-pointer"
    >
      <span className={cn(
        "block h-1.5 rounded-full transition-all duration-500",
        index === active ? "w-4 bg-blue-500" : "w-1.5 bg-gray-400 dark:bg-gray-600 group-hover:bg-gray-500 dark:group-hover:bg-gray-400"
      )} />
    </button>
  );

  const renderItem = ({ key, content }: CarouselItem, index: number) => {
    if (index !== active && index !== previous) return null;

    const isLeaving = index === previous;
    return (
      <div
        key={key}
        inert={isLeaving}
        className={cn(
          "absolute inset-0 pb-1 flex items-center whitespace-nowrap duration-500 ease-in-out",
          isLeaving && "animate-out slide-out-to-top fade-out fill-mode-forwards motion-reduce:hidden",
          !isLeaving && previous !== null && "animate-in slide-in-from-bottom fade-in motion-reduce:animate-none"
        )}
      >
        {content}
      </div>
    );
  };

  return (
    <div
      className="flex items-center gap-3"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={(e) => setIsFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setIsFocused(false)}
    >
      {items.length > 1 && <div className="flex items-center">{items.map(renderDot)}</div>}
      <div className="relative h-7 flex-1 overflow-hidden">{items.map(renderItem)}</div>
    </div>
  );
};

export default VerticalCarousel;
