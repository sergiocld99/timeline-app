import type { Travel } from "./travel";

export type MapLocationType = 'travel' | 'nearby' | 'visited-nearby'

export type MapLocation = {
  name: string,
  lat: number,
  lng: number,
  frecuency: number,
  lastDate?: string,
  isFrequent?: boolean,
  distanceAwayFromAvg?: number,
  type: MapLocationType
}

export type Center = [number, number]

export type GravityCenter = {
  lat?: number;
  lng?: number;
}

export type MapConfig = {
  center: Center;
  zoom: number;
}

export type TravelMapPosition = {
  travel: Travel;
  position: Center;
}

export type TravelLeg = {
  from: Center;
  to: Center;
  length: number;
}
