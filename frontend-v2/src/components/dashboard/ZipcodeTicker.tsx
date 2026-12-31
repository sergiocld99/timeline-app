"use client";

import type { CarouselItem } from "@/types/carousel";
import type { MonthlyStats, PlacesVisited } from "@/types/travel";

import { useEffect, useMemo, useState } from "react";

import useCarousel from "@/hooks/useCarousel";
import { Link } from "@/i18n/routing";

import CarouselSlides from "../widgets/CarouselSlides";

type Props = {
  monthlyStats: MonthlyStats;
  currentPlaces: PlacesVisited;
  previousPlaces?: PlacesVisited;
  onActiveZipcodeChange?: (zipcode: string | null) => void;
};

const INTERVAL_MS = 7000;

const ZipcodeTicker = ({ monthlyStats, currentPlaces, previousPlaces, onActiveZipcodeChange }: Props) => {
  const showComparison = previousPlaces?.zipcodes?.length;
  const currentZipcodes = useMemo(
    () => new Set(Object.values(monthlyStats).flatMap(item => item.zipcodes)),
    [monthlyStats]
  );

  const allZipcodes = useMemo(
    () => Array.from(new Set([...currentZipcodes, ...(previousPlaces?.zipcodes ?? [])])).sort(),
    [currentZipcodes, previousPlaces]
  );

  const [initialIndex] = useState(() => Math.floor(Math.random() * allZipcodes.length));
  const [isMounted, setIsMounted] = useState(false);
  const { active, previous, pauseHandlers } = useCarousel(allZipcodes.length, { intervalMs: INTERVAL_MS, initialIndex });
  const activeZipcode = allZipcodes[active] ?? null;

  // The random start differs between server and client, so nothing renders until mounted.
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    onActiveZipcodeChange?.(activeZipcode);
  }, [activeZipcode, onActiveZipcodeChange]);

  if (!isMounted || allZipcodes.length === 0) return null;

  const toItem = (zip: string): CarouselItem => {
    const isVisited = currentZipcodes.has(zip);
    const isFrequent = isVisited && previousPlaces?.zipcodes?.includes(zip);
    const placeData = isVisited ? currentPlaces.data?.[zip] : previousPlaces?.data?.[zip];
    const textClassName = `truncate ${isFrequent ? 'text-[#e8ff47]' : 'text-[#fff]'}`;
    const label = `${zip} - ${placeData?.name ?? ''}`;

    return {
      key: zip,
      label,
      content: (
        <>
          {showComparison ? <span className="scale-75 origin-left">{isVisited ? '✅' : '❌'}</span> : null}
          {placeData && isVisited ? (
            <Link href={`/travels/to/${placeData.id}`} className={textClassName}>{label}</Link>
          ) : (
            <span className={`${textClassName} select-none`}>{label}</span>
          )}
        </>
      )
    };
  };

  return (
    <div {...pauseHandlers}>
      <CarouselSlides
        items={allZipcodes.map(toItem)}
        active={active}
        previous={previous}
        className="h-5"
        slideClassName="gap-2 text-[0.8rem] font-['Space_Mono']"
      />
    </div>
  );
};

export default ZipcodeTicker;
