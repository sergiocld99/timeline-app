import type { RouteDirection, RouteSummary, Travel } from "@/types/travel";

/** `forward` leaves from `locationAId`; `backward` arrives at it. */
export const filterByDirection = (travels: Travel[], locationAId: string, direction: RouteDirection): Travel[] => {
  if (direction === "all") return travels;
  return travels.filter(({ origin }) => (origin._id === locationAId) === (direction === "forward"));
};

export const summarizeTravels = (travels: Travel[]): RouteSummary => {
  const count = travels.length;
  if (count === 0) return { count, averageDuration: 0, averageDistance: 0 };

  return {
    count,
    averageDuration: travels.reduce((sum, { duration }) => sum + duration, 0) / count,
    averageDistance: travels.reduce((sum, { distance }) => sum + distance, 0) / count,
  };
};
