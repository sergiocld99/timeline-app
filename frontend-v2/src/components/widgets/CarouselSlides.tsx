import type { CarouselItem } from "@/types/carousel";

import { cn } from "@/lib/utils";

type Props = {
  items: CarouselItem[];
  active: number;
  previous: number | null;
  className?: string;
  slideClassName?: string;
};

// Slides are absolutely positioned: the container needs a height and a width of its own.
const CarouselSlides = ({ items, active, previous, className, slideClassName }: Props) => {
  const renderItem = ({ key, content }: CarouselItem, index: number) => {
    if (index !== active && index !== previous) return null;

    const isLeaving = index === previous;
    return (
      <div
        key={key}
        inert={isLeaving}
        className={cn(
          "absolute inset-0 flex items-center whitespace-nowrap duration-500 ease-in-out",
          isLeaving && "animate-out slide-out-to-top fade-out fill-mode-forwards motion-reduce:hidden",
          !isLeaving && previous !== null && "animate-in slide-in-from-bottom fade-in motion-reduce:animate-none",
          slideClassName
        )}
      >
        {content}
      </div>
    );
  };

  return <div className={cn("relative overflow-hidden", className)}>{items.map(renderItem)}</div>;
};

export default CarouselSlides;
