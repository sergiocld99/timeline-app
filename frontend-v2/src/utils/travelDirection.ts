import type { Center, TravelLeg } from "@/types/map";
import type { Travel } from "@/types/travel";

import { getTravelLegs } from "@/utils/travelWaypoints";

// Leaflet/SVG rotate clockwise from "up". On the map plane, north is +lat and
// east is +lng, so the clockwise-from-north angle is atan2(dLng, dLat).
export const getLegHeading = (leg: TravelLeg): number => {
  const [fromLat, fromLng] = leg.from;
  const [toLat, toLng] = leg.to;
  return Math.atan2(toLng - fromLng, toLat - fromLat) * 180 / Math.PI;
};

const distanceToLeg = (point: Center, leg: TravelLeg): number => {
  const [fromLat, fromLng] = leg.from;
  const [toLat, toLng] = leg.to;
  const dLat = toLat - fromLat;
  const dLng = toLng - fromLng;
  const lengthSquared = dLat * dLat + dLng * dLng;
  if (lengthSquared === 0) return Math.hypot(point[0] - fromLat, point[1] - fromLng);

  const fraction = Math.min(1, Math.max(0, ((point[0] - fromLat) * dLat + (point[1] - fromLng) * dLng) / lengthSquared));

  return Math.hypot(point[0] - (fromLat + dLat * fraction), point[1] - (fromLng + dLng * fraction));
};

// Pick the leg the travel is traversing at `position`. At a shared waypoint
// the incoming and outgoing legs are equidistant; prefer the incoming one so
// the arrow still points along the segment actually being travelled through.
export const getHeadingForPosition = (travel: Travel, position: Center): number => {
  const legs = getTravelLegs(travel);
  const minDistance = Math.min(...legs.map((leg) => distanceToLeg(position, leg)));
  const leg = legs.find((candidate) => distanceToLeg(position, candidate) <= minDistance + 1e-9);

  return getLegHeading(leg ?? legs[0]);
};
