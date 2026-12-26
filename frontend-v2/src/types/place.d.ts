export type JurisdictionPlaces = {
  key: 'capital' | 'buenosAires' | 'uruguay' | 'others';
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
