import type { Location } from "@/types/location";
import type { JurisdictionPlaces, NearestPlace, StalePlace } from "@/types/place";
import type { Travel } from "@/types/travel";

import { roundDecimals } from "@/utils/numbers";

// Zipcode prefixes, matching the category cards of the Locations page.
const JURISDICTIONS = [
  { prefix: "C", key: "capital" },
  { prefix: "B", key: "buenosAires" },
  { prefix: "U", key: "uruguay" },
] as const;

const EARTH_RADIUS_KM = 6371;

// One decimal only below 10 km, where it still makes a difference.
export const formatKm = (km: number) => {
  const rounded = roundDecimals(km, 1);
  return (rounded >= 10 ? Math.round(km) : rounded).toString();
};

const getPlaces = (travels: Travel[]): Location[] =>
  travels.flatMap(({ origin, destination }) => [origin, destination]).filter(Boolean);

// Groups the visited zipcodes by jurisdiction, skipping the ones without places.
export const groupPlacesByJurisdiction = (zipcodes: string[], travels: Travel[]): JurisdictionPlaces[] => {
  const names = new Map(getPlaces(travels).map(({ zipcode, name }) => [zipcode, name]));
  const groups = new Map<JurisdictionPlaces["key"], string[]>([...JURISDICTIONS.map(({ key }) => key), "others" as const].map(key => [key, []]));

  [...zipcodes].sort().forEach(zipcode => {
    const key = JURISDICTIONS.find(({ prefix }) => zipcode?.toUpperCase().startsWith(prefix))?.key ?? "others";
    groups.get(key)?.push([zipcode, names.get(zipcode)].filter(Boolean).join(" - "));
  });

  return [...groups].map(([key, places]) => ({ key, places })).filter(({ places }) => places.length > 0);
};

const getDistanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const toRadians = (degrees: number) => degrees * Math.PI / 180;
  const a = Math.sin(toRadians(lat2 - lat1) / 2) ** 2
    + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(toRadians(lng2 - lng1) / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
};

export const findNearestPlace = (latitude: number, longitude: number, travels: Travel[]): NearestPlace | null =>
  getPlaces(travels).reduce<NearestPlace | null>((nearest, place) => {
    if (place.latitude == null || place.longitude == null) return nearest;
    const distanceKm = getDistanceKm(latitude, longitude, place.latitude, place.longitude);
    return !nearest || distanceKm < nearest.distanceKm ? { name: place.name, distanceKm } : nearest;
  }, null);

// The visited place whose last visit is the oldest: the next one to leave the range as days go by.
export const findStalestPlace = (travels: Travel[]): StalePlace | null => {
  const byZipcode = new Map<string, StalePlace>();

  travels.forEach(({ origin, destination, startTime, endTime }) => {
    [{ place: origin, time: startTime }, { place: destination, time: endTime }].forEach(({ place, time }) => {
      if (!place) return;
      const current = byZipcode.get(place.zipcode);
      if (!current || time > current.lastVisit) byZipcode.set(place.zipcode, { name: place.name, lastVisit: time });
    });
  });

  // With a single place there is nothing to compare.
  if (byZipcode.size < 2) return null;
  return [...byZipcode.values()].reduce((oldest, place) => place.lastVisit < oldest.lastVisit ? place : oldest);
};

// By distance; the duration breaks ties.
export const findLongestTravel = (travels: Travel[]): Travel | null =>
  travels.reduce<Travel | null>((longest, travel) => {
    if (!longest || travel.distance > longest.distance) return travel;
    return travel.distance === longest.distance && travel.duration > longest.duration ? travel : longest;
  }, null);
