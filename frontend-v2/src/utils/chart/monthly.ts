import type { MonthlyStats, PlaceMonthRanking, PlacesVisited } from "@/types/travel";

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

/** Km of every cell in the ranking. Each travel counts once, for the place it arrives at. */
export const calculateRankingKm = (ranking: PlaceMonthRanking[]): number =>
  ranking.flatMap(place => Object.values(place.kmByMonth)).reduce((sum, km) => sum + km, 0);

// Ranks places by how many distinct months they appear in across monthlyStats, then
// by km, excluding the backend-calculated home (it dominates every ranking otherwise).
export const calculateTopPlacesByMonths = (
  monthlyStats: MonthlyStats,
  placesData: PlacesVisited["data"],
  home: string | undefined,
  limit = 5
): PlaceMonthRanking[] => {
  const monthKeysByPlace: Record<string, string[]> = {};

  Object.entries(monthlyStats).forEach(([monthKey, { zipcodes }]) => {
    zipcodes.forEach(zipcode => {
      if (!monthKeysByPlace[zipcode]) { monthKeysByPlace[zipcode] = []; }
      monthKeysByPlace[zipcode].push(monthKey);
    });
  });

  return Object.entries(monthKeysByPlace)
    .filter(([zipcode]) => placesData?.[zipcode]?.name !== home)
    .map(([zipcode, monthKeys]) => ({
      zipcode,
      monthKeys,
      kmByMonth: Object.fromEntries(
        monthKeys.map(monthKey => [monthKey, monthlyStats[monthKey].kmByZipcode?.[zipcode] ?? 0])
      ),
      name: placesData?.[zipcode]?.name || zipcode,
      id: placesData?.[zipcode]?.id
    }))
    .sort((a, b) => b.monthKeys.length - a.monthKeys.length || calculateRankingKm([b]) - calculateRankingKm([a]))
    .slice(0, limit);
};

// Monthly km are heavily skewed — a single long trip dwarfs a year of commutes and
// would flatten every other cell. Saturating at the 90th percentile keeps the ramp
// readable while still adapting to whoever is looking.
export const calculateKmOpacityCeiling = (ranking: PlaceMonthRanking[]): number => {
  const values = ranking
    .flatMap(place => Object.values(place.kmByMonth))
    .filter(km => km > 0)
    .sort((a, b) => a - b);

  const percentile90 = values[Math.floor(values.length * 0.9)] ?? values[values.length - 1];

  return Math.max(percentile90 ?? 0, 1);
};
