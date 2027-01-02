import type { TopPlace } from "@/types/travel";

import { ACCENT1, MUTED, WARNING } from "@/constants/colors";

type MonthlyBarEntry = {
  zipcodes: string[];
  prevZipcodes: string[];
  places: number;
}

/**
 * Calculates the fill color and opacity for a bar in the monthly places chart.
 * 
 * @param entry The data entry for the current bar
 * @param activeZipcode The zipcode currently being hovered/selected
 * @param maxPlaces The maximum number of places in the dataset (for normalization)
 * @returns An object with fill and opacity
 */
export const getMonthlyBarStyling = (
  entry: MonthlyBarEntry,
  activeZipcode: string | null,
  maxPlaces: number
) => {
  const isHighlighted = activeZipcode ? entry.zipcodes.includes(activeZipcode) : true;
  const isPrevHighlighted = !isHighlighted && activeZipcode ? entry.prevZipcodes.includes(activeZipcode) : false;

  let fill = MUTED;
  let opacity = 0.15;

  if (isHighlighted) {
    fill = ACCENT1;
    // Normalize opacity based on the number of places, between 0.3 and 1.0
    opacity = 0.3 + (entry.places / Math.max(maxPlaces, 1)) * 0.7;
  } else if (isPrevHighlighted) {
    fill = WARNING; // Reddish color for previous year visits
    opacity = 0.4;
  }

  return { fill, opacity };
};

// Monthly km are heavily skewed — a single long trip dwarfs a year of commutes and
// would flatten every other cell. Saturating at the 90th percentile keeps the ramp
// readable while still adapting to whoever is looking.
export const calculateKmOpacityCeiling = (topPlaces: TopPlace[]): number => {
  const values = topPlaces
    .flatMap(place => Object.values(place.kmByMonth))
    .filter(km => km > 0)
    .sort((a, b) => a - b);

  const percentile90 = values[Math.floor(values.length * 0.9)] ?? values[values.length - 1];

  return Math.max(percentile90 ?? 0, 1);
};
