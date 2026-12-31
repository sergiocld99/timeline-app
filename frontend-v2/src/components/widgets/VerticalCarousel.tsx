"use client";

import type { CarouselItem } from "@/types/carousel";

import useCarousel from "@/hooks/useCarousel";
import { cn } from "@/lib/utils";

import CarouselSlides from "./CarouselSlides";

type Props = {
  items: CarouselItem[];
  intervalMs?: number;
};

const VerticalCarousel = ({ items, intervalMs = 6000 }: Props) => {
  const { active, previous, goTo, pauseHandlers } = useCarousel(items.length, intervalMs);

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

  return (
    <div className="flex items-center gap-3" {...pauseHandlers}>
      {items.length > 1 && <div className="flex items-center">{items.map(renderDot)}</div>}
      <CarouselSlides
        items={items}
        active={active}
        previous={previous}
        className="h-7 flex-1"
        slideClassName="pb-1"
      />
    </div>
  );
};

export default VerticalCarousel;
