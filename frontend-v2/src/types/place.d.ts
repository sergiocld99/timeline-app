import type { Jurisdiction } from "@/constants/jurisdictions"

export type JurisdictionPlaces = {
  key: Jurisdiction["key"] | "others";
  // "<zipcode> - <name>" of each visited place.
  places: string[];
}

export type NearestPlace = {
  name: string;
  distanceKm: number;
}

export type StalePlace = {
  name: string;
  lastVisit: string;
}
