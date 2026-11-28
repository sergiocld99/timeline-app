import type { Center, TravelLeg } from "@/types/map";
import type { Travel } from "@/types/travel";

import { calculateDistance } from "@/utils/numbers";

// Shared by the animated timeline and the current-time points so both follow
// the same route. With more than one cross, the backend does not guarantee an
// order, so crosses are sorted by their projection onto the origin→destination axis.
export const getTravelWaypoints = (travel: Travel): Center[] => {
  const start: Center = [travel.origin.latitude, travel.origin.longitude];
  const end: Center = [travel.destination.latitude, travel.destination.longitude];
  const crosses = travel.crosses ?? [];

  if (crosses.length <= 1) {
    return [start, ...crosses.map(cross => [cross.latitude, cross.longitude] as Center), end];
  }

  const sortedCrosses = crosses
    .map(cross => {
      const distStart = calculateDistance(cross.latitude, cross.longitude, start[0], start[1]);
      const distEnd = calculateDistance(cross.latitude, cross.longitude, end[0], end[1]);
      const total = distStart + distEnd;
      return { cross, routePosition: total === 0 ? 0 : distStart / total };
    })
    .sort((a, b) => a.routePosition - b.routePosition)
    .map(({ cross }) => [cross.latitude, cross.longitude] as Center);

  return [start, ...sortedCrosses, end];
};

export const getTravelLegs = (travel: Travel): TravelLeg[] => {
  const points = getTravelWaypoints(travel);
  const legs: TravelLeg[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    const length = calculateDistance(from[0], from[1], to[0], to[1]);
    if (length > 0) legs.push({ from, to, length });
  }

  // Degenerate route (all waypoints on the same spot): keep one placeholder leg.
  if (legs.length === 0) {
    legs.push({ from: points[0], to: points[points.length - 1], length: 1 });
  }

  return legs;
};
