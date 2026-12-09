import type { Center, TravelMapPosition } from "@/types/map";
import type { Travel } from "@/types/travel";

import { getArgentineCurrentTime } from "@/utils";
import { getTravelLegs } from "@/utils/travelWaypoints";

const MINUTES_PER_DAY = 24 * 60;

// `endMinutes` names a minute bucket, not an instant: a 22:54 end stays active
// until 22:54:59.999 and drops at 22:55:00.
const END_MINUTE_GRACE = 1;

const minutesOfDay = (date: Date) => date.getUTCHours() * 60 + date.getUTCMinutes();

// Travel timestamps carry Argentina wall-clock digits baked into ISO strings,
// so the current time is read with UTC getters too (see CLAUDE.md). The travel's
// wall-clock window itself comes from the backend (`timeWindow`).
export const getCurrentTimeMinutes = () => minutesOfDay(getArgentineCurrentTime());

// Includes seconds so markers can move smoothly between minute boundaries.
// The backend window is minute-based, but the elapsed fraction can be fractional.
export const getCurrentTimeFractionalMinutes = () => {
  const now = getArgentineCurrentTime();
  return minutesOfDay(now) + now.getUTCSeconds() / 60 + now.getUTCMilliseconds() / 60000;
};

export const formatMinutesOfDay = (minutes: number) => {
  const wholeMinutes = Math.floor(minutes);
  const hours = Math.floor(wholeMinutes / 60);
  return `${String(hours).padStart(2, "0")}:${String(wholeMinutes % 60).padStart(2, "0")}`;
};

// Daytime offsets clamp to the right endpoint; overnight windows use the
// occurrence inside the grace-extended window (falling back to the next day)
// so the final minute after midnight is not treated as pre-start.
const getMinutesOffset = (travel: Travel, nowMinutes: number) => {
  const { startMinutes, spanMinutes, wrapsMidnight } = travel.timeWindow;
  const todayOffset = nowMinutes - startMinutes;

  if (!wrapsMidnight) return todayOffset;
  if (todayOffset >= 0 && todayOffset < spanMinutes + END_MINUTE_GRACE) return todayOffset;

  return nowMinutes + MINUTES_PER_DAY - startMinutes;
};

export const isTravelActiveAt = (travel: Travel, nowMinutes: number) => {
  const { spanMinutes } = travel.timeWindow;
  const offset = getMinutesOffset(travel, nowMinutes);

  return offset >= 0 && offset < spanMinutes + END_MINUTE_GRACE;
};

const interpolateAlongRoute = (travel: Travel, fraction: number): Center => {
  const legs = getTravelLegs(travel);
  const totalLength = legs.reduce((sum, leg) => sum + leg.length, 0);
  let remaining = Math.min(1, Math.max(0, fraction)) * totalLength;

  for (const leg of legs) {
    if (remaining <= leg.length) {
      const legFraction = remaining / leg.length;
      return [
        leg.from[0] + (leg.to[0] - leg.from[0]) * legFraction,
        leg.from[1] + (leg.to[1] - leg.from[1]) * legFraction,
      ];
    }
    remaining -= leg.length;
  }

  return legs[legs.length - 1].to;
};

export const getTravelPositionAt = (travel: Travel, nowMinutes: number): Center => {
  const { spanMinutes } = travel.timeWindow;
  const offset = getMinutesOffset(travel, nowMinutes);
  const fraction = spanMinutes === 0 ? 0 : offset / spanMinutes;

  return interpolateAlongRoute(travel, fraction);
};

export const getCurrentTimePositions = (travels: Travel[], nowMinutes: number): TravelMapPosition[] =>
  travels
    .filter((travel) => isTravelActiveAt(travel, nowMinutes))
    .map((travel) => ({ travel, position: getTravelPositionAt(travel, nowMinutes) }));
